// The storm as a vehicle. Wild: it wanders over the fields by itself. Steered: the driver in last place owns it.
// State is small and plain, so it travels in every snapshot and everybody can extrapolate it: it turns slowly, so 0.25 s ahead is off by less than a metre.
import { createRng } from '../../../../shared/rng.js';
import { EDGE, LIFT } from './const.js';
import { createFieldProbe, fieldAt } from './fields.js';

export const STORM = Object.freeze({
  start: Object.freeze({ x: 0, z: -40 }), // original
  // wild, original values per 0.1 s turned into rates
  wildTurnRate: 0.5, wildSpeedRate: 0.2, wildSpeed: [15.5, 21], wildTurn: [0.11, 0.31],
  // steered
  slow: 14, cruise: 19, fast: 24, turn: 0.55, turnRate: 3, speedRate: 1.1,
  surgeWind: 0.7, surgeFor: 1.0, surgeSpeed: 32, surgeEvery: 7, surgeTurn: 0.35,
  gulpWind: 0.8, gulpFor: 1.0, gulpLift: 28, gulpEvery: 10,
  home: 560, // original: beyond this radius it turns back
});

/** @typedef {{x:number,z:number,heading:number,speed:number,turn:number,surgeAt:number,gulpAt:number,seat:number,grow:number}} Storm heading: angle of travel, cos is x and sin is z */
export const createStorm = () => ({ ...STORM.start, heading: -Math.PI / 2, speed: 6, turn: 0, surgeAt: -99, gulpAt: -99, seat: -1, grow: 1 });

const TURN = Math.PI * 2;
const wrap = (a) => a - TURN * Math.round(a / TURN);
const approach = (from, to, rate, dt) => to + (from - to) * Math.exp(-rate * dt);

/** Turns the storm back to the middle near the edge of the world. Returns the wanted turn rate or undefined. */
function homeward(s) {
  const r = Math.hypot(s.x, s.z);
  if (r < STORM.home * 0.55) return undefined;
  const side = Math.cos(s.heading) * -s.z - Math.sin(s.heading) * -s.x > 0 ? 1 : -1;
  const towards = (Math.cos(s.heading) * -s.x + Math.sin(s.heading) * -s.z) / r;
  return side * 0.38 * (towards > 0.8 ? 0.1 : 1);
}
function move(s, dt) {
  s.heading = wrap(s.heading + s.turn * dt);
  s.x += Math.cos(s.heading) * s.speed * dt;
  s.z += Math.sin(s.heading) * s.speed * dt;
}

/** Wandering of the captured game, step by step, so it can take over anywhere. */
export const createWild = (seed) => ({ rng: createRng(seed).state, turn: 0, speed: 17, next: 7 });
export function stepWild(s, wild, seconds, dt) {
  if (seconds >= wild.next) {
    const rng = createRng({ state: wild.rng });
    const bend = rng.range(...STORM.wildTurn);
    wild.turn = rng() < 0.5 ? -bend : bend;
    if (rng() < 0.25) wild.turn *= 0.15;
    wild.speed = rng.range(...STORM.wildSpeed);
    wild.next = seconds + 5 + rng() * 5;
    wild.rng = rng.state;
  }
  s.turn = approach(s.turn, homeward(s) ?? wild.turn, STORM.wildTurnRate, dt);
  s.speed = approach(s.speed, wild.speed, STORM.wildSpeedRate, dt);
  move(s, dt);
}

export const isSurging = (s, now) => now - s.surgeAt >= STORM.surgeWind && now - s.surgeAt < STORM.surgeWind + STORM.surgeFor;
export const isGulping = (s, now) => now - s.gulpAt >= STORM.gulpWind && now - s.gulpAt < STORM.gulpWind + STORM.gulpFor;
/** Distance below which a car is lifted right now. */
export const liftOf = (s, now) => (isGulping(s, now) ? STORM.gulpLift : LIFT) * (s.grow ?? 1);

/** @param {{steer:number,throttle:number,surge:boolean,gulp:boolean}} input steer 1 is right as seen from above and behind */
export function stepSteered(s, input, now, dt) {
  if (input.surge && now - s.surgeAt >= STORM.surgeEvery) s.surgeAt = now;
  if (input.gulp && now - s.gulpAt >= STORM.gulpEvery) s.gulpAt = now;
  const surging = isSurging(s, now);
  const wanted = homeward(s);
  const steer = Math.max(-1, Math.min(1, input.steer));
  // The edge only helps: whoever already turns back harder keeps doing it.
  let turn = steer * STORM.turn * (surging ? STORM.surgeTurn : 1);
  if (wanted !== undefined && Math.hypot(s.x, s.z) > EDGE * 0.72 && turn * Math.sign(wanted) < Math.abs(wanted)) turn = wanted;
  const speed = surging ? STORM.surgeSpeed : input.throttle >= 0 ? STORM.cruise + (STORM.fast - STORM.cruise) * Math.min(1, input.throttle) : STORM.cruise + (STORM.cruise - STORM.slow) * Math.max(-1, input.throttle);
  s.turn = approach(s.turn, turn, STORM.turnRate, dt);
  s.speed = approach(s.speed, speed, surging ? 9 : STORM.speedRate, dt);
  move(s, dt);
}

/** Where the storm will be `seconds` from now when nobody changes anything. Writes x and z. */
export function stormAhead(s, seconds, out) {
  const turn = Math.abs(s.turn) < 1e-4 ? 1e-4 : s.turn;
  const r = s.speed / turn, a = s.heading;
  out.x = s.x + r * (Math.sin(a + turn * seconds) - Math.sin(a));
  out.z = s.z - r * (Math.cos(a + turn * seconds) - Math.cos(a));
  return out;
}
const LEAN_AHEAD = 1.5; // original
/** What cars and the picture want to know: place, speed, lean of the funnel. */
export const createSample = () => ({ x: 0, z: 0, vx: 0, vz: 0, leanX: 0, leanZ: 0 });
export function sampleStorm(s, out) {
  out.x = s.x;
  out.z = s.z;
  out.vx = Math.cos(s.heading) * s.speed;
  out.vz = Math.sin(s.heading) * s.speed;
  const { x, z } = stormAhead(s, LEAN_AHEAD, ahead);
  out.leanX = (x - s.x) * 0.9;
  out.leanZ = (z - s.z) * 0.9;
  return out;
}
const ahead = { x: 0, z: 0 };

/** A seed whose wild storm crosses a farm between 13 and 32 s: barns breaking apart is half of the show. Original idea. */
export function findSeed(seed) {
  const probe = createFieldProbe();
  for (let k = 0; k < 60; k++) {
    const s = createStorm(), wild = createWild(seed + k * 7919);
    for (let t = 0; t < 32; t += 0.1) {
      stepWild(s, wild, t, 0.1);
      if (t > 13 && fieldAt(s.x, s.z, probe).yard > 14) return seed + k * 7919;
    }
  }
  return seed;
}
