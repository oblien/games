// Moving bodies: running, jumping, dashes, being thrown around. moveBody is also the client's predictor, so it must stay pure. Owner: core.
import { ARENAS } from '../data/arenas.js';
import { BOOSTS } from '../data/boosts.js';
import { heroOf } from '../data/heroes.js';
import { FLUX, MOVE, STATUS_RULES } from '../data/tuning.js';
import { ACT, STATUS, ZONE, isKeeper } from '../protocol.js';
import { ballOf, clamp, emit, setAct } from './state.js';

const BASE = { run: 1, sprint: 1, turn: 1, accel: 1, hop: 1, hopCooldown: 1, leapCost: 1, aftertouch: 1, trap: 1, shotSpeed: 1, slide: 1, poke: 1, recover: 1, size: 1, weight: 1, shotLoad: 1, perfect: 1, skillCooldown: 1, knock: 1, volley: 1 };
const cache = new Map();
/** Hero x boosts. Known to every client through the roster, so it never travels in snapshots. */
export function staticMods(heroId, boosts = []) {
  const key = heroId + '|' + boosts.join();
  let m = cache.get(key);
  if (m) return m;
  const h = heroOf(heroId);
  m = { ...BASE, run: h.run, sprint: h.sprint, turn: h.turn, shotSpeed: h.shot, weight: h.weight, size: h.size, hop: h.hop };
  for (const id of boosts) for (const [k, v] of Object.entries(BOOSTS[id]?.mods ?? {})) m[k] *= v;
  if (cache.size > 400) cache.clear();
  cache.set(key, m);
  return m;
}
/** Everything temporary: buffs, zones, the chaos card. Travels in the snapshot as spd, grip and hop. */
export function dynamicMods(w, b, out = b.dyn) {
  let spd = 1, grip = w.env.ice ? 0.15 : 1, hop = 1;
  if (w.env.ice) spd *= 1.3;
  if (b.buffs.length) b.buffs = b.buffs.filter((x) => x.until > w.time);
  for (const x of b.buffs) { spd *= x.mods.spd ?? 1; grip *= x.mods.grip ?? 1; hop *= x.mods.hop ?? 1; }
  if (b.y < 0.05) for (const z of w.zones) if ((z.type === ZONE.iceLane || z.type === ZONE.iceFloor) && inZone(z, b.x, b.z)) { grip = Math.min(grip, 0.15); spd *= 1.3; break; }
  out.spd = spd; out.grip = grip; out.hop = hop;
  return out;
}
/** Lanes and walls are boxes (r = half width along their side, d = half length along yaw), everything else is a circle. */
export function inZone(z, x, zz, pad = 0) {
  const dx = x - z.x, dz = zz - z.z;
  if (z.type === ZONE.iceLane || z.type === ZONE.rampart) {
    const s = Math.sin(z.yaw), c = Math.cos(z.yaw);
    return Math.abs(dx * s + dz * c) <= z.d + pad && Math.abs(dx * c - dz * s) <= z.r + pad;
  }
  return dx * dx + dz * dz <= (z.r + pad) ** 2;
}

/**
 * One step of one body. `k` holds x y z vx vy vz yaw and optionally dash, status. Mutates k. Same code on host and client.
 * @param {{x:number,y:number,z:number,vx:number,vy:number,vz:number,yaw:number,dash?:any,status?:number}} k
 * @param {import('../protocol.js').Intent} intent
 * @param {{arena:string,gravity:number,wind?:[number,number]}} env
 * @param {{run:number,sprint:number,turn:number,spd:number,grip:number,ball:boolean,stand?:boolean,keeper?:boolean,size:number}} p
 */
export function moveBody(k, intent, dt, env, p, time = 0) {
  const status = k.status ?? STATUS.none;
  const grounded = k.y <= 0.001 && k.vy <= 0;
  if (k.dash && time >= k.dash.until) {
    const after = k.dash.kind === 'slide' ? 0.15 : k.dash.kind === 'dive' ? 0.1 : Math.min(1, (MOVE.run * p.run) / k.dash.speed);
    k.vx *= after; k.vz *= after;
    k.dash = null;
  }
  if (k.dash) {
    k.vx = k.dash.x * k.dash.speed; k.vz = k.dash.z * k.dash.speed;
  } else if (status === STATUS.none || status === STATUS.pancake || status === STATUS.lifted) {
    const top = status === STATUS.pancake ? 2.2 : p.keeper ? p.run : (intent.sprint ? MOVE.sprint * p.sprint : MOVE.run * p.run) * p.spd * (p.ball ? MOVE.withBall : 1);
    const mag = p.stand ? 0 : Math.min(1, Math.hypot(intent.x, intent.z));
    const tx = p.stand ? 0 : intent.x * top, tz = p.stand ? 0 : intent.z * top;
    const rate = (mag > 0.05 ? MOVE.accel * p.turn : MOVE.brake) * p.grip * (grounded ? 1 : MOVE.airControl) * dt;
    const dx = tx - k.vx, dz = tz - k.vz, d = Math.hypot(dx, dz);
    if (d <= rate) { k.vx = tx; k.vz = tz; } else { k.vx += (dx / d) * rate; k.vz += (dz / d) * rate; }
    if (mag > 0.05) turnTo(k, Math.atan2(intent.x, intent.z), 14 * p.turn * dt);
  } else if (grounded) {
    // Knocked, frozen, zapped: slide on. Ice blocks glide far.
    const drag = Math.exp(-(status === STATUS.frozen ? 0.7 : status === STATUS.zapped ? 0.9 : 5) * p.grip * dt);
    k.vx *= drag; k.vz *= drag;
  }
  if (!grounded || k.vy > 0) {
    k.vy -= MOVE.gravity * (env.gravity ?? 1) * dt;
    k.y += k.vy * dt;
    if (k.y <= 0) { k.y = 0; k.vy = 0; }
  }
  k.x += k.vx * dt; k.z += k.vz * dt;
  keepInside(k, ARENAS[env.arena], MOVE.radius * p.size, p.keeper);
  return k;
}
export function turnTo(k, yaw, most) {
  const d = Math.atan2(Math.sin(yaw - k.yaw), Math.cos(yaw - k.yaw));
  k.yaw += clamp(d, -most, most);
  if (k.yaw > Math.PI) k.yaw -= Math.PI * 2;
  else if (k.yaw < -Math.PI) k.yaw += Math.PI * 2;
}
/** Walls, cut corners and the goal mouths. */
export function keepInside(k, a, r) {
  const X = a.halfW - r, Z = a.halfL - r, inMouth = Math.abs(k.x) < a.goalW / 2 - r * 0.5;
  if (k.x > X) { k.x = X; k.vx = Math.min(0, k.vx); } else if (k.x < -X) { k.x = -X; k.vx = Math.max(0, k.vx); }
  const deep = inMouth ? a.halfL + a.goalDepth - r : Z;
  if (k.z > deep) { k.z = deep; k.vz = Math.min(0, k.vz); } else if (k.z < -deep) { k.z = -deep; k.vz = Math.max(0, k.vz); }
  if (!inMouth && Math.abs(k.z) > Z) k.z = Math.sign(k.z) * Z;
  const cut = a.halfW + a.halfL - a.corner - r * 1.414, over = Math.abs(k.x) + Math.abs(k.z) - cut;
  if (over > 0 && !inMouth) { k.x -= Math.sign(k.x) * over * 0.5; k.z -= Math.sign(k.z) * over * 0.5; }
}
/** Heroes do not overlap. Heavier ones push lighter ones. */
export function separate(w) {
  const list = w.bodies;
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (!a || a.phased) continue;
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j];
      if (!b || b.phased || Math.abs(a.y - b.y) > 1.4) continue;
      const min = MOVE.separation * 0.5 * (a.mods.size + b.mods.size), dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      if (d >= min) continue;
      const push = min - d, nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0, share = b.mods.weight / (a.mods.weight + b.mods.weight);
      a.x -= nx * push * share; a.z -= nz * push * share;
      b.x += nx * push * (1 - share); b.z += nz * push * (1 - share);
    }
  }
}

/**
 * Knock, freeze, zap, lift, flatten. The only way a body loses control.
 * @param {import('./state.js').World} w
 * @param {keyof typeof STATUS} name
 * @param {{by?:number, push?:{x:number,z:number}, up?:number, force?:boolean}} [o] push in m/s, divided by weight. force ignores the immunity (overload)
 * @returns {boolean} false when the body is immune
 */
export function applyStatus(w, b, name, seconds, o = {}) {
  const st = STATUS[name];
  if (!o.force && (w.time < b.immuneUntil || (st !== STATUS.zapped && b.mods.knock === 0))) return false;
  if (w.time - b.statusUntil < STATUS_RULES.repeatWindow * 1000) seconds *= STATUS_RULES.repeatFactor;
  if (st === STATUS.knocked) seconds *= Math.max(0.35, b.mods.knock);
  const ball = ballOf(w, b);
  if (ball) { ball.owner = -1; ball.looseAt = w.time; b.retrapAt = w.time + 400; }
  b.status = st;
  b.statusAt = w.time;
  b.statusUntil = w.time + seconds * 1000;
  b.mashed = 0;
  b.loadAt = 0;
  b.buffer = null;
  b.dash = null;
  if (o.push) { b.vx = o.push.x / b.mods.weight; b.vz = o.push.z / b.mods.weight; }
  if (o.up) { b.vy = o.up / Math.sqrt(b.mods.weight); b.y = Math.max(b.y, 0.01); }
  emit(w, 'status', { s: b.slot, st, sec: Math.round(seconds * 100) / 100, by: o.by ?? -1 });
  return true;
}
export function clearStatus(w, b) {
  if (b.status === STATUS.none) return;
  if (b.status === STATUS.knocked || b.status === STATUS.pancake) b.stats.flat += (w.time - b.statusAt) / 1000;
  const was = b.status;
  b.status = STATUS.none;
  b.statusUntil = w.time;
  b.immuneUntil = w.time + STATUS_RULES.immune * 1000;
  setAct(w, b, was === STATUS.knocked ? ACT.getup : ACT.none, was === STATUS.knocked ? 0.25 : 0);
}

/** Sprint energy. Pure, the client spends its own with it. k: { flux, fluxAt, spentUntil, sprinting } */
export function energy(k, wants, dt, time) {
  if (wants && k.flux > 0.5 && !(k.spentUntil > time)) {
    k.flux = Math.max(0, k.flux - FLUX.sprintCost * dt);
    k.fluxAt = time;
    k.sprinting = true;
    if (k.flux < 0.6) k.spentUntil = time + 900; // short breather, so an empty tank does not stutter
  } else {
    k.sprinting = false;
    if (time - k.fluxAt > FLUX.regainDelay * 1000) k.flux = Math.min(FLUX.max, k.flux + FLUX.regain * dt);
  }
}

/** Timers, energy and movement of one body for one step. */
export function stepBody(w, b, dt, stand) {
  if (!b.mods || b.modsOf !== b.hero || b.modsCount !== b.boosts.length || w.card || b.modsCard) { b.mods = staticMods(b.hero, b.boosts); b.modsOf = b.hero; b.modsCount = b.boosts.length; b.modsCard = !!w.card; }
  dynamicMods(w, b);
  if (w.card?.mods) for (const [k, v] of Object.entries(w.card.mods)) b.mods = { ...b.mods, [k]: b.mods[k] * v };
  if (b.status !== STATUS.none && w.time >= b.statusUntil && !(b.status === STATUS.lifted && b.y > 0)) clearStatus(w, b);
  if (b.act !== ACT.none && w.time >= b.actUntil) b.act = ACT.none;
  const ball = !!ballOf(w, b), i = b.intent, moving = Math.hypot(i.x, i.z) > 0.1;
  energy(b, i.sprint && moving && (!b.keeper || w.emptyNets) && b.status === STATUS.none, dt, w.time);
  if (b.y > 0.3) b.stats.air += dt;
  moveBody(b, b.sprinting === i.sprint ? i : { ...i, sprint: b.sprinting }, dt, { arena: w.arena, gravity: w.env.gravity }, params(b, ball, stand, w.emptyNets), w.time);
}
/** Movement parameters from a body, or on the client from a ViewBody plus staticMods. loose: EMPTY NETS, the Wardens run like everybody else. */
export function params(b, ball, stand = false, loose = false) {
  const m = b.mods, d = b.dyn;
  return isKeeper(b.slot) && !loose
    ? { run: 6.2 * d.spd, sprint: 1, turn: m.turn, spd: 1, grip: d.grip, ball, stand, keeper: true, size: 1 }
    : { run: m.run, sprint: m.sprint, turn: m.turn, spd: d.spd, grip: d.grip, ball, stand, keeper: false, size: m.size };
}
