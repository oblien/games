// Skills, ultimates, elements, chaos cards and special boosts. This file is the whole interface between football and magic. Owner: powers.
// skills.js: the press and what follows. ults.js: wind-ups done, zones that pull, lift and blow. impacts.js: charged shots. special.js: ice blocks, fakes,
// giant ball, cards with own rules. brain.js: when bots use all that. zones.js, common.js: helpers. flight.js: pure ball effects, also on clients.
import { heroOf } from '../../data/heroes.js';
import { BOT_LEVELS } from '../../data/bots.js';
import { ULT, WARDEN } from '../../data/tuning.js';
import { ACT, dirOf, point } from '../../protocol.js';
import { clamp, emit, setAct } from '../state.js';
import { decide } from './brain.js';
import { SKILLS, aimPoint, blinkTo, stepSkills } from './skills.js';
import { stepUlts, stepZones } from './ults.js';
import { stepFlights } from './impacts.js';
import { foolBots, stampReady, stepBoosts, stepFakes, stepGiant, stepIce, stepScorch, stepSock, touchFake } from './special.js';

export { addZone, landing, MAX_ZONES } from './zones.js';
export { onImpact, onKick } from './impacts.js';
export { powerCombo } from './special.js';

const cents = (v) => Math.round(v * 100) / 100;
/**
 * SKILL or ULT pressed by a person or a bot. d = { a: yaw|null, d: 0..1 of the range }. Checks cooldown and charge.
 * The body is free (no status, no slide) when this is called. @returns {boolean} true when it started
 * Events: skill { s, h, p, a, d, from?: place before a blink, prey?: slot that is about to be robbed, to?: marked point }
 *         ult { s, h, p, a, d, up, to: marked point on the grass }
 */
export function usePower(w, b, kind, d) {
  const h = heroOf(b.hero), p = h[kind], yaw = d.a ?? b.yaw;
  if (b.casting) return false;
  if (kind === 'skill') {
    if (w.time < b.skillAt) return false;
    const at = point(b), done = SKILLS[b.hero]?.(w, b, p, yaw, d.d);
    if (!done) return false;
    if (b.hero === 'pip') foolBots(w, b.team);
    b.skillAt = w.time + p.cooldown * b.mods.skillCooldown * 1000 * (w.phase === 'warmup' ? 0.25 : 1);
    emit(w, 'skill', { s: b.slot, h: b.hero, p: at, a: cents(yaw), d: cents(d.d ?? 1), ...(done === true ? {} : done) });
    return true;
  }
  if (b.ult < ULT.max) return false;
  const to = p.aim === 'point' ? aimPoint(b, yaw, d.d, p.range, w.arena) : { x: b.x, z: b.z };
  b.ult = 0;
  b.casting = { at: w.time + p.windup * 1000, yaw, d: d.d, x: to.x, z: to.z };
  if (p.aim === 'point') b.yaw = yaw;
  if (b.hero === 'brax' && b.y < 0.05) { b.vy = 3.9; b.y = 0.01; } // leaps, lands when the ring starts
  setAct(w, b, ACT.ult, p.windup + 0.35);
  emit(w, 'ult', { s: b.slot, h: b.hero, p: point(b), a: cents(yaw), d: cents(d.d ?? 1), up: p.windup, to: [cents(to.x), 0, cents(to.z)] });
  return true;
}
/** Once per step, after bodies moved and before balls move: windups, zones, holes, rings, wind, fake balls, cards, vents. */
export function stepPowers(w, dt) {
  for (const b of w.bodies) {
    if (!b) continue;
    if (b.liftedBy && w.time - b.liftedAt > 2000) b.liftedBy = null;
    stepUlts(w, b);
    stepSkills(w, b, dt);
    stepBoosts(w, b);
    // Bots in the field ask through sim/bots.js, goalkeepers only know football. They use their fist and mitts from here.
    if (b.keeper && (b.seat === null || b.auto) && b.bot && !b.bot.calm && w.tick % 6 === b.slot % 6) {
      const go = decide(w, b, BOT_LEVELS[b.bot.level] ?? BOT_LEVELS.pro);
      if (go) usePower(w, b, go.kind, go);
    }
  }
  stepZones(w, dt);
  stepFlights(w, dt);
  stepFakes(w, dt);
  stepGiant(w, dt);
  stepIce(w, dt);
  stepSock(w);
  stepScorch(w);
}
/** Charge that a completed pass of b gives: 1, or 2 with a ready DOUBLE STAMP. Called once per completed pass. Keep the state in plain body fields (checkpoints). */
export function passCharge(w, b) {
  if (!stampReady(w, b)) return 1;
  b.stampAt = w.time + 10000;
  emit(w, 'boom', { k: 'stamp', p: point(b), s: b.slot });
  return 2;
}
/**
 * Pure, for the guest's own screen: what my body does at once when I press SKILL or ULT, before the host answers. Return null when nothing moves.
 * @param {{x:number,z:number,yaw:number}} from
 * @param {string} [arena] id, so a blink does not end in a wall
 * @returns {{dash?:{x:number,z:number,speed:number,seconds:number,kind:string}, jumpTo?:{x:number,z:number}, buff?:{spd:number,seconds:number}, push?:{x:number,z:number}, act:number, seconds:number}|null}
 *   buff: speed factor until the snapshot brings the real one. push: velocity right now
 */
export function foreseePower(hero, kind, from, yaw, d, arena = 'colosseum') {
  const h = heroOf(hero), p = h[kind], f = dirOf(yaw);
  if (kind === 'ult') return { act: ACT.ult, seconds: p.windup + 0.35 };
  if (hero === 'kira') return { dash: { ...f, speed: p.distance / p.time, seconds: p.time, kind: 'dash' }, act: ACT.dash, seconds: p.time };
  if (hero === 'nova') return { jumpTo: blinkTo(from, yaw, d, arena), act: ACT.blink, seconds: 0.35 };
  if (hero === 'zane') return { buff: { spd: 1.25, seconds: p.time }, push: { x: f.x * p.speed, z: f.z * p.speed }, act: ACT.cast, seconds: 0.2 };
  return { act: hero === 'warden' ? ACT.punch : ACT.cast, seconds: { brax: 0.45, pip: 0.3, ayla: 0.35 }[hero] ?? 0.5 };
}
/** Somebody touched a fake ball. */
export function touchBall(w, ball, b) { touchFake(w, ball, b); }
/** Should this bot use a power now? Called about 10 times per second. @returns {{kind:'skill'|'ult',a:number|null,d:number}|null} */
export const botPower = (w, b, level) => decide(w, b, level);
/** A boost card was chosen. Static mods apply by themselves, special rules start here. */
export function onBoost(w, b, id) {
  if (id === 'sock') b.sock = true;
  if (id === 'stamp') b.stampAt = 0;
}
/** Chaos cards. */
export function startCard(w, id) {}
export function endCard(w) {}
/** Between rounds and after goals. */
export function clearPowers(w) {
  w.zones = [];
  w.env = { gravity: 1, ice: false, wind: [0, 0], ballScale: 1 };
  w.balls = w.balls.filter((o) => !o.fake);
  w.horizon = null; w.scorchAt = w.blastAt;
  for (const o of w.balls) { o.big = o.cannon = o.strip = null; }
  for (const b of w.bodies) {
    if (!b) continue;
    b.casting = b.surge = b.thunder = b.blink = b.fist = b.rampart = b.updraft = b.shove = b.liftedBy = null;
    b.buffs = []; b.phased = false; b.mittsUntil = 0; b.thaw = 0;
    if (b.immuneUntil > w.time + 1000) b.immuneUntil = w.time;
    if (b.bot) { b.bot.fooled = null; b.bot.idea = null; }
  }
}
export { clamp, WARDEN };
