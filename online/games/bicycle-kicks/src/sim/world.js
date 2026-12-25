// The street football world: kids, ball, strikes, keepers. Runs only on the host (and in tests), 60 steps a second, no DOM, no Math.random.
// Modes (src/sim/modes/*) sit on top: they start a match, watch the marks (goal, out, rest) and decide what counts.
//
// All times are room milliseconds (W.time = ctx.time). State names come from protocol.js. The world is JSON-safe: the flight plan is
// recomputed from the launch when it is missing, so the whole object can be handed to a new host.
import { createRng } from '../../../../shared/rng.js';
import { BALL, CHARGE, FLICK, KEEPER, KEEPING, KID, KIDS, MATCH, MODS, PASS, RING_ASSIST, STATS, STRIKE, STYLE, TIMING, fieldFor } from '../data.js';
import { KEEPER0, NOBODY, roundLaunch } from '../protocol.js';
import { at, lobTo, plan, shotTo } from './flight.js';
import { chances, judge, Q, wantsHeader, windows } from './strike.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const turn = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
export const LEAPS = new Set(['volley', 'header', 'bicycle', 'bikebike']);
/** A kid in one of these states may start something new. */
const FREE = new Set(['move', 'charge', 'joy', 'grief', 'silly', 'away']);
const DOWN = new Set(['whiff', 'tumble', 'bonk', 'trip', 'spin', 'land', 'crash', 'getup']);

/** @typedef {ReturnType<typeof createWorld>} World */
export function createWorld({ size = 'S', place = 'park', mods = {}, seed = 1 } = {}) {
  const m = { ...MODS, ...mods };
  return {
    time: 0, size, place, mods: m, field: fieldFor(size, place, m), rng: createRng(seed).state, floor: 1,
    /** @type {(WorldKid|null)[]} by seat index */ kids: [],
    /** @type {(WorldKeeper|null)[]} */ keepers: [null, null],
    ball: { launch: null, own: NOBODY, since: 0, heat: 0, tricks: [], dead: false, back: 0, last: NOBODY, side: -1, chain: [], lob: NOBODY },
    launches: 0, phase: 'kickoff', clock: MATCH.length, frozen: 0,
    /** @type {[string, object][]} events for ctx.broadcast, emptied by the net layer */ out: [],
    /** marks of the current flight that already happened */ mark: 0,
    mode: null, // state of the mode
  };
}
/**
 * @typedef {object} WorldKid
 * @property {number} i seat index @property {string} id @property {0|1} side @property {number} kid @property {boolean} human
 * @property {number} x @property {number} z @property {number} vx @property {number} vz @property {number} yaw
 * @property {string} st @property {number} at state start @property {number} until 0 = open end
 * @property {{x:number,z:number}} stick @property {number} held bits HOLD @property {number} cool room ms of the next burst
 * @property {number} charge room ms, 0 = no @property {number} lob room ms PASS went down, 0 = no
 * @property {object|null} strike the leap in progress @property {number} touches own juggle @property {boolean} wheels @property {object} mod @property {Record<string, number>} stats
 */
/** @typedef {{ side:0|1, who:string, x:number, z:number, st:string, at:number, until:number, dir:number, h:number, plan:object|null, hold:number }} WorldKeeper */

const plans = new WeakMap();
/** The flight the ball is on, or null when somebody has it. @returns {import('./flight.js').Plan|null} */
export function flight(W) {
  const l = W.ball.launch;
  if (!l) return null;
  let p = plans.get(l);
  if (!p) plans.set(l, (p = plan(l, W.field)));
  return p;
}
/** Seeded random numbers whose state lives in the world. */
export function random(W) {
  const r = createRng({ state: W.rng }), save = (v) => { W.rng = r.state; return v; };
  return { next: () => save(r()), gauss: (deviation) => save(r.gauss(0, deviation)), pick: (list) => save(r.pick(list)), chance: (p) => save(r.chance(p)) };
}
export const emit = (W, name, data) => W.out.push([name, { t: Math.round(W.time), ...data }]);
export const attack = (side) => (side === 0 ? 1 : -1);
export const kidOf = (W, i) => W.kids[i] ?? null;
export const everyone = (W) => W.kids.filter(Boolean);
export const mates = (W, k) => W.kids.filter((o) => o && o !== k && o.side === k.side);

export function addKid(W, { i, id, side, kid, human, wheels = false }) {
  const mod = { ...KIDS[kid].mod }, f = W.field, n = W.kids.filter((k) => k && k.side === side).length;
  W.kids[i] = {
    i, id, side, kid, human, x: -attack(side) * (4 + (n % 2) * 3), z: (n - 1) * 2.4 * (f.halfWid / 8), vx: 0, vz: 0, yaw: side ? Math.PI : 0, st: 'move', at: W.time, until: 0,
    stick: { x: 0, z: 0 }, held: 0, cool: 0, charge: 0, lob: 0, strike: null, touches: 0, wheels, mod, stats: Object.fromEntries(STATS.map((s) => [s, 0])),
  };
  return W.kids[i];
}
export function setKeeper(W, side, who) {
  W.keepers[side] = who ? { side, who, x: -attack(side) * (W.field.halfLen - 0.35), z: 0, st: 'ready', at: W.time, until: 0, dir: 2, h: 0, plan: null, hold: 0, calm: W.time } : null;
}
export function setState(W, k, st, seconds = 0) { k.st = st; k.at = W.time; k.until = seconds ? W.time + seconds * 1000 : 0; if (st !== 'charge') k.charge = 0; }
const floorTime = (W, k, s) => s * (k.mod.floor ?? 1) * W.floor;

/**
 * The ball starts a new flight. Rounds first, so that every machine computes the same arc. t0: a flick or pass is dated at the moment of
 * the finger, not of the arrival, so the prediction of the person who pressed is exact and the wire costs them nothing.
 */
export function launch(W, kind, by, p, v, q = 0, t0 = W.time) {
  const b = W.ball, speed = Math.hypot(...v), top = W.field.vMax;
  if (speed > top) v = v.map((n) => (n * top) / speed);
  b.launch = roundLaunch({ id: (W.launches = (W.launches + 1) & 255), t0, p, v, kind, by, q });
  b.own = NOBODY; b.dead = false; b.last = by; W.mark = 0;
  if (by < KEEPER0) { const side = W.kids[by].side; if (b.side !== side) { b.chain = []; b.heat = 0; } b.side = side; if (b.chain.at(-1) !== by) b.chain.push(by); if (b.chain.length > 4) b.chain.shift(); }
  for (const k of W.keepers) if (k) k.plan = null;
  emit(W, 'ball', { l: b.launch });
}
/** Where the ball is now: { x, y, z, vx, vy, vz }. */
export function ballNow(W, time = W.time) {
  const b = W.ball;
  if (b.own < KEEPER0) { const k = W.kids[b.own]; return { x: k.x + Math.cos(k.yaw) * KID.carry, y: W.field.r, z: k.z + Math.sin(k.yaw) * KID.carry, vx: k.vx, vy: 0, vz: k.vz }; }
  if (b.own < NOBODY) { const k = W.keepers[b.own - KEEPER0]; return { x: k.x + attack(k.side) * 0.35, y: 1.0, z: k.z, vx: 0, vy: 0, vz: 0 }; }
  const p = flight(W);
  return p ? at(p, (time - p.launch.t0) / 1000) : { x: 0, y: W.field.r, z: 0, vx: 0, vy: 0, vz: 0 };
}
export function take(W, i) { const b = W.ball; if (i < KEEPER0) { const s = W.kids[i].side; if (b.side !== s) { b.chain = []; b.heat = 0; } b.side = s; if (b.chain.at(-1) !== i) b.chain.push(i); W.kids[i].touches = 0; } b.launch = null; b.own = i; b.since = W.time; b.last = i; b.dead = false; emit(W, 'own', { i }); }

// ---- presses -------------------------------------------------------------------------------------------------------------------
/** Everything a person or a bot can press. data.t: room time of the finger, data.x, data.z: stick at that moment. */
export function press(W, k, name, data = {}) {
  if (W.frozen || !k) return;
  const time = clamp(Number(data.t) || W.time, W.time - 250, W.time + 20), has = W.ball.own === k.i;
  const stick = Number.isFinite(data.x) ? { x: clamp(data.x, -1, 1), z: clamp(Number(data.z) || 0, -1, 1) } : k.stick;
  if (name === 'kickUp') { if (k.st === 'charge') drive(W, k, clamp(Number(data.c) || 0, 0, 2), stick); return; }
  if (name === 'passUp') { if (k.lob) { const c = clamp(Number(data.c) || 0, 0, 2); k.lob = 0; if (has) passBall(W, k, c, stick, time); } return; }
  if (!FREE.has(k.st)) return;
  if (name === 'kick') {
    if (has) { setState(W, k, 'charge'); k.charge = time; return; }
    if (!leap(W, k, time, stick)) slide(W, k, stick);
  } else if (name === 'pass') {
    if (has) k.lob = time;
    else if (W.ball.launch && reachable(W, k, 1.2, 1.6)) firstTimePass(W, k, stick, time);
    else emit(W, 'bubble', { i: k.i, b: 0 });
  } else if (name === 'flick') {
    if (has) flick(W, k, time);
    else if (reachable(W, k, 1.0, 2.2)) juggle(W, k, time);
    else setState(W, k, 'jump', KID.jump.air * W.mods.air);
  } else if (name === 'burst' && W.time >= k.cool && !(has && k.lob)) {
    const l = Math.hypot(stick.x, stick.z);
    if (l > 0.2) k.yaw = Math.atan2(stick.z, stick.x);
    setState(W, k, 'burst', KID.burst.time);
    k.cool = W.time + (k.mod.burstCooldown ?? KID.burst.cooldown) * 1000;
  }
}
function reachable(W, k, r, height) { const b = ballNow(W); return !W.ball.dead && W.ball.own === NOBODY && b.y < height && Math.hypot(b.x - k.x, b.z - k.z) < r; }
/** Strike windows of this kid right now. */
export const windowsOf = (W, k) => windows({ perfect: k.mod.perfect, wheels: k.wheels, touches: k.touches, lob: W.ball.lob !== NOBODY && W.kids[W.ball.lob]?.side === k.side && W.ball.lob !== k.i ? W.kids[W.ball.lob].mod.lob ?? TIMING.lob : 1 });
function leap(W, k, time, stick) {
  const p = flight(W);
  if (!p || W.ball.dead) return false;
  const j = judge(chances(p, time, { header: wantsHeader(stick, attack(k.side)), riding: k.st === 'ride', jump: W.mods.jump }), time, windowsOf(W, k), k);
  if (!j) return false;
  if (j.q === 'early') return true; // the client already said WAIT
  setState(W, k, j.kind);
  k.at = time;
  k.strike = { kind: j.kind, q: Q[j.q] ?? 0, launch: p.launch.id, contact: j.contact, x: j.x, z: j.z, sx: stick.x, sz: stick.z, fx: k.x, fz: k.z };
  emit(W, 'strike', { i: k.i, k: j.kind, q: k.strike.q, t: Math.round(j.contact), x: +j.x.toFixed(2), z: +j.z.toFixed(2) });
  return true;
}
function slide(W, k, stick) { if (Math.hypot(stick.x, stick.z) > 0.2) k.yaw = Math.atan2(stick.z, stick.x); setState(W, k, 'slide', KID.slide.time); k.strike = null; }
/** The spot in the enemy goal a kid aims at: stick sideways = that corner, else where the kid looks, snapped into the goal. */
export function aimAt(W, k, stick, height = 0.55) {
  const f = W.field, gx = attack(k.side) * f.halfLen, inside = f.goalHalf - 0.45, side = Math.abs(stick.z) > 0.35 ? Math.sign(stick.z) : 0;
  let z = side * inside;
  if (!side) { const b = ballNow(W), dir = Math.cos(k.yaw) * attack(k.side) > 0.4 ? b.z + Math.tan(k.yaw) * (gx - b.x) : 0; z = clamp(dir, -inside, inside); }
  return [gx, height, z];
}
function drive(W, k, c, stick) {
  const b = ballNow(W), gold = c >= CHARGE.gold[0] && c <= CHARGE.gold[1], over = c > CHARGE.full, r = random(W);
  const speed = gold ? STRIKE.drive.gold : over ? CHARGE.overV : STRIKE.drive.v[0] + (STRIKE.drive.v[1] - STRIKE.drive.v[0]) * clamp(c / CHARGE.full, 0, 1);
  const to = aimAt(W, k, stick, gold ? 0.6 : 0.4 + 0.5 * c);
  k.yaw = Math.atan2(to[2] - k.z, to[0] - k.x);
  if (over) { to[1] += 2.2; to[2] += r.gauss(2); }
  setState(W, k, 'drive', 0.3);
  k.strike = { kind: 'drive', q: gold ? 3 : 2, contact: W.time + STRIKE.drive.wind * 1000, to, speed: speed * (1 + W.ball.heat * 0.06), y: b.y };
}
function passBall(W, k, c, stick, time) {
  const b = ballNow(W), aim = Math.hypot(stick.x, stick.z) > 0.2 ? Math.atan2(stick.z, stick.x) : k.yaw, from = [b.x, b.y, b.z];
  let best = null, score = -9;
  for (const m of mates(W, k)) { const dx = m.x - k.x, dz = m.z - k.z, d = Math.hypot(dx, dz), off = Math.abs(turn(aim, Math.atan2(dz, dx))); if (off > (PASS.coneDeg * Math.PI) / 180 || d < 1.5) continue; const s = 2 - off * 1.6 - Math.abs(d - 8) * 0.04; if (s > score) { score = s; best = m; } }
  k.yaw = aim;
  if (c < PASS.holdFrom) {
    const lead = PASS.lead, to = best ? [best.x + best.vx * lead, W.field.r, best.z + best.vz * lead] : [b.x + Math.cos(aim) * 8, W.field.r, b.z + Math.sin(aim) * 8], d = Math.hypot(to[0] - b.x, to[2] - b.z) || 1, v = Math.min(18, Math.max(PASS.v, Math.sqrt(16 + 2 * W.field.roll * d)));
    setState(W, k, 'pass', 0.25);
    launch(W, 'pass', k.i, from, [((to[0] - b.x) / d) * v, 0, ((to[2] - b.z) / d) * v], 0, time);
    return;
  }
  const want = PASS.lobMin + (PASS.lobMax - PASS.lobMin) * clamp((c - PASS.holdFrom) / (PASS.holdTo - PASS.holdFrom), 0, 1);
  const to = best ? [best.x + best.vx * 0.9, 1.75, best.z + best.vz * 0.9] : [b.x + Math.cos(aim) * want, 1.75, b.z + Math.sin(aim) * want], d = Math.hypot(to[0] - b.x, to[2] - b.z);
  to[0] = clamp(to[0], -W.field.halfLen + 0.5, W.field.halfLen - 0.5); to[2] = clamp(to[2], -W.field.halfWid + 0.5, W.field.halfWid - 0.5);
  setState(W, k, 'lob', 0.3);
  launch(W, 'lob', k.i, from, lobTo(from, to, PASS.apex0 + PASS.apexPerM * d, W.field.g).v, 0, time);
  W.ball.lob = k.i;
}
function firstTimePass(W, k, stick, time) {
  const { x, y, z } = ballNow(W);
  W.ball.own = k.i;
  passBall(W, k, 0, stick, time);
  if (y < 0.5) return;
  const { v } = W.ball.launch;
  W.out.pop(); // the ball was in the air: the same pass from its height
  launch(W, 'pass', k.i, [x, y, z], [v[0], 1.5, v[2]], 0, time);
}
function flick(W, k, time) {
  const b = ballNow(W), v = Math.hypot(k.vx, k.vz), running = v > 2.5;
  setState(W, k, running ? 'rainbow' : 'flick', 0.22);
  launch(W, running ? 'rainbow' : 'flick', k.i, [running ? b.x : k.x + Math.cos(k.yaw) * 0.3, FLICK.from, running ? b.z : k.z + Math.sin(k.yaw) * 0.3], running ? [k.vx + (k.vx / v) * FLICK.carry, FLICK.moving, k.vz + (k.vz / v) * FLICK.carry] : [0, FLICK.still, 0], 0, time);
  W.ball.lob = NOBODY;
  k.touches = 0;
}
function juggle(W, k, time) {
  const b = ballNow(W, time);
  k.touches++;
  k.stats.style += STYLE.juggle;
  setState(W, k, 'juggle', 0.2);
  launch(W, 'juggle', k.i, [b.x, b.y, b.z], [(k.x - b.x) * 0.8, FLICK.juggle - b.y, (k.z - b.z) * 0.8], 0, time);
}

// ---- one step ------------------------------------------------------------------------------------------------------------------
/** Moves the world by dt seconds. @returns {import('./flight.js').Mark[]} marks of the flight that were reached: the mode reacts to goal, out and rest */
export function stepWorld(W, dt) {
  W.time += dt * 1000;
  if (W.frozen) return [];
  for (const k of W.kids) if (k) stepKid(W, k, dt);
  separate(W);
  contacts(W);
  for (const k of W.keepers) if (k) stepKeeper(W, k, dt);
  return stepBall(W);
}
/**
 * Prediction on a player's own machine: a private world that holds nobody but that player's kid, fed with the launches the host reports.
 * Runs the very same code as the host. The strike itself is never predicted, only the leap: W.out then has no `ball` from it.
 */
export function stepAlone(W, k, dt) {
  W.time += dt * 1000;
  stepKid(W, k, dt);
  const s = k.strike;
  if (!s || W.time < s.contact) return;
  k.strike = null;
  if (s.kind === 'drive') return;
  k.lying = s.kind === 'bicycle' || s.kind === 'bikebike';
  if (s.q) setState(W, k, 'land', floorTime(W, k, STRIKE[s.kind].floor)); else setState(W, k, 'whiff', floorTime(W, k, STRIKE[s.kind].whiff));
}
function stepKid(W, k, dt) {
  const age = (W.time - k.at) / 1000, f = W.field, has = W.ball.own === k.i;
  let tx = 0, tz = 0, grip = 1 / KID.accelTime;
  if (k.until && W.time >= k.until) {
    if (k.st === 'whiff' || k.st === 'tumble' || k.st === 'bonk' || (k.st === 'land' && k.lying)) setState(W, k, 'getup', 0.25);
    else setState(W, k, 'move');
  }
  if (FREE.has(k.st)) {
    const top = has ? KID.dribble : k.mod.run ?? KID.run, s = k.st === 'charge' ? 0.35 : 1;
    tx = k.stick.x * top * s; tz = k.stick.z * top * s;
    grip = 2.6 / KID.accelTime;
    settle(W, k, (x, z) => { tx = x; tz = z; });
  } else if (k.st === 'burst') { tx = Math.cos(k.yaw) * KID.burst.speed; tz = Math.sin(k.yaw) * KID.burst.speed; grip = 60; steal(W, k, 'burst'); }
  else if (k.st === 'slide') { const v = KID.slide.v0 + (KID.slide.v1 - KID.slide.v0) * Math.min(1, age / KID.slide.time); tx = Math.cos(k.yaw) * v; tz = Math.sin(k.yaw) * v; grip = 60; steal(W, k, 'slide'); }
  else if (LEAPS.has(k.st) && k.strike) { // fly to the ball, then keep a little of the speed
    const s = k.strike, left = (s.contact - W.time) / 1000;
    if (left > dt) { const back = k.st === 'bicycle' ? 0.25 : 0.45, a = attack(k.side); tx = (s.x - a * back - k.x) / left; tz = (s.z - k.z) / left; const v = Math.hypot(tx, tz); if (v > 7) { tx *= 7 / v; tz *= 7 / v; } grip = 60; k.yaw += turn(k.yaw, k.st === 'bicycle' ? (a > 0 ? Math.PI : 0) : a > 0 ? 0 : Math.PI) * Math.min(1, dt * 16); }
    else { tx = k.vx * 0.9; tz = k.vz * 0.9; }
  } else grip = 5;
  const q = 1 - Math.exp(-grip * dt);
  k.vx += (tx - k.vx) * q; k.vz += (tz - k.vz) * q;
  k.x = clamp(k.x + k.vx * dt, -f.fenceX + 0.25, f.fenceX - 0.25); k.z = clamp(k.z + k.vz * dt, -f.fenceZ + 0.25, f.fenceZ - 0.25);
  if (FREE.has(k.st) && Math.hypot(k.vx, k.vz) > 0.6) k.yaw += turn(k.yaw, Math.atan2(k.vz, k.vx)) * Math.min(1, dt * 14);
  if (DOWN.has(k.st)) k.stats.floor += dt;
  if (LEAPS.has(k.st) || k.st === 'jump') k.stats.air += dt;
}
/** Ring assist: close to the ring and shortly before the contact the feet go there by themselves, the stick only aims. */
function settle(W, k, set) {
  const p = flight(W);
  if (!p || W.ball.dead || (W.ball.last === k.i && W.time - p.launch.t0 < 200)) return;
  const c = chances(p, W.time, { jump: W.mods.jump })[0];
  if (!c) return;
  const dx = c.x - k.x, dz = c.z - k.z, d = Math.hypot(dx, dz), left = (c.contact - W.time) / 1000, away = k.stick.x * dx + k.stick.z * dz < -0.5 * d;
  if (d > RING_ASSIST.r || left > RING_ASSIST.t || left < 0) { k.away = 0; return; }
  k.away = away ? (k.away ?? 0) + 1 / 60 : 0;
  if (k.away > RING_ASSIST.leave) return;
  const v = Math.min(RING_ASSIST.speed, d * 7);
  set(d > 0.05 ? (dx / d) * v : 0, d > 0.05 ? (dz / d) * v : 0);
}
function separate(W) {
  const list = everyone(W);
  for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
    const p = list[a], q = list[b], dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 0.01, over = KID.radius * 2 - d;
    if (over <= 0 || LEAPS.has(p.st) || LEAPS.has(q.st)) continue;
    const share = p.mod.shove === q.mod.shove ? 0.5 : p.mod.shove ? 0.15 : 0.85;
    p.x -= (dx / d) * over * share; p.z -= (dz / d) * over * share; q.x += (dx / d) * over * (1 - share); q.z += (dz / d) * over * (1 - share);
  }
}
function steal(W, k, how) {
  if (W.ball.own >= KEEPER0) return;
  const c = W.kids[W.ball.own];
  if (!c || c.side === k.side) return;
  const b = ballNow(W), r = how === 'slide' ? KID.slide.reach : KID.burst.stealR;
  if (Math.hypot(b.x - k.x, b.z - k.z) > r) return;
  if (c.mod.shield && Math.abs(turn(c.yaw, Math.atan2(k.z - c.z, k.x - c.x))) > Math.PI - (c.mod.shield * Math.PI) / 360) return;
  k.stats.steals++; k.stats.style += STYLE.steal;
  emit(W, 'steal', { i: k.i, from: c.i, slide: how === 'slide', hit: true });
  setState(W, c, how === 'slide' ? 'tumble' : 'trip', floorTime(W, c, how === 'slide' ? KID.down.tumble : KID.down.trip));
  emit(W, 'down', { i: c.i, why: c.st });
  if (how === 'slide') launch(W, 'slide', k.i, [b.x, 0.3, b.z], [Math.cos(k.yaw) * 2.5, Math.sqrt(2 * W.field.g * 1.4), Math.sin(k.yaw) * 2.5]);
  else take(W, k.i);
}
/** Strikes and jump headers whose contact moment has come. The earliest valid contact wins because time only moves forward. */
function contacts(W) {
  for (const k of W.kids) {
    if (!k) continue;
    const s = k.strike;
    if (s && W.time >= s.contact) {
      k.strike = null;
      if (s.kind === 'drive') { if (W.ball.own === k.i) { const b = ballNow(W), from = [b.x, 0.25, b.z]; launch(W, 'drive', k.i, from, shotTo(from, s.to, s.speed, W.field.g), s.q); } continue; }
      const def = STRIKE[s.kind], there = W.ball.launch?.id === s.launch && s.q > 0;
      if (!there) { setState(W, k, 'whiff', floorTime(W, k, def.whiff)); k.stats.whiffs++; emit(W, 'whiff', { i: k.i }); continue; }
      const b = at(flight(W), (s.contact - W.ball.launch.t0) / 1000), from = [b.x, b.y, b.z], r = random(W);
      let to = aimAt(W, k, { x: s.sx, z: s.sz }, s.kind === 'header' ? 0.7 : 0.9), speed = def.v[s.q === 3 ? 1 : 0] * (1 + W.ball.heat * 0.06), kind = s.kind;
      if (s.q === Q.scuff) { const a = Math.atan2(to[2] - b.z, to[0] - b.x) + r.gauss(TIMING.scuffAngle / 100); speed = TIMING.scuffSpeed; to = [b.x + Math.cos(a) * 8, 0.3, b.z + Math.sin(a) * 8]; kind = 'scuff'; }
      const v = shotTo(from, to, speed, W.field.g);
      k.lying = s.kind === 'bicycle' || s.kind === 'bikebike';
      setState(W, k, 'land', floorTime(W, k, def.floor));
      if (s.kind === 'bicycle') { k.stats.style += STYLE.connect; k.stats.bicycles++; }
      if (W.mode?.onStrike?.(W, k, s, from, v)) continue; // the mode froze the street
      launch(W, kind, k.i, from, v, s.q);
    } else if (k.st === 'jump' && W.ball.launch && !W.ball.dead && W.ball.last !== k.i) {
      const age = (W.time - k.at) / 1000, b = ballNow(W), top = (k.mod.reach ?? KID.jump.reach) + W.mods.reach + W.mods.jump;
      if (age < KID.jump.rise * 0.7 || age > KID.jump.air || b.y > top || b.y < 1.1 || Math.hypot(b.x - k.x, b.z - k.z) > 0.95) continue;
      const a = attack(k.side), z = k.stick.z * 5 + b.vz * 0.2;
      k.stats.style += STYLE.juggle;
      launch(W, 'jump', k.i, [b.x, b.y, b.z], [a * 8.5, 3.2, z]);
    }
  }
}
function stepBall(W) {
  const b = W.ball;
  if (b.own < NOBODY) { if (b.own < KEEPER0 && DOWN.has(W.kids[b.own]?.st)) { const p = ballNow(W); launch(W, 'block', b.own, [p.x, 0.3, p.z], [p.vx * 0.5, 2.5, p.vz * 0.5]); } return []; }
  const p = flight(W);
  if (!p) return [];
  const t = (W.time - p.launch.t0) / 1000, reached = [];
  while (W.mark < p.marks.length && p.marks[W.mark].t <= t) reached.push(p.marks[W.mark++]);
  if (b.dead || reached.some((m) => m.kind === 'goal' || m.kind === 'out')) return reached;
  const s = at(p, t), speed = Math.hypot(s.vx, s.vy, s.vz);
  let near = null, dist = 9;
  for (const k of W.kids) {
    if (!k || (k.i === p.launch.by && t < 0.3) || DOWN.has(k.st) || LEAPS.has(k.st) || k.st === 'jump') continue;
    const d = Math.hypot(s.x - k.x, s.z - k.z);
    if (s.y < 1.7 && d < KID.radius + W.field.r && speed > (W.mods.bonk ?? BALL.bodyPopAbove)) { // shots bounce off people
      const face = s.y > 1.15;
      if (face) { setState(W, k, 'bonk', floorTime(W, k, KID.down.bonk)); k.stats.bonks++; } else { k.stats.blocks++; k.stats.style += STYLE.block; }
      emit(W, face ? 'bonk' : 'block', { i: k.i, by: p.launch.by });
      launch(W, face ? 'bonk' : 'block', k.i, [s.x, s.y, s.z], [-s.vx * 0.16, Math.sqrt(2 * W.field.g * 2.4), -s.vz * 0.16 + (s.z >= k.z ? 1.5 : -1.5)]);
      return reached;
    }
    const mine = W.kids[p.launch.by]?.side === k.side && p.launch.kind === 'pass', fast = Math.hypot(s.vx - k.vx, s.vz - k.vz);
    if (s.y < KID.controlHeight && s.vy <= 0.5 && d < (k.mod.controlR ?? KID.controlR) && fast < (mine ? 20 : KID.controlMaxSpeed) && d < dist) { near = k; dist = d; }
  }
  if (near) take(W, near.i);
  return reached;
}
// ---- keepers -------------------------------------------------------------------------------------------------------------------
function stepKeeper(W, k, dt) {
  const f = W.field, d = KEEPER[k.who], own = KEEPER0 + k.side, dir = attack(k.side), set = (st, s = 0) => { if (k.st !== st) { k.st = st; k.at = W.time; } k.until = s ? W.time + s * 1000 : 0; };
  if (k.until && W.time < k.until && k.st !== 'hold') { if (k.st === 'dive') k.z = clamp(k.z + (k.dir === 1 ? 1 : k.dir === 0 ? -1 : 0) * (d.reach / d.dive) * dt * (W.time - k.at < d.dive * 1000 ? 1 : 0), -f.goalHalf - 0.3, f.goalHalf + 0.3); tryStop(W, k); return; }
  if (W.ball.own === own) {
    if (W.time < k.hold) return;
    const free = W.kids.filter((o) => o && o.side === k.side).sort((a, b) => b.x * dir - a.x * dir)[0], from = [k.x + dir * 0.5, 1.4, k.z], to = free ? [free.x, 1.2, free.z] : [0, 1.2, 0];
    set('throw', 0.4);
    launch(W, 'throw', own, from, lobTo(from, to, 3.2, f.g).v);
    return;
  }
  const b = ballNow(W), z = clamp(b.z * clamp(f.goalHalf / Math.max(2.5, Math.abs(b.x - k.x)), 0, 0.8), -f.goalHalf + 0.5, f.goalHalf - 0.5), go = clamp(z - k.z, -KEEPING.shuffle * dt, KEEPING.shuffle * dt);
  k.z += go;
  set(Math.abs(go) > 0.004 ? 'shuffle' : 'ready');
  const p = flight(W);
  if (!p || W.ball.dead) return;
  if (!k.plan || k.plan.id !== p.launch.id) { const m = p.marks.find((n) => n.kind === 'goal' && n.side === -dir); k.plan = { id: p.launch.id, at: m ? p.launch.t0 + m.t * 1000 : 0, z: m?.z ?? 0, y: m?.y ?? 0, seen: Math.max(p.launch.t0, W.time) + (d.react + (p.launch.kind === 'volley' ? KEEPING.volleyReact : 0)) * 1000 }; }
  if (k.plan.at && W.time >= k.plan.seen && W.time < k.plan.at) {
    const off = k.plan.z - k.z;
    if (Math.abs(off) > d.stand) { k.dir = off > 0 ? 1 : 0; k.h = Math.round((clamp(k.plan.y, 0, f.goalH) / f.goalH) * 3); set('dive', d.dive + d.down); } else tryStop(W, k);
  }
  tryStop(W, k);
}
/** The ball reaches the keeper's plane: does he touch it? */
function tryStop(W, k) {
  const p = flight(W), f = W.field, d = KEEPER[k.who], dir = attack(k.side);
  if (!p || W.ball.dead || p.launch.by === KEEPER0 + k.side) return;
  const t = (W.time - p.launch.t0) / 1000, s = at(p, t);
  if (Math.abs(s.x - k.x) > 0.45 || s.y > f.goalH + 0.1 || s.vx * dir > 0 || (k.st === 'dive' && W.time - k.at > (d.dive + 0.15) * 1000)) return;
  const off = Math.abs(s.z - k.z), hands = d.stand + (k.st === 'dive' ? 0.35 : 0);
  if (off > hands) return;
  const speed = Math.hypot(s.vx, s.vy, s.vz), stretch = k.st === 'dive' && off > hands * 0.6;
  if (speed < KEEPING.holdBelow && !stretch) { take(W, KEEPER0 + k.side); k.hold = W.time + KEEPING.holds * 1000; k.st = 'hold'; k.at = W.time; k.until = 0; emit(W, 'save', { side: k.side, how: 'catch', by: p.launch.by }); return; }
  const r = random(W), out = KEEPING.slapTo[0] + r.next() * (KEEPING.slapTo[1] - KEEPING.slapTo[0]), from = [k.x + dir * 0.3, Math.max(0.6, s.y), s.z], to = [k.x + dir * out, W.field.r, s.z + (s.z >= 0 ? 1 : -1) * r.next() * 2];
  emit(W, 'save', { side: k.side, how: 'slap', by: p.launch.by });
  launch(W, 'save', KEEPER0 + k.side, from, lobTo(from, to, KEEPING.slapApex, f.g).v);
}
/** Neutral high drop, throw-ins of the neighbour, kick-offs. */
export function drop(W, x, z, height = 7) { W.ball.dead = false; W.ball.side = -1; W.ball.chain = []; launch(W, 'drop', NOBODY, [x, height, z], [0, 0, 0]); }
export function neighbour(W, m) {
  const f = W.field, x = clamp(m.x, -f.halfLen + 2, f.halfLen - 2), z = clamp(m.z, -f.halfWid + 1.5, f.halfWid - 1.5), from = [x, 5, -f.halfWid - 6];
  W.ball.side = -1; W.ball.chain = [];
  const l = lobTo(from, [x, W.field.r, z], 7, f.g);
  launch(W, 'neighbour', NOBODY, from, l.v);
  emit(W, 'heads', { x: +x.toFixed(2), z: +z.toFixed(2), t: Math.round(W.time + l.time * 1000) });
}
