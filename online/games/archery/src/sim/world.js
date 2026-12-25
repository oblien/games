// The world on the host: archers, arrows, hats, zones, and one step of time. No DOM, no three.js, no Math.random.
import { createRng, hash } from '../../../../shared/rng.js';
import { ACT, CFG, FLAG, STATUS } from '../config.js';
import { HERO } from '../data/heroes.js';
import { getMap } from '../data/maps.js';
import { clampInside, pushOut } from './collide.js';
import { newBody, placeBody } from './move.js';
import { newPilot, stepPilot } from './pilot.js';
import { remember, shoot, specialOf, stepArrows, bowOf } from './arrows.js';
import { slip, stepAbilities } from './abilities.js';
import { stepLoose, makeHat, loseHats, loot, popHats } from './hats.js';
import { charge, defeat, emit, has, r2, setStatus, warpArcher } from './combat.js';

/** Rules a mode may change. See docs/PLAN.md "Rules and mods". */
export const baseRules = () => ({ teams: true, save: true, damage: 1, hp: CFG.HP, respawn: CFG.RESPAWN, maxHats: CFG.HAT.MAX, ownHat: true, plain: false, sameBow: false });
export const baseMods = () => ({ gravity: 1, grip: 1, roll: 1, pad: 1, head: 1, boom: 0, boomBlast: null, oneHit: false });
const counters = () => ({ shots: 0, hits: 0, heads: 0, longHead: 0, defeats: 0, downs: 0, airDefeats: 0, falls: 0, banked: 0, robbed: 0, saved: 0, popped: 0, lost: 0, lostNearHome: 0, rolledOff: 0, taken: 0, damage: 0, tallest: 0, baldTime: 0, tomatoes: 0, streak: 0 });

/** @returns {import('../types.js').World} */
export function createWorld({ map = 'sunCourt', mode, seed = 1, time = 0, rules = {}, online = false }) {
  const w = {
    map: getMap(map), cut: 0, time, seed, rng: createRng(hash(seed, map, mode?.id ?? '')), online,
    rules: { ...baseRules(), ...rules }, mods: baseMods(), cheer: [1, 1],
    archers: [], arrows: [], pending: [], loose: [], zones: [], movers: [], stands: [], pickups: [], events: [],
    nextArrow: 0, nextHat: 1, nextId: 0, made: 0, lost: 0, block: null, mode: mode ?? {}, m: {}, result: null, began: time, turn: 0,
  };
  return w;
}
/**
 * A clean field for the next round or event of the same match, on another map if one is given. Archers keep hats, counters and ultimate charge.
 * Everything that flies, lies or burns is gone. Spawn everybody afterwards. Clients notice it by themselves: the host glue counts w.turn into the world number.
 */
export function freshField(w, { map = null } = {}) {
  if (map) w.map = getMap(map);
  w.cut = 0;
  loseHats(w, w.loose.splice(0));
  for (const m of w.movers.splice(0)) loseHats(w, m.hats ?? []);
  for (const list of [w.arrows, w.pending, w.zones, w.stands, w.pickups]) {
    if (list === w.stands) for (const s of list) loseHats(w, s.hats);
    list.length = 0;
  }
  w.mods = baseMods();
  w.cheer = [1, 1];
  w.turn++;
  for (const a of w.archers) {
    Object.assign(a, { st: {}, armed: '', drawing: 0, claim: null, lent: null, out: a.free ? true : false, alive: false, respawnAt: Infinity, busy: 0, lastBy: null, ball: 0, act: ACT.RUN });
    a.past.length = a.path.length = 0;
    a.ep = (a.ep + 1) & 7; // positions sent on the old field must not count here
  }
}

/** @returns {import('../types.js').Archer} */
export function addArcher(w, { name = 'Archer', team = null, hero = 'fox', hat = null, look = 0, seat = null, person = false, trusted = !person, level = 2 } = {}) {
  const a = {
    slot: w.archers.length, seat, name, team, hero: HERO[hero] ? hero : 'fox', hat: hat ?? HERO[hero]?.hat ?? 'feather', look, wear: {}, person, trusted, level, away: false,
    x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, act: ACT.RUN, actTime: 0, ep: 0,
    hp: w.rules.hp, alive: false, out: false, respawnAt: 0, defeatedAt: -1e9, safeUntil: 0, drawing: 0, drawAt: 0, shotAt: -1e9, rollAt: -1e9, armed: '',
    coolAt: 0, lent: null, ult: 0, st: {}, hats: [], lastBy: null, hitAt: -1e9, lastDefeatAt: -1e9, c: counters(),
    past: [], path: [], seen: 0, claim: null, claimAt: 0, extra: 0, left: 0, body: null, pilot: null, brain: {}, ball: 0,
  };
  if (!person) takeOver(w, a);
  w.archers.push(a);
  return a;
}
/** The host's bot code plays this archer from now on. */
export function takeOver(w, a) {
  a.body = Object.assign(newBody(), { x: a.x, y: a.y, z: a.z, yaw: a.yaw, pitch: a.pitch, act: a.act === ACT.ROLL ? ACT.RUN : a.act });
  a.pilot = newPilot();
  a.trusted = true;
  a.claim = null;
  a.brain = {};
}
/** A person plays this archer from now on. trusted: he sits in front of the host's own screen. */
export function handTo(w, a, { seat, name, trusted = false }) {
  Object.assign(a, { seat, name, person: true, trusted, away: false, body: null, pilot: null, claim: null, seen: w.time });
  a.ep = (a.ep + 1) & 7; // the new owner starts from the host's position
}

/** Put an archer into play at a point {x, z, y?}. Gives him his own hat if the rules say so. */
export function spawn(w, a, at, { safe = CFG.SAFE, hats = null } = {}) {
  const c = w.map.centre, yaw = Math.atan2(c.z - at.z, c.x - at.x);
  if (a.nextHero && HERO[a.nextHero]) a.hero = a.nextHero; // chosen while alive, counts from the next life
  a.nextHero = null;
  a.alive = true;
  a.ball = 0;
  a.hp = w.rules.hp;
  a.st = {};
  a.armed = '';
  a.drawing = 0;
  a.safeUntil = w.time + safe * 1000;
  a.lastBy = null;
  if (hats) a.hats.push(...hats);
  else if (w.rules.ownHat && !a.hats.some((h) => h.o === a.slot)) a.hats.unshift(makeHat(w, a.hat, a.slot));
  a.yaw = yaw;
  if (a.body) placeBody(a.body, at.x, at.y ?? 0, at.z, yaw);
  warpArcher(w, a, at.x, at.y ?? 0, at.z, 'spawn');
  emit(w, 'spawn', { i: a.slot, x: r2(at.x), z: r2(at.z), yaw: r2(yaw), h: a.hero, safe });
}
/** Own side's spawn with the most distance to living rivals. Without teams: the best of all. */
export function spawnPoint(w, a) {
  const list = w.rules.teams && a.team !== null ? w.map.spawns[a.team] : [...w.map.spawns.flat(), ...w.map.crates];
  let best = list[0], score = -Infinity;
  for (const p of list) {
    let near = 40;
    for (const b of w.archers) if (b !== a && b.alive && !b.out) near = Math.min(near, Math.hypot(b.x - p.x, b.z - p.z) * (a.team !== null && a.team === b.team ? 4 : 1));
    const s = near + w.rng() * 4;
    if (s > score) (score = s), (best = p);
  }
  return best;
}

/**
 * A person's page reports where he is. Checked against speed and walls, then smoothed in stepClaims.
 * @param {import('../types.js').Pose} p
 */
export function claimPose(w, a, p) {
  if (!p || p.ep !== a.ep) return;
  a.yaw = p.yaw;
  a.pitch = p.pitch;
  a.seen = Math.min(w.time, Math.max(a.seen, p.t));
  if (!a.alive || a.ball) return; // in a snowball: the snowball knows where he is
  const dt = Math.min(1, (w.time - a.claimAt) / 1000), from = a.claim ?? a, way = Math.hypot(p.x - from.x, p.z - from.z);
  a.left = Math.min(4, a.left + dt * 9); // metres he may move, refilled at 9 m/s (rolls and pushes add to extra)
  a.extra = Math.min(30, a.extra);
  if (way > a.left + a.extra + 0.4) {
    warpArcher(w, a, a.x, a.y, a.z, 'speed');
    return;
  }
  const over = Math.max(0, way - a.left);
  a.left = Math.max(0, a.left - way);
  a.extra = Math.max(0, a.extra - over);
  const q = { x: p.x, y: p.y, z: p.z };
  if (p.act === ACT.RUN || p.act === ACT.ROLL) {
    pushOut(w.map, w.cut, q);
    if (w.map.edge === 'wall') clampInside(w.map, w.cut, q);
  }
  a.claim = { ...p, x: q.x, z: q.z };
  a.claimAt = w.time;
  // His own track, for verdicts about the last half second. The host's own page reports every frame, that would push the past out too soon.
  const before = a.path.at(-2), row = { t: p.t, x: q.x, y: q.y, z: q.z, yaw: p.yaw, pitch: p.pitch };
  if (before && p.t - before.t < 25) a.path[a.path.length - 1] = row;
  else a.path.push(row);
  if (a.path.length > 36) a.path.shift();
  setAct(a, p.act);
  a.drawing = p.draw;
}
function setAct(a, act) {
  if (a.act !== act) (a.act = act), (a.actTime = 0);
}
/** People: glide to the newest claim, going on with its speed between two of them. */
function stepClaims(w, a, dt) {
  const c = a.claim;
  if (!c) return;
  const age = Math.min(0.12, (w.time - a.claimAt) / 1000), tx = c.x + c.vx * age, ty = c.y + c.vy * age, tz = c.z + c.vz * age;
  const px = a.x + c.vx * dt, py = a.y + c.vy * dt, pz = a.z + c.vz * dt, k = a.trusted ? 1 : 1 - Math.exp(-26 * dt), far = Math.hypot(tx - px, tz - pz) > 3;
  a.x = far ? tx : px + (tx - px) * k;
  a.y = far ? ty : py + (ty - py) * k;
  a.z = far ? tz : pz + (tz - pz) * k;
  a.vx = c.vx;
  a.vy = c.vy;
  a.vz = c.vz;
}

/** Everything a person or bot can do, apart from moving. Unknown or impossible things are ignored. */
export function act(w, a, name, d) {
  if (w.mode.onAction?.(w, a, name, d ?? {})) return; // hecklers throw tomatoes and yell, a mode may add actions of its own
  if (name === 'shot') return shoot(w, a, d ?? {});
  if (!a.alive || a.out || a.ball) return;
  if (name === 'slip') return slip(w, a, d?.id);
  if (name === 'roll') {
    const t = Number.isFinite(d?.t) ? Math.max(w.time - 350, Math.min(w.time, d.t)) : w.time;
    if (t - a.rollAt < CFG.ROLL_CD * 1000 - 120) return;
    a.rollAt = t;
    a.extra += CFG.SLIDE_DIST;
    a.drawing = 0;
    emit(w, 'roll', { i: a.slot, x: d?.x || 0, z: d?.z || 0 });
    if (a.hats.length >= CFG.HAT.ROLL_DROP) (a.c.rolledOff++), popHats(w, a, { n: 1, why: 'roll' }); // a tall tower is greedy and wobbly
    w.mode.onRoll?.(w, a);
  } else if (name === 'pad') {
    a.extra += 30;
    emit(w, 'pad', { i: a.slot });
  } else if (name === 'arm') {
    const k = d?.k;
    a.armed = w.rules.plain ? '' : k === 'special' && w.time >= a.coolAt - 200 ? 'special' : k === 'ult' && a.ult >= CFG.ULT.MAX ? 'ult' : '';
    if (a.armed) emit(w, 'arm', { i: a.slot, k: a.armed });
  } else if (name === 'tip' && !has(w, a, 'tipping')) {
    setStatus(w, a, 'tipping', CFG.TIP_T);
    if (w.time - a.lastDefeatAt < CFG.TIP_WINDOW * 1000) {
      a.lastDefeatAt = -1e9;
      charge(w, a, CFG.ULT.TIP);
    }
    emit(w, 'tip', { i: a.slot });
  }
}

/** Status bits of an archer, for the snapshot and for his own movement. */
export function flagsOf(w, a) {
  let f = (a.alive ? FLAG.ALIVE : 0) | (w.time < a.safeUntil ? FLAG.SAFE : 0) | (a.drawing > 0 ? FLAG.DRAWING : 0) | (a.armed === 'special' ? FLAG.SPECIAL : 0) | (a.armed === 'ult' ? FLAG.ULT : 0) | (a.person && !a.away ? 0 : FLAG.AWAY) | (a.busy > w.time ? FLAG.BUSY : 0) | (a.out ? FLAG.OUT : 0);
  for (const name in STATUS) if ((a.st[name] ?? 0) > w.time) f |= STATUS[name];
  return f;
}
export const moveEnv = (w, a) => ({ map: w.map, cut: w.cut, mods: w.mods, now: w.time, status: flagsOf(w, a), zones: w.zones, slot: a.slot, team: a.team, walk: bowOf(w, a).walk, peels: w.movers.filter((m) => m.k === 'peel' && m.by !== a.slot && (a.team === null || m.team !== a.team)) });

/** Ms the hands are busy after an ultimate: Wren holds the bow up until the sun comes. */
export const holdOf = (hero) => (HERO[hero].ult.id === 'sunbeam' ? HERO[hero].ult.warn * 1000 : 0);

/** Let an intent drive an archer on the host: the same steps a person's page takes. */
export function drive(w, a, intent, dt) {
  if (!a.alive || a.out || !a.body) return;
  const env = { ...moveEnv(w, a), view: w.time, special: w.time >= a.coolAt && !w.rules.plain, ult: a.ult >= CFG.ULT.MAX && !w.rules.plain, hold: holdOf(a.hero) };
  const out = stepPilot(a.pilot, a.body, intent, dt, env), b = a.body;
  a.x = b.x;
  a.y = b.y;
  a.z = b.z;
  a.vx = b.vx + b.kx;
  a.vy = b.vy;
  a.vz = b.vz + b.kz;
  a.yaw = b.yaw;
  a.pitch = b.pitch;
  a.seen = w.time;
  setAct(a, b.act);
  a.drawing = a.pilot.drawing ? Math.max(0.01, Math.min(1, (w.time - a.pilot.drawAt) / (bowOf(w, a).draw * 1000))) : 0;
  for (const [name, data] of out.actions) act(w, a, name, data);
}

/**
 * One fixed step. think(w, archer, dt) returns the intent of an archer nobody plays.
 * w.time must already be the end of the step.
 */
export function stepWorld(w, dt, think = null) {
  for (const a of w.archers) {
    a.actTime += dt;
    if (a.body && think && a.alive && !a.out) drive(w, a, think(w, a, dt), dt);
    else if (!a.body) stepClaims(w, a, dt);
    if (a.alive && !a.out) {
      charge(w, a, CFG.ULT.PER_SECOND * dt);
      if (!a.hats.length) a.c.baldTime += dt;
      if (a.y < CFG.DEEP) defeat(w, a, null, 'fall');
    } else if (!a.out && w.time >= a.respawnAt) spawn(w, a, w.mode.spawnPoint?.(w, a) ?? spawnPoint(w, a));
  }
  stepAbilities(w, dt);
  stepArrows(w);
  stepLoose(w);
  w.mode.step?.(w, dt);
  remember(w);
}

/** Remove every hat of an archer from the world, for example when he leaves for good. */
export function strip(w, a) {
  loseHats(w, a.hats.splice(0));
}
export { defeat, emit, loot, specialOf };
