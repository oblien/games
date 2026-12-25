// Football: buttons, kicks, passes, trapping, stealing, the Flux Chain and the Overload. Owner: core.
import { ARENAS } from '../data/arenas.js';
import { heroOf } from '../data/heroes.js';
import { BALL, CHAIN, FLUX, MOVE, PLAY, STATUS_RULES, ULT, WARDEN } from '../data/tuning.js';
import { POINTS } from '../data/awards.js';
import { ACT, STATUS, attackZ, dirOf, elementId, point, round2, teamOf, yawOf } from '../protocol.js';
import { carryPoint, envOf, stepBall } from './ball.js';
import { applyStatus } from './body.js';
import { ballOf, bodies, clamp, emit, flat, forward, free, rivals, setAct } from './state.js';
import { onImpact, onKick, passCharge, touchBall, usePower } from './powers/index.js';
import { phased } from './powers/flight.js';
import { dive, inOwnZone, keeperTouch } from './warden.js';

const RAD = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;

/** A button of a person or a bot. d is already cleaned by protocol.readPress. @returns {boolean} true when it did something */
export function press(w, b, name, d) {
  if (name === 'emote') { emit(w, 'emote', { s: b.slot, id: d.id }); return true; }
  if (name === 'mash') return mash(w, b);
  if (name === 'call') { b.callUntil = w.time + PLAY.callTime * 1000; if (b.act === ACT.none) setAct(w, b, ACT.call, 0.5); return true; }
  if (b.status === STATUS.lifted && (name === 'kick' || name === 'pass')) return firstTime(w, b, name, d);
  if (b.status === STATUS.knocked && name === 'kick') return floorKick(w, b, d);
  if (!free(w, b)) return false;
  const ball = ballOf(w, b);
  if (name === 'kick') {
    if (ball) return b.hands ? punt(w, b, ball, d) : shoot(w, b, ball, d), true;
    if (firstTime(w, b, name, d)) return true;
    // Pressed just before the steal: the shot still counts.
    const stolen = w.balls.find((o) => o.robbed === b.slot && w.time - o.robbedAt < PLAY.shotGrace * 1000 && Math.hypot(o.x - b.x, o.z - b.z) < 2.2);
    if (stolen) { stolen.owner = b.slot; shoot(w, b, stolen, d); return true; }
    if (b.keeper && !w.emptyNets && inOwnZone(w, b, b)) return dive(w, b, d.a);
  }
  if (name === 'pass') { if (ball) return pass(w, b, ball, d), true; if (firstTime(w, b, name, d)) return true; }
  if (name === 'kick' || name === 'pass') { b.buffer = { name, d, until: w.time + PLAY.oneTouch * 1000 }; return true; }
  if (name === 'tackle') return b.keeper && !w.emptyNets && inOwnZone(w, b, b, 0.5) ? dive(w, b, d.a) : tackle(w, b, d.a, d.t);
  if (name === 'hop') return hop(w, b);
  if (name === 'skill' || name === 'ult') return usePower(w, b, name, d);
  return false;
}
function mash(w, b) {
  if (b.status !== STATUS.frozen || b.mashed >= STATUS_RULES.mashMax) return false;
  b.mashed += STATUS_RULES.mash;
  b.statusUntil -= STATUS_RULES.mash * 1000;
  return true;
}
/** Flat on the grass, but the ball lies in front of the nose: one weak kick, once per fall. */
function floorKick(w, b, d) {
  const ball = b.floorAt === b.statusAt ? null : w.balls.find((o) => o.owner < 0 && !o.fake && o.y < 0.9 && Math.hypot(o.x - b.x, o.z - b.z) < PLAY.floorKick);
  if (!ball) return false;
  b.floorAt = b.statusAt;
  const goal = { x: w.goal.x, z: attackZ(b.team) * ARENAS[w.arena].halfL }, yaw = d.a ?? yawOf(goal.x - ball.x, goal.z - ball.z), f = dirOf(yaw);
  ball.pass = null; ball.shot = null;
  launch(w, ball, b, { x: f.x * 11, y: 1.6, z: f.z * 11 }, 'pass');
  return true;
}
export function hop(w, b) {
  if (b.y > 0.01 || b.dash || w.time < b.hopAt) return false;
  const jump = b.keeper && !w.emptyNets, leap = !jump && b.sprinting && b.flux >= MOVE.leapCost * b.mods.leapCost;
  const height = (jump ? WARDEN.jump : leap ? MOVE.leapHeight : MOVE.hopHeight) * b.mods.hop * b.dyn.hop;
  if (leap) { b.flux -= MOVE.leapCost * b.mods.leapCost; b.fluxAt = w.time; }
  b.vy = Math.sqrt(2 * MOVE.gravity * w.env.gravity * height);
  b.hopAt = w.time + MOVE.hopCooldown * b.mods.hopCooldown * 1000;
  setAct(w, b, jump ? ACT.jump : leap ? ACT.leap : ACT.hop, (2 * b.vy) / (MOVE.gravity * w.env.gravity));
  return true;
}

// ---------------------------------------------------------------------------------------------------- kicking

/** Free the ball with a velocity. Every kick of the game goes through here. */
export function launch(w, ball, b, v, k, extra = {}) {
  ball.owner = -1;
  ball.last = b.slot;
  ball.looseAt = w.time;
  ball.vx = v.x; ball.vy = v.y; ball.vz = v.z;
  ball.spin = extra.spin ?? 0;
  ball.robbed = -1;
  ball.was = null;
  ball.inNet = 0; ball.still = 0;
  ball.kick = ++w.kicks & 63;
  b.retrapAt = w.time + PLAY.retrap * 1000;
  b.loadAt = 0; b.buffer = null; b.hands = false;
  b.stats.touches++;
  emit(w, 'kick', { s: b.slot, k, b: ball.id, n: ball.kick, p: point(ball), v: [round2(v.x), round2(v.y), round2(v.z)], w: round2(ball.spin), c: extra.charge ?? ball.charge, f: ball.flight, to: extra.to ?? -1, q: !!extra.q });
  onKick(w, ball, b, k);
}
/** Upward speed that brings the ball to `height` after `dist` metres at horizontal speed `speed`. */
export const liftFor = (from, height, dist, speed, gravity = 1) => { const t = Math.max(0.12, dist / Math.max(4, speed)); return (height - from + 0.5 * BALL.gravity * gravity * t * t) / t; };

/** Where a shot without an explicit aim goes: the corner the Warden leaves open. Pure, the client predicts with it. */
export function autoAim(goal, from, goalW, keeper) {
  const side = keeper ? Math.sign(goal.x - keeper.x || goal.x - from.x || 1) : 1;
  const x = goal.x + side * (goalW / 2 - 0.65);
  return yawOf(x - from.x, goal.z - from.z);
}
/**
 * Pure: direction and speed of a shot. The host adds its aim error through `off` (radians), the predictor uses 0.
 * @param {{x:number,z:number,y:number,team:number,keeper:boolean,shotSpeed:number,charge:number,volley?:boolean,reach?:number,goalie?:any}} f y = height of the ball
 * @param {{arena:string,goalW:number,goalH:number,goalX:number,gravity:number}} env
 */
export function planShot(f, d, env, off = 0) {
  if (f.keeper) return planPunt(f, d, env); // keeper: with the ball in his hands
  const goal = { x: env.goalX, z: attackZ(f.team) * ARENAS[env.arena].halfL }, yaw = (d.a ?? autoAim(goal, f, env.goalW, f.goalie)) + off;
  let speed = (f.volley ? lerp(PLAY.volleyMin, PLAY.volleyMax, d.p) * (f.reach ?? 1) : lerp(PLAY.shotTap, PLAY.shotFull, d.p)) * f.shotSpeed * CHAIN.shot[f.charge];
  if (d.q) speed *= PLAY.perfectBonus;
  if (d.oneTouch) speed *= PLAY.oneTouchBonus;
  speed = Math.min(BALL.maxSpeed, speed);
  const dir = dirOf(yaw), dist = Math.abs(goal.z - f.z) / Math.max(0.35, Math.abs(dir.z)), h = d.h ?? 0.25 + 0.45 * d.p, height = 0.3 + h * (env.goalH - 0.55);
  const up = clamp(liftFor(f.y, height, Math.min(dist, 34), speed, env.gravity), -9, 7);
  return { yaw, speed, v: { x: dir.x * speed, y: up, z: dir.z * speed } };
}
/** Pure: velocity of a pass to a running teammate, or into the open when `to` is null. */
export function planPass(f, to, d, env) {
  const a = ARENAS[env.arena];
  let tx, tz;
  if (to) {
    const far = Math.hypot(to.x - f.x, to.z - f.z), t = d.lob ? 1.3 : far / clamp(PLAY.passBase + PLAY.passPerMetre * far, PLAY.passMin, PLAY.passMax);
    tx = to.x + to.vx * t * 0.8; tz = to.z + to.vz * t * 0.8;
    tx = clamp(tx, -a.halfW + 1, a.halfW - 1); tz = clamp(tz, -a.halfL + 1, a.halfL - 1);
  } else { const dir = dirOf(d.a ?? f.yaw); tx = f.x + dir.x * PLAY.openPass; tz = f.z + dir.z * PLAY.openPass; } // against a wall on purpose: a pass to yourself
  const dx = tx - f.x, dz = tz - f.z, dist = Math.hypot(dx, dz) || 0.01;
  let speed = clamp(PLAY.passBase + PLAY.passPerMetre * dist, PLAY.passMin, PLAY.passMax) * (f.keeper ? 1.05 : 1) * (d.oneTouch ? PLAY.oneTouchBonus : 1), up = f.keeper ? liftFor(f.y, 0.4, dist, speed, env.gravity) : 0.6;
  if (d.lob) {
    const g = BALL.gravity * env.gravity;
    up = Math.sqrt(2 * g * clamp(PLAY.lobMin + dist * 0.08, PLAY.lobMin, PLAY.lobMax));
    speed = Math.min(PLAY.passMax, dist / ((2 * up) / g));
  }
  return { yaw: yawOf(dx, dz), v: { x: (dx / dist) * speed, y: up, z: (dz / dist) * speed } };
}
/** Pure: a Warden's punt. Hold = further. Without an aim it goes straight up the pitch. */
export function planPunt(f, d, env) {
  const yaw = d.a ?? yawOf(-f.x * 0.02, attackZ(f.team)), dir = dirOf(yaw), speed = lerp(WARDEN.puntMin, WARDEN.puntMax, d.p);
  return { yaw, speed, v: { x: dir.x * speed, y: WARDEN.puntUp * Math.sqrt(Math.max(0.3, env.gravity)), z: dir.z * speed } };
}
function punt(w, b, ball, d) {
  const plan = planPunt({ x: b.x, z: b.z, team: b.team }, d, planEnv(w));
  ball.pass = { from: b.slot, to: -1, x: b.x, z: b.z, lob: true, at: w.time };
  ball.shot = null; ball.flight = 0;
  b.yaw = plan.yaw;
  setAct(w, b, ACT.punt, 0.42);
  launch(w, ball, b, plan.v, 'punt');
}
const planEnv = (w) => ({ arena: w.arena, goalW: w.goal.w, goalH: w.goal.h, goalX: w.goal.x, gravity: w.env.gravity });
export function shoot(w, b, ball, d, { volley = false, reach = 1 } = {}) {
  const charge = ball.charge, pressed = rivals(w, b).some((o) => flat(o, b) < PLAY.pressedWithin);
  let err = d.q ? 0 : PLAY.aimError + (b.sprinting ? PLAY.aimErrorSprint : 0) + (pressed ? PLAY.aimErrorPressed : 0);
  if ((b.auto || b.seat === null) && !d.q) err += d.err ?? 0;
  const goalie = w.bodies.find((o) => o?.keeper && o.team !== b.team);
  const plan = planShot({ x: b.x, z: b.z, y: ball.y, team: b.team, keeper: false, shotSpeed: b.mods.shotSpeed, charge, volley, reach, goalie }, d, planEnv(w), w.rng.gauss(0, 0.5) * err * RAD);
  const last = ball.els.at(-1) ?? null, sky = volley && (b.y > 1.4 || w.time - (b.liftAt ?? -1e9) < 2000);
  ball.shot = { by: b.slot, charge, at: w.time, x: b.x, z: b.z, flight: charge >= 2 ? last : null, impact: charge >= 3 ? heroOf(b.hero).element : null, kmh: Math.round(plan.speed * 3.6), els: [...ball.els], chain: [...ball.chain], from: ball.pass?.done ?? -1, volley, up: sky };
  ball.flight = charge >= 2 ? elementId(last) : 0;
  ball.ft = 0;
  ball.pass = null; ball.was = null;
  ball.charge = 0; ball.els = []; ball.chain = []; ball.fuseAt = 0;
  b.stats.shots++;
  b.aftertouch = { ball: ball.id, at: w.time };
  b.yaw = plan.yaw;
  const head = volley && ball.y - b.y > 1.35;
  setAct(w, b, volley ? (head ? ACT.header : ACT.volley) : ACT.kick, 0.42);
  launch(w, ball, b, plan.v, volley ? (head ? 'header' : 'volley') : 'shot', { charge, q: d.q });
}
/** A ball in the air within reach is played at once: volley or header, also as a pass. */
function firstTime(w, b, name, d) {
  if (w.time < b.retrapAt) return false;
  const reach = PLAY.volleyReach * b.mods.volley;
  let ball = null;
  for (const o of w.balls) if (o.owner < 0 && !phased(o) && o.y > b.y + (name === 'pass' ? PLAY.trapHeight : 0.45) && o.y < b.y + 2.5 && Math.hypot(o.x - b.x, o.z - b.z) < reach) { ball = o; break; }
  if (!ball) return false;
  if (ball.fake) { touchBall(w, ball, b); return true; }
  credit(w, b, ball, 'loose');
  b.stats.touches++;
  if (name === 'pass') { pass(w, b, ball, { ...d, oneTouch: true }); setAct(w, b, ACT.header, 0.4); } else shoot(w, b, ball, d, { volley: true, reach: b.mods.volley > 1 ? 1.15 : 1 });
  return true;
}
/**
 * The teammate a PASS reaches: the best one inside the cone around the aim. Without an aim (yaw null) the best one anywhere, in front first.
 * null: nobody there, the ball goes into the open, for example against a wall. Works on World and ViewFrame alike.
 */
export function passTarget(w, b, yaw) {
  let best = null, score = -1e9;
  const dir = dirOf(yaw ?? b.yaw), now = w.time;
  for (const o of w.bodies) {
    if (!o || o.slot === b.slot || o.team !== b.team || (o.status !== STATUS.none && o.status !== STATUS.lifted)) continue;
    const dx = o.x - b.x, dz = o.z - b.z, dist = Math.hypot(dx, dz) || 0.01, cos = (dx * dir.x + dz * dir.z) / dist, angle = Math.acos(clamp(cos, -1, 1)) / RAD;
    if (yaw != null && angle > PLAY.passCone) continue;
    const calls = o.callUntil > now || (o.flags & 128), s = -angle * (yaw == null ? 0.55 : 1.1) - Math.abs(dist - 11) * 0.8 - (o.keeper ? 40 : 0) + (calls ? 30 : 0) + (dist < 3 ? -15 : 0);
    if (s > score) { score = s; best = o; }
  }
  return best;
}
export function pass(w, b, ball, d) {
  let to = d.to >= 0 ? w.bodies[d.to] : null;
  if (!to || to === b || to.team !== b.team) to = passTarget(w, b, d.a);
  const hands = b.hands, plan = planPass({ x: ball.x, y: ball.y, z: ball.z, yaw: b.yaw, keeper: hands }, to, d, planEnv(w));
  ball.pass = { from: b.slot, to: to?.slot ?? -1, x: b.x, z: b.z, lob: d.lob, at: w.time };
  ball.shot = null; ball.was = null; ball.flight = 0;
  b.yaw = plan.yaw;
  setAct(w, b, hands ? ACT.throw : d.lob ? ACT.lob : ACT.pass, 0.34);
  launch(w, ball, b, plan.v, hands ? 'throw' : d.lob ? 'lob' : 'pass', { to: to?.slot ?? -1 });
}

// ---------------------------------------------------------------------------------------------------- winning the ball

/** Keep the last quarter second of places. Called once per step. */
export function remember(w) {
  const row = w.trail.length >= 16 ? w.trail.shift() : { time: 0, x: Array(8).fill(0), z: Array(8).fill(0) };
  row.time = w.time;
  for (let i = 0; i < 8; i++) { const b = w.bodies[i]; row.x[i] = b ? b.x : 0; row.z[i] = b ? b.z : 0; }
  w.trail.push(row);
}
/** How far body o has moved since the moment the attacker saw. seen: host time or 0. Never more than PLAY.rewind seconds. */
function movedSince(w, o, seen) {
  moved.x = moved.z = 0;
  if (!seen || !w.trail.length) return moved;
  const t = Math.max(seen, w.time - PLAY.rewind * 1000);
  let i = w.trail.length - 1;
  while (i > 0 && w.trail[i].time > t) i--;
  const row = w.trail[i], x = o.x - row.x[o.slot], z = o.z - row.z[o.slot];
  if (Math.hypot(x, z) < 4) { moved.x = x; moved.z = z; } // a blink is no movement
  return moved;
}
const moved = { x: 0, z: 0 };

export function tackle(w, b, yaw, seen = 0) {
  if (w.time < b.tackleAt || b.dash || b.y > 0.2 || ballOf(w, b)) return false;
  if (yaw != null) b.yaw = yaw;
  if (b.sprinting) {
    b.tackleAt = w.time + PLAY.slideCooldown * 1000;
    b.slide = { from: w.time + PLAY.slideWindup * 1000, hit: -1, near: -1, late: seen ? clamp(w.time - seen, 0, PLAY.rewind * 1000) : 0 };
    setAct(w, b, ACT.windup, PLAY.slideWindup);
    b.stats.slides++;
    emit(w, 'tackle', { s: b.slot, kind: 'slide', hit: -1 });
    return true;
  }
  b.tackleAt = w.time + PLAY.pokeCooldown * 1000;
  setAct(w, b, ACT.poke, 0.28);
  const reach = PLAY.pokeReach * b.mods.poke;
  // Where the ball is, or where it was on the screen of the person who pressed.
  const reached = (o) => { if (Math.hypot(o.x - b.x, o.z - b.z) < reach) return true; const m = movedSince(w, w.bodies[o.owner], seen); return Math.hypot(o.x - m.x - b.x, o.z - m.z - b.z) < reach; };
  const ball = w.balls.find((o) => o.owner >= 0 && !o.fake && teamOf(o.owner) !== b.team && o.y < 1 && reached(o));
  const holder = ball && w.bodies[ball.owner], won = !!holder && !holder.hands && w.time > holder.graceUntil && !shielded(holder, b);
  emit(w, 'tackle', { s: b.slot, kind: 'poke', hit: won ? holder.slot : -1 });
  if (won) steal(w, b, ball, 'poke');
  return true;
}
/** Slow carriers keep their body between ball and rival. */
const shielded = (c, r) => { const f = forward(c), d = Math.hypot(r.x - c.x, r.z - c.z) || 1; return Math.hypot(c.vx, c.vz) < 6.5 && ((r.x - c.x) * f.x + (r.z - c.z) * f.z) / d < -0.35; };
export function steal(w, b, ball, how) {
  const from = ball.owner;
  ball.robbed = from; ball.robbedAt = w.time;
  if (w.bodies[from]) w.bodies[from].retrapAt = w.time + 500;
  b.stats.steals++; b.stats.points += 25;
  b.flux = Math.min(FLUX.max, b.flux + FLUX.steal);
  gainUlt(w, b, ULT.steal);
  emit(w, 'steal', { s: b.slot, from, how, c: ball.charge });
  take(w, b, ball, 'steal');
}
/** Slides that are running. Call after movement. */
function stepSlides(w) {
  for (const b of bodies(w)) {
    const s = b.slide;
    if (!s) continue;
    if (b.status !== STATUS.none) { b.slide = null; continue; }
    if (!s.go) {
      if (w.time < s.from) continue;
      s.go = true;
      const f = forward(b), length = PLAY.slideLength * b.mods.slide * (b.dyn.grip < 0.5 ? 2 : 1);
      b.dash = { x: f.x, z: f.z, speed: PLAY.slideSpeed, until: w.time + (length / PLAY.slideSpeed) * 1000, kind: 'slide' };
      setAct(w, b, ACT.slide, length / PLAY.slideSpeed);
    }
    for (const o of w.bodies) {
      if (!o || o.team === b.team || o.hands || o.status !== STATUS.none || s.hit >= 0) continue;
      const ball = ballOf(w, o), party = w.phase === 'goal' && !o.keeper;
      if (!ball && !party) continue;
      let d = Math.min(flat(o, b), ball ? Math.hypot(ball.x - b.x, ball.z - b.z) : 99);
      if (s.late) { const m = movedSince(w, o, w.time - s.late); d = Math.min(d, Math.hypot(o.x - m.x - b.x, o.z - m.z - b.z)); }
      if (d < PLAY.slideReach && o.y < 0.3 && !o.phased) {
        // A person's hop may still be on its way: the hit counts a moment later.
        if (o.seat !== null && !party) { s.touch ??= w.time; if (w.time - s.touch < PLAY.hitConfirm * 1000) continue; }
        s.hit = o.slot;
        const f = forward(b);
        if (party && (o.act === ACT.cheer || o.act === ACT.dance)) b.stats.party++;
        applyStatus(w, o, 'knocked', PLAY.slideHitDown, { by: b.slot, push: { x: f.x * 5, z: f.z * 5 } });
        if (!ball) continue;
        ball.owner = -1; ball.vx = f.x * 7; ball.vy = 2.2; ball.vz = f.z * 7; ball.robbed = o.slot; ball.robbedAt = w.time; ball.pass = null; ball.looseAt = w.time;
        // Never towards the own goal: the ball leaves to the side.
        const own = -attackZ(b.team);
        if (ball.vz * own > 2 && ball.z * own > ARENAS[w.arena].halfL - 9) { ball.vx = Math.sign(ball.x || f.x || 1) * 6; ball.vz *= 0.2; }
        b.stats.steals++; b.stats.points += POINTS.steal; gainUlt(w, b, ULT.steal);
        emit(w, 'steal', { s: b.slot, from: o.slot, how: 'slide', c: ball.charge });
      } else if (ball && d < PLAY.slideReach + CHAIN.ankleDistance && s.near < 0) s.near = o.slot;
    }
    if (b.dash) continue;
    b.slide = null;
    if (s.hit >= 0) continue;
    setAct(w, b, ACT.getup, PLAY.slideMissDown * b.mods.recover);
    b.stats.missed++;
    const dodger = w.bodies[s.near], ball = dodger && ballOf(w, dodger);
    if (ball) {
      dodger.stats.ankles++; dodger.stats.points += 20;
      gainUlt(w, dodger, ULT.ankle);
      emit(w, 'ankle', { s: dodger.slot, by: b.slot });
      charge(w, ball, 1, heroOf(dodger.hero).element, dodger, 'ankle', dodger.slot);
    }
  }
}

/** b gets the ball. Decides about completed passes and wall passes. */
export function take(w, b, ball, why) {
  if (ball.fake) return touchBall(w, ball, b);
  const at = credit(w, b, ball, why);
  ball.owner = b.slot; ball.last = b.slot; b.hands = false;
  ball.vx = ball.vy = ball.vz = ball.spin = 0;
  ball.flight = 0; ball.shot = null; ball.was = null; ball.inNet = 0; ball.still = 0;
  b.graceUntil = w.time + PLAY.grace * 1000;
  b.dribbleAt = w.time;
  b.stats.touches++;
  if (w.time > b.actUntil) setAct(w, b, ACT.trap, 0.2);
  emit(w, 'trap', { s: b.slot, from: at.from, plus: at.plus, c: ball.charge, why: at.why, el: elementId(ball.els.at(-1)) });
  if (b.buffer && b.buffer.until >= w.time) {
    const { name, d } = b.buffer;
    b.buffer = null;
    if (name === 'kick') shoot(w, b, ball, { ...d, oneTouch: true });
    else pass(w, b, ball, { ...d, oneTouch: true });
  }
}
function credit(w, b, ball, why) {
  const p = ball.pass;
  let plus = 0, from = -1, reason = why;
  if (p && p.from !== b.slot && teamOf(p.from) === b.team && why !== 'steal') {
    const passer = w.bodies[p.from];
    if (Math.hypot(b.x - p.x, b.z - p.z) >= PLAY.passMinDistance && passer) {
      from = p.from; reason = 'pass'; plus = 1;
      passer.stats.passes++; passer.stats.points += 8;
      passer.flux = Math.min(FLUX.max, passer.flux + FLUX.pass);
      gainUlt(w, passer, ULT.pass); gainUlt(w, b, ULT.receive);
      plus = passCharge(w, passer);
      charge(w, ball, plus, heroOf(passer.hero).element, b, 'pass', passer.slot);
    }
    ball.pass = { done: p.from };
  } else {
    if (ball.wallBy === b.slot && w.time - ball.wallAt < CHAIN.wallWindow * 1000 && w.time > (b.wallPassAt ?? 0)) {
      b.wallPassAt = w.time + CHAIN.wallEvery * 1000;
      plus = 1; reason = 'wall';
      charge(w, ball, 1, heroOf(b.hero).element, b, 'wall', b.slot);
    }
    ball.pass = null;
  }
  ball.wallBy = -1;
  return { plus, from, why: reason };
}
/** Free real balls: who gets them? */
function stepLoose(w, ball) {
  if (ball.owner >= 0 || phased(ball)) return;
  const speed = Math.hypot(ball.vx, ball.vz), shot = ball.shot, young = shot && w.time - shot.at < 700, fresh = ball.last >= 0 && w.time - ball.looseAt < PLAY.freshTime * 1000;
  let first = null, second = null, d1 = 1e9, d2 = 1e9;
  for (const b of w.bodies) {
    if (!b) continue;
    if (b.keeper && !w.emptyNets && inOwnZone(w, b, ball, 0.3)) { if (keeperTouch(w, b, ball)) return; continue; }
    if (b.status !== STATUS.none || w.time < b.retrapAt || b.act === ACT.getup || (b.dash && b.dash.kind === 'slide')) continue;
    const d = Math.hypot(ball.x - b.x, ball.z - b.z), low = ball.y < b.y + PLAY.trapHeight && ball.y > b.y - 0.4;
    if (!low || d > PLAY.trapRadius * PLAY.trapWanted * b.mods.trap) continue;
    // A friend's shot flies past, unless he asked for the first touch himself.
    if (young && teamOf(shot.by) === b.team && !b.buffer) continue;
    const fast = Math.hypot(ball.vx - b.vx, ball.vz - b.vz);
    if (fast > PLAY.trapSpeed) { if (d < 0.5 * b.mods.size + ball.r) return block(w, b, ball); continue; }
    if (d > trapReach(fast, ball.pass?.to === b.slot, fresh && teamOf(ball.last) !== b.team) * b.mods.trap) continue;
    if (d < d1) { if (first && first.team !== b.team) { second = first; d2 = d1; } first = b; d1 = d; } else if (d < d2 && (!first || first.team !== b.team)) { second = b; d2 = d; }
  }
  if (!first) return;
  const closing = (b) => ((ball.x - b.x) * (b.vx - ball.vx * 0.2) + (ball.z - b.z) * (b.vz - ball.vz * 0.2)) / (Math.hypot(ball.x - b.x, ball.z - b.z) || 1);
  if (second && speed < 14 && d2 - d1 < 0.55 && w.time > first.clashAt && w.time > second.clashAt && closing(first) > PLAY.clashClosing && closing(second) > PLAY.clashClosing) return clash(w, first, second, ball);
  take(w, first, ball, 'loose');
}
/**
 * Pure: how far a body reaches for a low ball that passes with this relative speed. wanted: the pass is meant for him.
 * fresh: a rival kicked it a moment ago. Nobody plucks it from his foot, only a body in the lane stops it.
 */
export const trapReach = (speed, wanted = false, fresh = false) => PLAY.trapRadius * (fresh ? PLAY.trapFresh : wanted ? PLAY.trapWanted : lerp(1, PLAY.trapFast, clamp((speed - PLAY.trapSlow) / (PLAY.trapSpeed - PLAY.trapSlow), 0, 1)));
function block(w, b, ball) {
  const shot = ball.shot, f = Math.hypot(ball.vx, ball.vz) || 1;
  if (shot && teamOf(shot.by) !== b.team) { b.stats.blocks++; b.stats.points += POINTS.block; gainUlt(w, b, 6); if (shot.charge >= 3) combo(w, b, 'tookOne'); }
  emit(w, 'block', { s: b.slot, p: point(ball), c: shot?.charge ?? 0 });
  if (shot?.charge >= 3) applyStatus(w, b, 'knocked', 1.2, { by: shot.by, push: { x: (ball.vx / f) * 11, z: (ball.vz / f) * 11 }, up: 4, force: true });
  onImpact(w, ball, b);
  ball.vx *= -PLAY.blockKeep; ball.vz *= -PLAY.blockKeep; ball.vy = Math.abs(ball.vy) * 0.4 + 2;
  ball.was = shot && { ...shot, until: w.time + 2500 };
  ball.last = b.slot; ball.pass = null; ball.shot = null; ball.flight = 0;
}
function clash(w, a, b, ball) {
  const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1, nx = dx / d, nz = dz / d, side = w.rng.sign();
  for (const [o, s] of [[a, -1], [b, 1]]) {
    o.clashAt = w.time + PLAY.clashCooldown * 1000;
    applyStatus(w, o, 'knocked', 0.45, { force: true, push: { x: nx * s * PLAY.clashRecoil * o.mods.weight, z: nz * s * PLAY.clashRecoil * o.mods.weight } });
    setAct(w, o, ACT.clash, 0.45);
  }
  ball.vx = -nz * side * 14; ball.vz = nx * side * 14; ball.vy = 3.4; ball.pass = null; ball.looseAt = w.time;
  emit(w, 'clash', { a: a.slot, b: b.slot, p: point(ball) });
}

// ---------------------------------------------------------------------------------------------------- Flux Chain

/** A named trick outside of a goal. Goals carry their combo in the goal event. */
export function combo(w, b, id) {
  b.stats.combos++; b.stats.points += POINTS.combo;
  emit(w, 'combo', { id, s: b.slot });
}
export function gainUlt(w, b, n) {
  if (!b) return;
  const behind = clamp(w.score[1 - b.team] - w.score[b.team], 0, 3);
  b.ult = Math.min(ULT.max, b.ult + n * (1 + ULT.trailing[behind]) * (w.surge ? ULT.surge : 1));
}
export function charge(w, ball, n, element, b, why, giver = -1) {
  if (ball.fake) return;
  const before = ball.charge;
  ball.charge = Math.min(3, before + n);
  ball.els.push(element); ball.chain.push(giver);
  if (ball.els.length > 5) { ball.els.shift(); ball.chain.shift(); }
  if (ball.charge === 3 && !ball.fuseAt) ball.fuseAt = w.time + (w.surge ? CHAIN.fuseSurge : CHAIN.fuse) * 1000;
  if (ball.charge !== before) emit(w, 'charge', { c: ball.charge, fuse: ball.fuseAt ? round2((ball.fuseAt - w.time) / 1000) : 0, s: b?.slot ?? -1, why });
}
export function overload(w, ball) {
  const carrier = w.bodies[ball.owner] ?? null, hit = [];
  for (const b of bodies(w)) {
    const dx = b.x - ball.x, dz = b.z - ball.z, d = Math.hypot(dx, dz);
    if (d > CHAIN.blastRadius) continue;
    const speed = lerp(CHAIN.blastInner, CHAIN.blastOuter, d / CHAIN.blastRadius), me = b === carrier;
    hit.push(b.slot);
    b.stats.blown += me ? 1 : 0;
    gainUlt(w, b, ULT.blown);
    applyStatus(w, b, 'knocked', me ? CHAIN.carrierDown : CHAIN.blastDown, { force: true, by: ball.owner, push: d > 0.05 ? { x: (dx / d) * speed, z: (dz / d) * speed } : { x: 0, z: 0 }, up: me ? CHAIN.carrierUp : 3 });
  }
  if (carrier) {
    const friends = hit.filter((s) => teamOf(s) === carrier.team && s !== carrier.slot).length;
    carrier.stats.friendly += friends;
    if (friends > hit.length - friends - 1) carrier.stats.points += POINTS.friendlyBlast;
  }
  emit(w, 'overload', { p: point(ball), s: ball.owner, hit });
  w.blastAt = w.time;
  ball.owner = -1; ball.charge = 0; ball.els = []; ball.chain = []; ball.fuseAt = 0; ball.pass = null; ball.shot = null; ball.was = null; ball.flight = 0; ball.still = 0;
  ball.vx = w.rng.range(-1, 1); ball.vz = w.rng.range(-1, 1); ball.vy = CHAIN.ballPop; ball.looseAt = w.time;
}

/** One step of every ball: carried or free, fuse, cooling, contacts. @param {(ball:any, team:number)=>void} scored */
export function stepBalls(w, dt, scored) {
  stepSlides(w);
  const env = envOf(w);
  // SHOOT or PASS pressed a moment too early for a high ball: played as soon as it is in reach.
  for (const b of w.bodies) if (b?.buffer && b.buffer.until >= w.time && b.status === STATUS.none && !ballOf(w, b) && firstTime(w, b, b.buffer.name, b.buffer.d)) b.buffer = null;
  for (const ball of w.balls.length > 1 ? [...w.balls] : w.balls) {
    if (ball.fake) continue; // fakes belong to the powers package
    const b = w.bodies[ball.owner];
    if (b) {
      const at = carryPoint(b, b.mods.size, b.sprinting, carry), k = Math.min(1, 26 * dt);
      ball.x += b.vx * dt; ball.z += b.vz * dt;
      ball.x += (at.x - ball.x) * k; ball.y += (at.y - ball.y) * k; ball.z += (at.z - ball.z) * k;
      ball.vx = b.vx; ball.vy = 0; ball.vz = b.vz;
      b.stats.dribble = Math.max(b.stats.dribble, (w.time - (b.dribbleAt ?? w.time)) / 1000);
      if (b.status !== STATUS.none) { ball.owner = -1; ball.looseAt = w.time; b.hands = false; } else if (!b.hands) shoulder(w, b, ball, dt);
      crowd(w, b, ball);
    } else {
      ball.owner = -1;
      bend(w, ball, dt);
      stepBall(ball, dt, env, (kind, speed, team) => {
        if (kind === 'goal') return scored(ball, team);
        if (kind === 'turf' || kind === 'net') return;
        if (kind === 'post' && ball.shot) { const s = w.bodies[ball.shot.by]; if (s) s.stats.posts++; }
        if (kind !== 'post' && speed > 3) { ball.wallAt = w.time; ball.wallBy = ball.last; }
        if (speed > 5) { emit(w, kind === 'post' ? 'post' : 'wall', { p: point(ball), v: round2(speed) }); if (ball.shot?.charge >= 3) onImpact(w, ball, null); }
        if (kind !== 'post') { ball.shot = ball.shot && speed < 4 ? null : ball.shot; ball.flight = 0; }
      });
      stepLoose(w, ball);
      idleBall(w, ball, dt);
      const wait = w.time - ball.looseAt;
      if (ball.owner < 0 && ball.charge > 0 && !ball.fuseAt && wait > CHAIN.coolAfter * 1000) { ball.charge--; ball.els.pop(); ball.chain.pop(); ball.looseAt = w.time - (CHAIN.coolAfter - CHAIN.coolEvery) * 1000; emit(w, 'charge', { c: ball.charge, fuse: 0, s: -1, why: 'cold' }); }
    }
    if (w.surge && ball.charge < 1 && !ball.shot && w.phase !== 'goal') { ball.charge = 1; ball.els = ['rune']; ball.chain = [-1]; }
    if (ball.fuseAt && w.time >= ball.fuseAt) overload(w, ball);
  }
}
const carry = {};
/** Nobody gets to a ball that lies still: the crystal above the centre pulls it back into the game. */
function idleBall(w, ball, dt) {
  if (ball.owner >= 0 || w.phase === 'warmup' || w.phase === 'goal' || Math.hypot(ball.vx, ball.vy, ball.vz) > 1) { ball.still = 0; return; }
  ball.still += dt;
  if (ball.still < PLAY.nudgeAfter) return;
  ball.still = 0;
  const d = Math.hypot(ball.x, ball.z) || 1;
  ball.vx = (-ball.x / d) * 5; ball.vz = (-ball.z / d) * 5; ball.vy = 5; ball.inNet = 0;
  emit(w, 'boom', { k: 'nudge', p: point(ball), s: -1 });
}
/** Steering after the kick. */
function bend(w, ball, dt) {
  const b = ball.last >= 0 ? w.bodies[ball.last] : null, a = b?.aftertouch;
  if (!a || a.ball !== ball.id) return;
  const age = (w.time - a.at) / 1000;
  if (age > PLAY.aftertouchTime || !ball.shot) { b.aftertouch = null; return; }
  aftertouch(ball, b.intent, age, b.mods.aftertouch, dt);
}
/** Pure, the client bends its own predicted shot with it. */
export function aftertouch(ball, intent, age, factor, dt) {
  const v = Math.hypot(ball.vx, ball.vz) || 1, px = -ball.vz / v, pz = ball.vx / v, side = intent.x * px + intent.z * pz, pull = PLAY.aftertouch * factor * (1 - age / PLAY.aftertouchTime) * side * dt;
  ball.vx += px * pull; ball.vz += pz * pull;
}
function shoulder(w, c, ball, dt) {
  for (const b of w.bodies) {
    if (!b || b.team === c.team) continue;
    if ((b.keeper && !w.emptyNets) || b.status !== STATUS.none || b.y > 0.3 || w.time < c.graceUntil || Math.hypot(ball.x - b.x, ball.z - b.z) > PLAY.shoulderRadius || shielded(c, b)) { b.shoulder = 0; continue; }
    b.shoulder += dt;
    if (b.shoulder >= PLAY.shoulderTime) { b.shoulder = 0; steal(w, b, ball, 'shoulder'); return; }
  }
}
/** The crowd charges the ball of a team that hides in its own half. */
function crowd(w, b, ball) {
  const own = b.z * (b.team === 0 ? 1 : -1) > 0;
  if (!own || (w.phase !== 'play' && w.phase !== 'golden') || ball.crowdTeam !== b.team) { ball.crowdAt = w.time + CHAIN.crowdWait * 1000; ball.crowdTeam = b.team; return; }
  if (w.time < ball.crowdAt) return;
  ball.crowdAt = w.time + CHAIN.crowdEvery * 1000;
  charge(w, ball, 1, 'rune', b, 'crowd');
  emit(w, 'trap', { s: b.slot, from: -1, plus: 1, c: ball.charge, why: 'crowd', el: elementId('rune') });
}
