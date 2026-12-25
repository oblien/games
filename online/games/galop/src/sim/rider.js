// One animal, one step of 1/120 s. Used by the host for the truth and by every page to draw the present. Pure: it only changes `a`.
import { modsOf } from '../data/twists.js';
import { EDGE, G, HOLD, LANE, LEN, MOVE, TOOL, WAGON, WID, WOLF } from '../tune.js';
import { HORSES } from '../data/horses.js';
import { beside, clamp, smooth } from './track.js';

export const RIDER = 0, WOLFLING = 1, DOWN = 2; // form
const less = (t, dt) => (t > dt ? t - dt : 0);

/** Everything about one animal. Numbers only, so that it packs and saves easily. */
export function makeAnimal(i, { horse = 0, d = 0, lane = 0, form = RIDER } = {}) {
  return {
    i, form, horse, d, x: lane * LANE, vx: 0, lane, speed: 0, height: 0, vy: 0, stride: i * 0.19,
    energy: 100, push: false, pushing: false, spent: false, recovery: 0, // push: what the player holds, pushing: what the horse does
    kick: 0, rattle: 0, landed: 0, leapWait: 0, jump: 0, free: false, wet: 0, gate: 0, shoe: 0, chain: 0, blocked: false, draft: false,
    hold: -1, fumble: 0, safe: 0, bitten: 0, shoveWait: 0, steered: 9, steerDir: 0, // hold: number of the string of sausages
    item: 0, garlic: 0, drag: 0, fright: 0, useWait: 0, // item: number in data/items.js. drag: honey or lasso. fright: above TOOL.brave no gallop, below that immune
    bites: 0, seq: 0,
  };
}
export const airTime = (h) => (2 * h.leap) / G;
export const statsOf = (a) => (a.form === WOLFLING ? WOLF : HORSES[a.horse]);

/** Steer. dir -1 or 1. One lane per press. */
export function steer(a, dir) {
  const lane = clamp(a.lane + dir, -2, 2);
  a.steerDir = dir;
  a.steered = 0;
  a.lane = lane;
}
export const jump = (a) => void (a.jump = 0.17);

/** Lane spring and flight: the part of a move that a late command can catch up on. */
export function sway(a, dt, lo = -2 * LANE, hi = 2 * LANE, handling = 1) {
  const r = (a.height <= 0 ? MOVE.spring : MOVE.air) * handling;
  const pull = clamp((a.lane * LANE - a.x) * r * r - 2 * r * a.vx, -MOVE.pull, MOVE.pull);
  a.vx = clamp(a.vx + pull * dt, -MOVE.side, MOVE.side);
  const want = a.x + a.vx * dt;
  a.x = clamp(want, Math.min(lo, hi), Math.max(lo, hi));
  if (Math.abs(a.x - want) > 1e-7) a.vx = 0;
}
export function fly(a, dt) {
  if (a.height <= 0 && a.vy <= 0) return false;
  a.height += dt * (a.vy - 0.5 * G * dt);
  a.vy -= G * dt;
  if (a.height > 0) return false;
  a.height = a.vy = 0;
  a.landed = 0.26;
  return true;
}

/**
 * @param {any} a
 * @param {{animals:any[], track:import('./track.js').Track, wall:number, pace:number, say?:(name:string,a:any,extra?:any)=>void}} w
 *   wall: rear end of the wagon in metres, Infinity without one. pace: its speed. prey: where the last rider is, only in the last ride. home: his factor for breath
 */
export function stepAnimal(a, w, dt) {
  if (a.form === DOWN) {
    a.speed = Math.max(0, a.speed - 14 * dt);
    a.d += a.speed * dt;
    a.height = a.vy = 0;
    return;
  }
  const h = statsOf(a), wolf = a.form === WOLFLING, holds = a.hold >= 0, from = a.d, track = w.track, mods = modsOf(track.twist), wide = WID * mods.wide;
  a.recovery = less(a.recovery, dt);
  a.kick = less(a.kick, dt);
  a.rattle = less(a.rattle, dt);
  a.landed = less(a.landed, dt);
  a.leapWait = less(a.leapWait, dt);
  a.wet = less(a.wet, dt);
  a.fumble = less(a.fumble, dt);
  a.safe = less(a.safe, dt);
  a.bitten = less(a.bitten, dt);
  a.shoveWait = less(a.shoveWait, dt);
  a.garlic = less(a.garlic, dt);
  a.drag = less(a.drag, dt);
  a.fright = less(a.fright, dt);
  a.useWait = less(a.useWait, dt);
  a.steered += dt;
  if (a.jump > 0) {
    if (!a.height && !a.leapWait && a.rattle <= 0.31) {
      a.vy = h.leap;
      a.jump = 0;
      a.free = true; // becomes a paid jump unless it clears something
      a.leapWait = wolf ? WOLF.pounceWait : airTime(h) + MOVE.jumpRest;
      if (wolf) a.kick = WOLF.pounceTime;
      w.say?.('jump', a);
    } else a.jump = less(a.jump, dt);
  }
  // Sideways. Horses do not ride through each other, wolves slip between their legs.
  let lo = -2 * LANE, hi = 2 * LANE;
  if (!wolf)
    for (const o of w.animals) {
      if (o === a || o.form !== RIDER || Math.abs(o.d - from) >= LEN - 1e-7) continue;
      if (o.x > a.x) hi = Math.min(hi, o.x - wide);
      else lo = Math.max(lo, o.x + wide);
    }
  sway(a, dt, lo, hi, h.handling * (holds ? HOLD.handling : 1));
  // Who is in front?
  let limit = Infinity, room = Infinity;
  a.blocked = a.draft = false;
  if (!wolf)
    for (const o of w.animals) {
      if (o === a || o.form !== RIDER || Math.abs(o.x - a.x) >= wide - 1e-7) continue;
      const gap = o.d - from;
      if (gap <= 0 || gap >= MOVE.draft) continue;
      a.draft = true;
      room = Math.min(room, Math.max(0, gap - LEN));
      const pace = o.speed + Math.max(0, gap - LEN - 0.19) * 2.6;
      if (pace < a.speed + 1.2 && gap < LEN + 1.3) a.blocked = true;
      limit = Math.min(limit, pace);
    }
  // The wagon fills the road.
  const lag = w.wall - from;
  if (lag < MOVE.draft) {
    room = Math.min(room, Math.max(0, lag));
    limit = Math.min(limit, w.pace + Math.max(0, lag - WAGON.gap) * 2.6);
    if (lag > 0 && !wolf) a.draft = true;
  }
  // Breath
  if (a.spent && a.energy >= MOVE.wake) a.spent = false;
  a.pushing = a.push && (holds || (!a.spent && a.fright <= TOOL.brave)) && a.rattle < 0.15;
  if (!holds) {
    if (a.pushing) {
      a.energy = Math.max(0, a.energy - dt * h.drain * (a.draft ? MOVE.draftDrain : 1) * (w.home && !wolf ? w.home : 1));
      a.recovery = 0.27;
      if (a.energy <= 0 && !a.spent) {
        a.spent = true;
        w.say?.('tired', a);
      }
    } else if (!a.recovery) a.energy = Math.min(100, a.energy + dt * h.rest * (a.draft ? MOVE.draftRest * mods.draft : 1));
  }
  // Forward
  const hill = (track.rise(from + 1) - track.rise(from - 1)) * 0.5;
  const curve = (track.bend(from + 4) - 2 * track.bend(from) + track.bend(from - 4)) / 16;
  const base = holds ? (a.pushing || a.rattle >= 0.15 ? HOLD.sprint : HOLD.rein) : a.pushing ? h.sprint : h.cruise - (a.spent ? MOVE.tired : 0);
  const behind = w.prey !== undefined && wolf ? w.prey - from - 9 : lag < 1e6 ? lag - MOVE.field : 0;
  const wind = 1 + clamp(behind * MOVE.tail, 0, MOVE.tailMax);
  const kick = smooth(a.kick / 0.9) * (wolf ? WOLF.pounce : MOVE.kick);
  let want = (base + kick) * wind * (1 - (a.bitten > 0 ? WOLF.slow : 0)) * (1 - (a.drag > 0 ? TOOL.drag : 0)) - MOVE.hill * hill - Math.abs(a.vx) * MOVE.sideDrag;
  if (mods.mud && !wolf && a.height <= 0 && Math.abs(a.x) > 1.6 * LANE) want *= 0.88;
  want = Math.min(limit, want * (1 - smooth(a.rattle / 0.65) * 0.62));
  const most = a.speed < MOVE.slow ? MOVE.start : a.pushing ? MOVE.push : MOVE.ease;
  a.speed = Math.max(0, Math.min(limit, a.speed + dt * clamp((want - a.speed) * MOVE.gain, -(a.blocked ? MOVE.blockBrake : MOVE.brake), most)));
  a.d += Math.min(dt * a.speed * clamp(1 + a.x * curve, 0.95, 1.05), room);
  a.stride += dt * (a.height <= 0 ? a.speed / (3.9 + 0.18 * a.speed) : 0.52);
  if (fly(a, dt)) {
    if (a.free && !wolf) a.energy = Math.max(0, a.energy - MOVE.jumpCost);
    a.free = false;
    w.say?.('land', a);
  }
  // Obstacles
  for (let o = track.obstacles[a.gate]; o && a.d >= o.at; o = track.obstacles[a.gate]) {
    a.gate++;
    if (wolf || beside(o, a.x)) continue; // wolves slip under and through
    if (a.height >= o.height) clear(a, mods, w.say);
    else if (a.far && !a.trip) a.trip = { o: a.gate - 1, t: w.t }; // his jump may still be on its way, ride.js decides
    else crash(a, o, w.say);
  }
  // Horseshoes
  for (let s = track.shoes[a.shoe]; s && a.d >= s.at; s = track.shoes[a.shoe]) {
    a.shoe++;
    if (wolf) continue;
    if (Math.abs(a.x - s.lane * LANE) > 0.97) {
      a.chain = 0;
      continue;
    }
    a.chain++;
    const third = a.chain % 3 === 0;
    a.energy = Math.min(100, a.energy + (third ? MOVE.streak : MOVE.shoe));
    a.kick = Math.max(a.kick, third ? 1.87 : 0.7);
    w.say?.(third ? 'streak' : 'shoe', a);
  }
}
/** Over an obstacle. */
export function clear(a, mods, say) {
  a.kick = Math.max(a.kick, 0.67 * mods.clean);
  a.free = false;
  a.leapWait = Math.min(a.leapWait, airTime(statsOf(a)) * 0.5 + 0.19);
  say?.('clean', a);
}
export function crash(a, o, say) {
  const water = o.kind === 'water';
  a.speed *= water ? MOVE.wetSpeed : MOVE.hitSpeed;
  a.rattle = water ? MOVE.wetRattle : MOVE.hitRattle;
  if (water) a.wet = MOVE.wetTime;
  a.kick = a.chain = 0;
  say?.(water ? 'splash' : 'hit', a);
}
export { EDGE };
