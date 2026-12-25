// The six skills and the Warden's fist. A skill starts at the press. Whatever hits others waits 0.15 to 0.5 s and is announced on the grass. Owner: powers.
import { heroOf } from '../../data/heroes.js';
import { BALL, MOVE, ULT, WARDEN } from '../../data/tuning.js';
import { ACT, STATUS, ZONE, dirOf, point, teamOf } from '../../protocol.js';
import { gainUlt, steal } from '../play.js';
import { inZone } from '../body.js';
import { addBall, ballOf, clamp, emit, newBall, setAct } from '../state.js';
import { applyStatus, boom, foesIn, freeBall, launchBody, ready } from './common.js';
import { addZone, landing } from './zones.js';

/** Pure: where VOID BLINK ends. d = 0..1 of the range. */
export function blinkTo(from, yaw, d, arena) {
  const p = heroOf('nova').skill, f = dirOf(yaw), far = p.range * clamp(d ?? 1, 0.3, 1);
  return landing(from.x + f.x * far, from.z + f.z * far, arena);
}
/** Pure: the point a 'point' ultimate or skill aims at. */
export function aimPoint(from, yaw, d, range, arena, margin = 1.6) {
  const f = dirOf(yaw), far = range * clamp(d ?? 1, 0.1, 1);
  return landing(from.x + f.x * far, from.z + f.z * far, arena, margin);
}
const FIST = { windup: 0.18, speed: 26, reach: 0.95 };

/** Each returns true when the skill started, or an object that is added to the event. */
export const SKILLS = {
  kira(w, b, p, yaw) {
    const f = dirOf(yaw), end = landing(b.x + f.x * p.distance, b.z + f.z * p.distance, w.arena, 0.5), dx = end.x - b.x, dz = end.z - b.z, long = Math.max(1.5, dx * f.x + dz * f.z);
    b.yaw = yaw;
    b.dash = { x: f.x, z: f.z, speed: p.distance / p.time, until: w.time + p.time * 1000, kind: 'dash' };
    setAct(w, b, ACT.dash, p.time);
    addZone(w, { type: ZONE.iceLane, team: b.team, x: b.x + f.x * long * 0.5, z: b.z + f.z * long * 0.5, yaw, r: p.width / 2, d: long / 2, seconds: p.laneTime, by: b.slot });
    return true;
  },
  nova(w, b, p, yaw, d) {
    const from = point(b), to = blinkTo(b, yaw, d, w.arena), f = dirOf(yaw), ball = ballOf(w, b), pace = Math.min(5, Math.hypot(b.vx, b.vz));
    b.x = to.x; b.z = to.z; b.yaw = yaw; b.vx = f.x * pace; b.vz = f.z * pace; b.dash = null;
    b.phased = true; b.phasedUntil = w.time + 140;
    setAct(w, b, ACT.blink, 0.35);
    if (ball) { ball.x = to.x + f.x * BALL.carryRun; ball.z = to.z + f.z * BALL.carryRun; b.graceUntil = Math.max(b.graceUntil, w.time + 300); } else {
      // Next to a rival's ball: it is hers in a moment, if it is still there.
      const prey = w.balls.find((o) => !o.fake && o.owner >= 0 && teamOf(o.owner) !== b.team && !w.bodies[o.owner].keeper && Math.hypot(o.x - to.x, o.z - to.z) < p.steal + 0.25);
      if (prey) { b.blink = { until: w.time + p.after * 1000, ball: prey.id, reach: p.steal + 0.7 }; return { from, p: point(b), prey: prey.owner }; }
    }
    return { from, p: point(b) };
  },
  zane(w, b, p, yaw) {
    const f = dirOf(yaw), until = w.time + p.time * 1000;
    b.surge = { from: w.time + 150, until, left: p.targets, hit: [], flux: b.flux, speed: p.speed };
    b.buffs = b.buffs.filter((x) => x.id !== 'surge');
    b.buffs.push({ id: 'surge', until, mods: { spd: 1.25 } });
    b.yaw = yaw; b.vx = f.x * p.speed; b.vz = f.z * p.speed;
    setAct(w, b, ACT.cast, 0.2);
    return true;
  },
  brax(w, b, p, yaw) {
    const f = dirOf(yaw), at = landing(b.x + f.x * p.ahead, b.z + f.z * p.ahead, w.arena, 0.5);
    b.yaw = yaw;
    b.rampart = { at: w.time + 250, x: at.x, z: at.z, yaw };
    setAct(w, b, ACT.cast, 0.45);
    return { to: [at.x, 0, at.z] };
  },
  pip(w, b, p, yaw) {
    const ball = ballOf(w, b) ?? w.balls.find((o) => !o.fake && o.owner < 0 && o.y < 1.4 && Math.hypot(o.x - b.x, o.z - b.z) < 2.4);
    if (!ball || w.balls.length > 5) return false;
    const spread = (p.spread * Math.PI) / 180, real = w.rng.int(0, 2), speed = Math.max(9.5, Math.hypot(b.vx, b.vz) + 3), x = b.x + Math.sin(yaw) * 0.7, z = b.z + Math.cos(yaw) * 0.7;
    b.yaw = yaw;
    setAct(w, b, ACT.cast, 0.3);
    for (let i = 0; i < 3; i++) {
      const o = i === real ? ball : addBall(w, newBall(w, x, BALL.radius, z, true)), f = dirOf(yaw + (i - 1) * spread);
      const kept = { charge: ball.charge, els: [...ball.els], fuseAt: ball.fuseAt };
      if (o.fake) Object.assign(o, kept, { team: b.team, by: b.slot, zap: p.zap, until: w.time + p.time * 1000, last: b.slot });
      o.x = x; o.z = z; o.y = BALL.radius;
      freeBall(w, o, f.x * speed, 1.6, f.z * speed);
      o.last = b.slot;
    }
    b.retrapAt = w.time + 420;
    return true;
  },
  ayla(w, b, p, yaw, d) {
    const at = aimPoint(b, yaw, d, p.range, w.arena, 1.2);
    b.yaw = yaw;
    b.updraft = { at: w.time + 200, x: at.x, z: at.z };
    setAct(w, b, ACT.cast, 0.35);
    return { to: [at.x, 0, at.z] };
  },
  warden(w, b, p, yaw) {
    if (ballOf(w, b)) return false;
    const f = dirOf(yaw);
    b.yaw = yaw;
    b.fist = { from: w.time + FIST.windup * 1000, x: b.x + f.x * 0.6, z: b.z + f.z * 0.6, dx: f.x, dz: f.z, left: p.range };
    setAct(w, b, ACT.punch, 0.5);
    return true;
  },
};

/** Skills that go on after the press. */
export function stepSkills(w, b, dt) {
  if (b.phased && w.time >= (b.phasedUntil ?? 0)) b.phased = false;
  if (b.blink) stepBlink(w, b);
  if (b.surge) stepSurge(w, b);
  if (b.fist) stepFist(w, b, dt);
  if (b.rampart && w.time >= b.rampart.at) raise(w, b);
  if (b.updraft && w.time >= b.updraft.at) {
    const p = heroOf('ayla').skill, u = b.updraft;
    b.updraft = null;
    if (ready(b)) addZone(w, { type: ZONE.updraft, team: b.team, x: u.x, z: u.z, r: p.radius, seconds: p.time, by: b.slot });
  }
}
function stepBlink(w, b) {
  const s = b.blink, ball = w.balls.find((o) => o.id === s.ball && !o.fake), holder = ball && w.bodies[ball.owner];
  if (!ready(b) || !holder || holder.team === b.team || holder.keeper) { b.blink = null; return; }
  b.shoulder = 0; // no quick shoulder steal before the warning is over
  if (w.time < s.until) return;
  b.blink = null;
  if (Math.hypot(ball.x - b.x, ball.z - b.z) < s.reach) steal(w, b, ball, 'power');
}
function stepSurge(w, b) {
  const s = b.surge, buff = b.buffs.find((x) => x.id === 'surge');
  if (w.time >= s.until || !ready(b) || !buff) { b.surge = null; b.buffs = b.buffs.filter((x) => x.id !== 'surge'); return; }
  // The same 12.5 m/s with or without the ball, sprinting or not, and it costs no energy.
  buff.mods.spd = s.speed / ((b.intent.sprint && !b.keeper ? MOVE.sprint * b.mods.sprint : MOVE.run * b.mods.run) * (ballOf(w, b) ? MOVE.withBall : 1));
  b.flux = Math.max(b.flux, s.flux);
  if (w.time < s.from || b.y > 0.5) return;
  for (const { o } of foesIn(w, b.team, b.x, b.z, 1.2, false)) {
    if (!s.left) break;
    if (s.hit.includes(o.slot) || o.y > 0.3 || o.phased || !ready(o)) continue;
    const ball = ballOf(w, o);
    if (!applyStatus(w, o, 'zapped', heroOf('zane').skill.zap, { by: b.slot })) continue;
    s.hit.push(o.slot); s.left--;
    boom(w, 'zap', o, b.slot, { hit: o.slot });
    if (ball) { rob(w, b, o, ball); freeBall(w, ball, b.vx * 0.95, 1.4, b.vz * 0.95); o.retrapAt = w.time + 700; }
  }
}
/** Counters and event of a ball that was taken by force and rolls free. */
export function rob(w, b, o, ball) {
  b.stats.steals++; b.stats.points += 25;
  gainUlt(w, b, ULT.steal);
  ball.robbed = o.slot; ball.robbedAt = w.time;
  emit(w, 'steal', { s: b.slot, from: o.slot, how: 'power', c: ball.charge });
}
function stepFist(w, b, dt) {
  const s = b.fist, p = WARDEN.fist;
  if (!ready(b)) { b.fist = null; return; }
  if (w.time < s.from) return;
  const go = Math.min(s.left, FIST.speed * dt);
  s.x += s.dx * go; s.z += s.dz * go; s.left -= go;
  const ball = w.balls.find((o) => !o.fake && o.y < 2.7 && (o.owner < 0 || teamOf(o.owner) !== b.team) && Math.hypot(o.x - s.x, o.z - s.z) < FIST.reach + o.r);
  const foe = foesIn(w, b.team, s.x, s.z, FIST.reach, false).find(({ o }) => o.y < 1.5 && !o.phased)?.o ?? (ball && ball.owner >= 0 ? w.bodies[ball.owner] : null);
  if (!ball && !foe) { if (s.left <= 0) b.fist = null; return; }
  b.fist = null;
  boom(w, 'fist', [s.x, 1.1, s.z], b.slot, { hit: foe?.slot ?? -1 });
  if (foe) {
    const own = ballOf(w, foe);
    if (applyStatus(w, foe, 'knocked', p.down, { by: b.slot, push: { x: s.dx * 7, z: s.dz * 7 }, up: 3 }) && own) rob(w, b, foe, own);
  }
  if (ball && ball.owner < 0) {
    if (ball.shot && teamOf(ball.shot.by) !== b.team) { b.stats.saves++; b.stats.blocks++; b.stats.points += 40; gainUlt(w, b, ULT.save); emit(w, 'save', { s: b.slot, catch: false, p: point(ball), by: ball.shot.by }); }
    freeBall(w, ball, s.dx * p.speed, 3.2, s.dz * p.speed);
    ball.last = b.slot;
  }
}
/** RAMPART comes out of the ground. Whoever stands there flies, friends too. */
function raise(w, b) {
  const p = heroOf('brax').skill, r = b.rampart;
  b.rampart = null;
  if (!ready(b)) return;
  const zone = addZone(w, { type: ZONE.rampart, team: b.team, x: r.x, z: r.z, yaw: r.yaw, r: p.width / 2, d: p.depth / 2, seconds: p.time, by: b.slot });
  for (const o of w.bodies) if (o && o !== b && o.y < 0.6 && !o.keeper && o.status !== STATUS.knocked && inZone(zone, o.x, o.z, 0.35)) launchBody(w, o, p.toss, 'rampart');
  for (const o of w.balls) if (o.owner < 0 && o.y < 1 && inZone(zone, o.x, o.z, 0.2)) { o.vy = Math.sqrt(2 * BALL.gravity * p.toss); o.y = Math.max(o.y, 1.95); }
}
