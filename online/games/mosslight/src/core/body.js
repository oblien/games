// One body, one mover. The player's own controller and the Locals both call stepBody(), so nobody has other rules.
// It wraps the old, tested movement of src/rules and adds what a party needs: pace, shoves, gravity, locks.
import { spawn, step, footing, clamp } from '../rules/island.js';
import { takeOff, fold } from '../rules/sky.js';
import { dragonStep, saddle } from '../rules/dragon-flight.js';
import { onDragon } from '../rules/dragon-lands.js';
import { drive, seatPlayer } from '../rules/drive.js';
import { LOCK } from './protocol.js';
import { SCALES, TWISTS, RULES } from './content.js';

const { hypot, abs, exp, sin, cos, atan2 } = Math;
export const WALK = 7.6, JUMP = 8.6, GRAVITY = 21;
/** Decay of a shove per second: 11 m/s on the ground carries 2.75 m, in the air almost all of it stays. */
const GRIP = 4, AIR = 0.3;

/**
 * A body is the old player object (x y z yaw vy walk grounded glide flying bank boost cooldown vehicle dragon speed steer ...)
 * plus kx, kz (shove in m/s), aim, pitch (where it looks), spin (seconds left of a car spin).
 */
export const newBody = (i = 0) => ({ ...spawn(i), slip: 0, kx: 0, kz: 0, aim: 0, pitch: 0, spin: 0, fire: false, cast: false, emote: 0 });

export function modeOf(p) {
  if (p.vehicle >= 0) return p.rider ? 'rider' : 'car';
  if (onDragon(p)) return 'dragon';
  if (p.flying) return 'fly';
  if (p.glide) return 'glide';
  return p.y < 0.12 && p.y > -0.6 && p.wet ? 'swim' : 'walk';
}

/**
 * What a body may do right now, from its status, the twist of the day and the running event.
 * @param {any} st Status
 * @param {string|null} twist key of TWISTS
 * @param {{gravity?:number, jump?:number}} [rules] event.doc.rules
 */
export function modsOf(st, twist, rules, out = {}) {
  const t = TWISTS[twist];
  const duck = st.form === 'duck' || st.form === 'heckler';
  out.pace = st.pace;
  out.lock = st.lock;
  out.gravity = rules?.gravity ?? t?.gravity ?? GRAVITY;
  out.jump = duck ? RULES.duckJump : (rules?.jump ?? JUMP);
  out.radius = t?.radius ?? RULES.bodyRadius;
  out.scale = SCALES[st.scale] ?? 1;
  out.floaty = st.form === 'bubble';
  return out;
}

/** The speed src/rules/island.js will use this step, before pace. */
function baseSpeed(p, field, dt) {
  if (p.flying) return p.boost - dt > 0 ? 24 : 12.5;
  if (footing(field, p.x, p.z, p.y) < -0.37 && p.y < 0.12) return 4.6;
  return p.glide ? 9 : WALK;
}
const turnTo = (yaw, target, k) => yaw + atan2(sin(target - yaw), cos(target - yaw)) * k;

/**
 * One step on foot, in water, gliding or on wings.
 * @param {{x:number, z:number, jump?:boolean, hold?:boolean, up?:number}} want x, z: direction in the world, length up to 1.
 *   jump: pressed now. hold: jump is held (glide). up: -1..1 for wings
 * @param {ReturnType<typeof modsOf>} mods
 * @param {any} field the world as the rules see it, see field.js
 */
export function stepBody(p, want, mods, dt, field) {
  const stuck = mods.lock & LOCK.move || mods.floaty;
  let x = stuck ? 0 : want.x, z = stuck ? 0 : want.z;
  const len = hypot(x, z);
  if (len > 1) {
    x /= len;
    z /= len;
  }
  if (p.flying && mods.lock & LOCK.fly) fold(p);
  const jump = !!want.jump && !stuck && !(mods.lock & LOCK.jump);
  const hold = !!want.hold && !stuck && !(mods.lock & LOCK.fly);
  const pace = p.flying ? 1 : mods.pace;
  const shoved = abs(p.kx) + abs(p.kz) > 0.15;
  const yaw = p.yaw, wasDown = p.grounded, walk = p.walk;
  let dx = x * pace, dz = z * pace;
  if (shoved) {
    const base = baseSpeed(p, field, dt);
    dx += p.kx / base;
    dz += p.kz / base;
    const keep = exp(-dt * (p.grounded ? GRIP : AIR));
    p.kx *= keep;
    p.kz *= keep;
  } else p.kx = p.kz = 0;
  if (!p.grounded && !p.flying) p.vy += (GRAVITY - mods.gravity) * dt;
  if (mods.floaty) {
    p.grounded = false;
    p.vy = 21 * dt + clamp(0.9 - (p.y - footing(field, p.x, p.z, p.y) - 1.6) * 0.8, -1, 1.4);
  }
  step(p, dx, dz, dt, jump, hold, field, want.up ?? 0);
  p.wet = footing(field, p.x, p.z, p.y) < -0.37 && p.y < 0.12;
  if (jump && wasDown && !p.grounded && p.vy > 0) p.vy += mods.jump - JUMP;
  if (shoved) {
    // A shove moves the feet, it does not turn the head.
    p.yaw = x || z ? turnTo(yaw, atan2(x, -z), Math.min(1, dt * 14)) : yaw;
    p.walk = walk + dt * 13 * hypot(x, z) * pace;
  }
}

export function stepCar(p, want, mods, dt, field, traffic) {
  const spin = p.spin > 0;
  if (spin) p.spin = Math.max(0, p.spin - dt);
  const stuck = mods.lock & LOCK.move || spin;
  const trick = drive(p, dt, stuck ? 0 : clamp(want.gas ?? 0, -1, 1), stuck ? 0 : clamp(want.wheel ?? 0, -1, 1), !!want.brake && !stuck, field, traffic, !!want.cruise);
  // Slipstream, boosts and catch-up are one number: status.pace scales the top speed.
  const top = 29 * mods.pace;
  if (mods.pace > 1 && want.gas > 0 && p.speed > 27.5 && p.speed < top) p.speed = Math.min(top, p.speed + 32 * dt);
  else if (mods.pace < 1 && p.speed > top) p.speed = Math.max(top, p.speed - 30 * dt);
  return trick;
}
export const stepDragon = (p, want, mods, dt, field) => dragonStep(p, mods.lock & LOCK.move ? 0 : want.x * Math.min(1, mods.pace), mods.lock & LOCK.move ? 0 : want.z * Math.min(1, mods.pace), dt, want.up ?? 0, field);

/** Apply one shove. In a car every shove is a spin. */
export function shove(p, { x, y, z }) {
  if (p.vehicle >= 0) {
    p.spin = 1.1;
    p.speed *= 0.4;
    return;
  }
  if (onDragon(p)) {
    p.wingSpeed *= 0.5;
    return;
  }
  p.kx = clamp(p.kx + x, -32, 32);
  p.kz = clamp(p.kz + z, -32, 32);
  if (y > 0.5) {
    if (p.flying) fold(p);
    p.vy = Math.max(p.vy, y);
    p.grounded = false;
    p.glide = false;
  }
}

/** Put a body somewhere, at rest. */
export function put(p, x, y, z, yaw) {
  if (p.flying) fold(p);
  Object.assign(p, { x, y, z, yaw, vy: 0, kx: 0, kz: 0, vehicle: -1, dragon: -1, rider: false, speed: 0, steer: 0, spin: 0, bank: 0, boost: 0, cooldown: 0, glide: false, downed: false, landing: false, wingSpeed: 0 });
  p.grounded = false;
}
/**
 * Get on what the event asks for, after put(). ride: event.doc.ride, id: event.doc.mounts[seat].
 * @param {'car'|'dragon'|'wings'|null|undefined} ride
 */
export function mountUp(p, ride, id = 0) {
  if (ride === 'car') seatPlayer(p, { x: p.x, z: p.z, yaw: p.yaw }, id);
  else if (ride === 'dragon') saddle(p, { dragon: id, x: p.x, y: p.y, z: p.z, yaw: p.yaw });
  else if (ride === 'wings') takeOff(p);
}
