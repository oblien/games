// One step of driving. The player's own page runs it for the local mower, the host runs it for bots and the autopilot,
// so both agree on what a mower can do. No randomness, no lawn writes.
import { DRIVE, SAW, BOOST, COMBO, ZOOM } from '../tune.js';
import { MOWERS, ITEMS } from '../content.js';
import { F } from '../protocol.js';
import { collide, surfaceAt, WHAT } from './arenas.js';
import { CELL } from './lawn.js';

const TURBO = ITEMS.find((i) => i.id === 'turbo'), MEGA = ITEMS.find((i) => i.id === 'mega');
const wrap = (a) => a - Math.PI * 2 * Math.round(a / (Math.PI * 2));

/**
 * @typedef {object} Body  what driveStep changes
 * @property {number} x @property {number} z @property {number} yaw
 * @property {number} v      speed along yaw
 * @property {number} sx     sliding speed on ice, metres per second
 * @property {number} sz
 * @property {number} dash   seconds of dash left
 * @property {number} [arc]  length of the running hop, 0 when the wheels stay on the ground
 * @property {number} [skips] extra hops over water since take-off
 * @property {number} turn   yaw speed of the last step
 * @property {number} hit    speed lost at an obstacle in the last step, for sounds
 *
 * @typedef {object} Traits  what the mower can do right now, see traits()
 * @property {number} speed  top speed before the ground counts @property {number} turn rad/s @property {number} dash speed @property {boolean} fly
 */

/**
 * Speed and turning from type, upgrades, load and flags. Works on host mowers and on MowerView (both have these fields).
 * @param {{type:number, level:number[], cards:string[], load:number, flags:number, width:number, base?:number}} m
 *   type: index in MOWERS. load: pack filled 0..1. base: Big Garden crew speed instead of the type's own
 */
export function traits(m) {
  const type = MOWERS[m.type], level = m.level ?? [], slow = [0.35, 0.22, 0.1][level[3] ?? 0] ?? 0.1;
  let speed = (m.base ?? type.speed + 0.5 * (level[1] ?? 0)) + (m.cards?.includes('wheels') ? 0.6 : 0);
  speed *= 1 - slow * Math.min(1, m.load);
  if (m.flags & F.FRENZY) speed *= COMBO.frenzySpeed;
  if (m.flags & F.ZOOM) speed *= ZOOM.speed;
  if (m.flags & F.TURBO) speed *= TURBO.speed;
  let turn = DRIVE.turn + (DRIVE.turnWide - DRIVE.turn) * Math.min(1, Math.max(0, (m.width - 2.6) / 3));
  if (m.flags & F.MEGA) turn *= MEGA.turn;
  return { speed, turn, dash: type.boost.speed ?? BOOST.speed, fly: type.boost.kind === 'hop' };
}
/** Fastest legal speed over ground, for the host's check of reported poses. */
export const topSpeed = (t, dashing) => (dashing ? Math.max(t.dash, t.speed) : t.speed) * DRIVE.bridge * 1.04;

/**
 * @param {Body} b
 * @param {{x:number,z:number}} stick  wish, length 0..1, in world axes
 * @param {number} dt
 * @param {Traits} t
 * @param {import('./arenas.js').Arena} arena
 * @param {number} ground  DRIVE.own on the own lawn, DRIVE.cutting while grass falls, 1 otherwise
 */
export function driveStep(b, stick, dt, t, arena, ground = 1) {
  const want = Math.min(1, Math.hypot(stick.x, stick.z)), dashing = b.dash > 0, air = dashing && t.fly;
  const under = air ? WHAT.grass : surfaceAt(arena, b.x, b.z), ice = under === WHAT.ice;
  const from = b.yaw;
  if (want > 0.05) {
    const rate = dashing ? BOOST.turn : t.turn * (ice ? DRIVE.iceTurn : 1), diff = wrap(Math.atan2(stick.x, stick.z) - b.yaw);
    b.yaw = wrap(b.yaw + Math.sign(diff) * Math.min(Math.abs(diff), rate * dt));
  }
  b.turn = wrap(b.yaw - from) / Math.max(dt, 1e-4);
  let goal = t.speed * want * ground;
  if (under === WHAT.sand) goal *= DRIVE.sand;
  if (under === WHAT.bridge) goal *= DRIVE.bridge;
  if (dashing) goal = t.dash;
  // Analogue sticks below half tilt still get going: full acceleration, lower top speed.
  b.v = goal > b.v ? Math.min(goal, b.v + (dashing ? 200 : DRIVE.accel) * dt) : Math.max(goal, b.v - DRIVE.brake * dt);
  const s = Math.sin(b.yaw), c = Math.cos(b.yaw);
  if (ice) {
    const k = 1 - Math.exp(-dt * 60 * DRIVE.iceGrip * 0.12);
    b.sx += (s * b.v - b.sx) * k;
    b.sz += (c * b.v - b.sz) * k;
  } else {
    b.sx = s * b.v;
    b.sz = c * b.v;
  }
  const p = { x: b.x + b.sx * dt, z: b.z + b.sz * dt };
  const wanted = Math.hypot(b.sx, b.sz) * dt;
  if (!air) collide(arena, p, DRIVE.radius);
  else {
    p.x = Math.min(arena.w / 2 - 1, Math.max(1 - arena.w / 2, p.x));
    p.z = Math.min(arena.h / 2 - 1, Math.max(1 - arena.h / 2, p.z));
    if (tooHigh(arena, p.x, p.z)) (p.x = b.x), (p.z = b.z);
  }
  const went = Math.hypot(p.x - b.x, p.z - b.z);
  b.hit = 0;
  if (wanted > 1e-4 && went < wanted * 0.7) {
    b.hit = Math.max(0, b.v - went / dt);
    b.v = Math.max(went / dt, b.v * DRIVE.reverseKick);
  }
  b.x = p.x;
  b.z = p.z;
  b.dash = Math.max(0, b.dash - dt);
  if (air && !b.dash) {
    // Over a pond the hop goes on in small jumps until there is land below.
    if (wet(arena, b.x, b.z) && (b.skips ?? 0) < BOOST.skips) (b.dash = b.arc = BOOST.skip), (b.skips = (b.skips ?? 0) + 1);
    else b.arc = 0;
  }
  return b;
}
/** Start a dash of the mower's own kind. The same call on the host and on the page of the player. */
export function startDash(b, boost) {
  b.dash = boost.time;
  b.arc = boost.kind === 'hop' ? boost.time : 0;
  b.skips = 0;
}
/** Metres above the grass during a hop. */
export const hopHeight = (b, boost) => (b.dash > 0 && b.arc > 0 ? Math.sin(Math.PI * Math.min(1, Math.max(0, 1 - b.dash / b.arc))) * boost.height * Math.min(1, b.arc / boost.time) : 0);
export const wet = (arena, x, z) => [WHAT.water, WHAT.lava].includes(surfaceAt(arena, x, z));
const LOW = new Set([WHAT.water, WHAT.lava, WHAT.hedge, WHAT.hay, WHAT.rock, WHAT.snowman]);
/** Things nobody hops over: the edge of the lawn, the picket fence, closed gates and the hedges between garden beds. */
function tooHigh(arena, x, z) {
  const i = Math.floor((z + arena.h / 2) / CELL) * arena.W + Math.floor((x + arena.w / 2) / CELL), what = arena.what[i];
  return what === WHAT.out || (arena.block[i] === 1 && (!LOW.has(what) || (what === WHAT.hedge && arena.size[0] === 'g')));
}
/** Saw Slinger: where the thrown saw is. k: 0..1 of its flight. It leaves along `dir` and always comes back to its owner. */
export function sawFlight(p, dir, k, boost) {
  const far = SAW.ahead + boost.range * Math.sin(Math.PI * Math.min(1, Math.max(0, k)));
  return { x: p.x + Math.sin(dir) * far, z: p.z + Math.cos(dir) * far };
}
/** Default speed factor from what the saw found: slower while cutting, faster on the own lawn. */
export const groundOf = ({ fell, own, seen }) => (fell ? DRIVE.cutting : own * 2 > seen ? DRIVE.own : 1);
/** Centre of the saw. */
export const sawAt = (p) => ({ x: p.x + Math.sin(p.yaw) * SAW.ahead, z: p.z + Math.cos(p.yaw) * SAW.ahead });
export { wrap };

/** Mowers can not stand in each other. Moves only `b`: the lighter one gives way, everyone does this for the mower they drive. */
export function pushOut(b, mass, others, arena) {
  let hit = null;
  for (const o of others) {
    const dx = b.x - o.x, dz = b.z - o.z, d = Math.hypot(dx, dz), gap = DRIVE.radius * 2 - d;
    if (gap <= 0) continue;
    const k = (gap * o.mass) / (mass + o.mass), l = d || 1;
    b.x += ((d ? dx : 1) / l) * k;
    b.z += (dz / l) * k;
    hit = o;
  }
  if (hit) collide(arena, b, DRIVE.radius);
  return hit;
}
