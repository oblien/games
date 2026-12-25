// The rules core: world state and everything that touches bodies. Runs in the host's browser and in Node. No DOM, no three.js, no Math.random, no Date.
//
// SKELETON by the technical director: every function works in a simple way, so missions, bots, network and screens can start at once.
// Package "core" replaces the insides and may split this file, but src/sim/index.js keeps exporting these names with these arguments.
// Package "modes" only uses what is exported here.
import { createRng } from '../../../../shared/rng.js';
import { MAPS, HALF } from '../data/maps.js';
import { CAMP, RINGS } from '../data/places.js';
import { HERO, COOP, RALLY, DOWN, LAST, SCALE, DIFFICULTY, NET, CROWD, TOGETHER, CARRY, rad } from '../data/tune.js';
import { HERO_KITS, WEAPON_KITS, GIFT_KITS, FOE_KITS, ARENAS, TWISTS, GLORY } from '../data/content.js';
import { SLOTS, MAX, NOBODY, HELD, NEUTRAL, TAU, turn, dist, angleTo, openPlace, emptyCrew } from '../protocol.js';

/**
 * Plain JSON. Whatever a mission script wants to keep goes into world.goal or world.megdan.
 * @typedef {Object} World
 * @property {number} now        ms, host clock (ctx.time). Set by the caller before stepWorld
 * @property {number} seed
 * @property {number} dice       state of the random generator, see random(world)
 * @property {string} place      'camp' | 'map:3' | 'ring:guvno'
 * @property {{x:number, y:number}} half   walkable half size
 * @property {{shape:'circle'|'box', x:number, y:number, r:number, w:number, h:number, hot:boolean, fall:string}|null} ring  Megdan floor
 * @property {boolean} pvp       heroes fight each other, clock of DUEL
 * @property {Hero[]} heroes     always SLOTS rows
 * @property {Foe[]} foes
 * @property {object[]} shots
 * @property {object[]} zones
 * @property {object[]} things
 * @property {object[]} kolos
 * @property {number} boss       id of the boss foe, 0 = none
 * @property {number} bar        0 to 100, shown as the main objective bar
 * @property {number} dawn       0 to 100
 * @property {number} grip       1 = normal ground, 0.25 = ice
 * @property {string} twist      '' or key of TWISTS, set by setTwist on the host and in every prediction world
 * @property {{size:number, reach:number, speed:number}} mods  factors of the twist
 * @property {object} run        Run of protocol.js, written by src/modes
 * @property {object|null} goal  free for the running mission script
 * @property {object|null} megdan
 * @property {object[]} cues     short happenings since the last snapshot, read and cleared by src/net
 * @property {[string, object][]} said  reliable events, sent and cleared by src/net after every step
 * @property {number} nextId
 */
/**
 * @typedef {Object} Hero  one slot. Crew of protocol.js plus the body
 * @property {number} slot
 * @property {boolean} on        takes part (a seat or a bot plays it)
 * @property {number} x @property {number} y @property {number} a
 * @property {string} act @property {number} at @property {number} until   until = ms the act ends
 * @property {number} hp @property {number} stamina @property {number} rally
 * @property {number} q          position override number, bumped by placeHero and pushHero
 * @property {number} safeUntil
 * @property {number} downUntil  0 = standing
 * @property {number} downs      times down in this mission
 * @property {number} aid        0 to 1, revive ring
 * @property {number} carry      thing id, 0 = nothing
 * @property {boolean} self      a person: their own browser moves the body and reports the position (src/net checks it). false = the rules move it (bots, tests, prediction)
 * @property {boolean} remote    a person on another computer: hits wait for their input (NET.hold)
 * @property {Record<string, number>} deeds  counters for awards
 */
/** @typedef {{id:number, kind:string, x:number, y:number, a:number, hp:number, hpMax:number, state:string, at:number, until:number, band:number, restUntil:number, goal:{x:number,y:number}|null, target:number, damage:number, speed:number, memo:object}} Foe */

// ------------------------------------------------------------------------------------------------------------------ world

export function createWorld({ seed = 1, now = 0 } = {}) {
  return {
    now, seed, dice: seed >>> 0, place: 'camp', half: { ...CAMP.half }, ring: null, pvp: false,
    heroes: Array.from({ length: SLOTS }, (_, slot) => createHero(slot)),
    foes: [], shots: [], zones: [], things: [], kolos: [], boss: 0, bar: 0, dawn: 0, grip: 1,
    twist: '', mods: { size: 1, reach: 1, speed: 1 },
    run: null, goal: null, megdan: null, cues: [], said: [], nextId: 1, cueId: 0,
  };
}
function createHero(slot) {
  return {
    ...emptyCrew(), slot, on: false, x: 0, y: 0, vx: 0, vy: 0, a: 0, act: 'idle', at: 0, until: 0, contact: 0, struck: true, beats: 0, lastBeat: 0, parryAt: -1e9, parryWait: 0, counterUntil: 0, dashReady: 0, reloadAt: 0, restAt: 0,
    hp: 100, stamina: 100, rally: RALLY.start, q: 0, safeUntil: 0, downUntil: 0, downs: 0, aid: 0, carry: 0, self: false, remote: false, input: { ...NEUTRAL }, pending: [], deeds: {}, streak: 0,
  };
}
/** Deterministic dice. const d = random(world); d() d.int(1, 6) d.pick(list) */
export function random(world) {
  const rng = createRng({ state: world.dice });
  const roll = (f) => (...a) => { const v = f(...a); world.dice = rng.state; return v; };
  const d = roll(() => rng());
  for (const key of ['range', 'int', 'chance', 'sign', 'pick', 'shuffle', 'weighted', 'gauss']) d[key] = roll(rng[key]);
  return d;
}
/** New place: clears foes, shots, zones and things, sets colliders and puts the heroes on their spots. */
export function enterPlace(world, place, spots = []) {
  const { kind, id } = openPlace(place);
  Object.assign(world, { place, foes: [], shots: [], zones: [], things: [], kolos: [], boss: 0, bar: 0, ring: null, pvp: kind === 'ring', grip: 1 });
  if (kind === 'map') world.half = { ...HALF };
  else if (kind === 'ring') {
    const arena = ARENAS[id];
    world.half = { x: 600, y: 600 };
    world.ring = { shape: arena.shape, x: 0, y: 0, r: 280, w: arena.w ?? 0, h: arena.h ?? 0, hot: false, fall: arena.fall };
  } else world.half = { ...CAMP.half };
  for (const h of world.heroes) {
    const spot = spots[h.slot] ?? CAMP.spots[h.slot];
    placeHero(world, h, spot.x, spot.y, spot.a ?? 0);
    Object.assign(h, { act: 'idle', at: world.now, until: 0, downUntil: 0, downs: 0, aid: 0, carry: 0, pending: [], hp: h.hpMax, stamina: 100, safeUntil: world.now + 1000 });
  }
  setTwist(world);
}
/** Solid circles of the current place */
export const rocksOf = (world) => { const p = openPlace(world.place); return p.kind === 'map' ? MAPS[p.id].rocks : p.kind === 'ring' ? RINGS[p.id].rocks : CAMP.rocks; };
/** Move a body and slide along colliders and borders. Returns true when something was hit. */
export function walk(world, body, dx, dy, radius) {
  body.x += dx; body.y += dy;
  let bumped = false;
  for (const rock of rocksOf(world)) {
    const x = body.x - rock.x, y = body.y - rock.y, need = rock.r + radius, d2 = x * x + y * y;
    if (d2 >= need * need) continue;
    const d = Math.sqrt(d2) || 1;
    body.x = rock.x + (x / d) * need; body.y = rock.y + (y / d) * need;
    bumped = true;
  }
  if (world.place !== 'camp' && world.ring) return bumped; // no wall around a Megdan floor: that is the point
  const x = Math.max(-world.half.x, Math.min(world.half.x, body.x)), y = Math.max(-world.half.y, Math.min(world.half.y, body.y));
  if (x !== body.x || y !== body.y) bumped = true;
  body.x = x; body.y = y;
  return bumped;
}
/** Is this point free for a body? */
export const isFree = (world, x, y, radius = 14) => Math.abs(x) <= world.half.x && Math.abs(y) <= world.half.y && !rocksOf(world).some((r) => (r.x - x) ** 2 + (r.y - y) ** 2 < (r.r + radius) ** 2);

// -------------------------------------------------------------------------------------------------------- finding and telling

export const crew = (world) => world.heroes.filter((h) => h.on);
/** Heroes that stand and are on the field */
export const standing = (world) => world.heroes.filter((h) => h.on && h.hp > 0 && h.act !== 'away' && h.act !== 'hay');
export const isDown = (h) => h.on && h.downUntil > 0;
const nearest = (list, at, far) => { let best = null, d = far * far; for (const o of list) { const e = (o.x - at.x) ** 2 + (o.y - at.y) ** 2; if (e < d) { d = e; best = o; } } return best; };
export const nearestHero = (world, at, far = 1e6) => nearest(standing(world), at, far);
export const nearestFoe = (world, at, far = 1e6) => nearest(world.foes.filter((f) => f.hp > 0), at, far);
/** Heads for scaling: a bot counts 0.6. Rounded, at least 1. */
export const heads = (world) => Math.max(1, Math.min(4, Math.round(crew(world).reduce((n, h) => n + (h.bot ? SCALE.bot : 1), 0))));
export const difficulty = (world) => DIFFICULTY[world.run?.difficulty] ?? DIFFICULTY.company;

/** Something short to see and hear. kind of CUES. extra: { a, who, p, foe } */
export function cue(world, kind, at, extra = {}) {
  world.cueId = (world.cueId + 1) % 256;
  world.cues.push({ n: world.cueId, kind, x: at.x, y: at.y, a: 0, who: NOBODY, p: 0, foe: null, ...extra });
}
/** Reliable event for everybody, see EVENTS */
export const say = (world, name, data = {}) => world.said.push([name, data]);
/** Glory and award counters. deed = key of GLORY or only a counter name. */
export function deed(world, hero, name, n = 1) {
  hero.deeds[name] = (hero.deeds[name] ?? 0) + n;
  if (GLORY[name]) hero.glory += GLORY[name] * n;
}
export const charge = (hero, amount) => { hero.rally = Math.min(100, hero.rally + amount); };

// ------------------------------------------------------------------------------------------------------------------ heroes

/** Somebody (or a bot) takes this slot. Keeps gifts, health and Glory of the slot. */
export function fillSlot(world, slot, { seat = null, name = '', bot = false, self = false, remote = false }) {
  const h = world.heroes[slot];
  Object.assign(h, { on: true, seat, name, bot, self, remote });
  if (!(h.hp > 0) && !h.downUntil) h.hp = h.hpMax;
  return h;
}
export function emptySlot(world, slot) {
  const h = world.heroes[slot];
  if (h.carry) dropThing(world, h);
  Object.assign(h, { on: false, seat: null, name: '', bot: false, self: false, remote: false });
}
/** Change hero and weapon, in camp and between legs only. */
export function dress(world, hero, id, weapon) {
  const kit = HERO_KITS[id] ?? HERO_KITS.vuk;
  hero.hero = HERO_KITS[id] ? id : 'vuk';
  hero.weapon = WEAPON_KITS[weapon] ? weapon : kit.weapon;
  hero.hpMax = kit.hp;
  hero.hp = Math.min(hero.hp, hero.hpMax);
}
/** One more rank of a gift (1 to 3). Everything that reads hero.gifts lives in the rules core. */
export function learnGift(world, hero, id) {
  const rank = Math.min(3, (hero.gifts[id] ?? 0) + 1);
  hero.gifts = { ...hero.gifts, [id]: rank };
  if (id === 'steel') { hero.hpMax = HERO_KITS[hero.hero].hp + GIFT_KITS.steel.hp[rank - 1]; heal(world, hero, GIFT_KITS.steel.heal); }
  cue(world, 'pick', hero, { who: hero.slot });
  return rank;
}
/** Weapon path 1 or 2, once per road */
export const learnPath = (world, hero, path) => { hero.path = path === 2 ? 2 : 1; };
/** Rules of a Megdan round that also change movement and reach. Host and prediction call it with the same id. */
export function setTwist(world, id = '') {
  const t = TWISTS[id] ?? {};
  world.twist = TWISTS[id] ? id : '';
  world.grip = t.grip ?? ARENAS[openPlace(world.place).id]?.grip ?? 1;
  world.mods = { size: t.size ?? 1, reach: t.reach ?? 1, speed: t.speed ?? 1 };
}
/** Teleport. The player's own screen follows because q changes. */
export function placeHero(world, hero, x, y, a = hero.a) {
  Object.assign(hero, { x, y, a, vx: 0, vy: 0, q: (hero.q + 1) % 16 });
}
/** Knock back over a distance. The host owns the position until the player's input acknowledges the new q. */
export function pushHero(world, hero, angle, distance, ms = 260) {
  walk(world, hero, Math.cos(angle) * distance, Math.sin(angle) * distance, HERO.radius);
  hero.q = (hero.q + 1) % 16;
  setAct(world, hero, 'tumble', ms);
}
export function setAct(world, hero, act, ms = 0, at = world.now) {
  Object.assign(hero, { act, at, until: ms ? at + ms : 0 });
}
/**
 * A blow lands on a hero. Resolved at once for bots and the host, after NET.hold at most for people elsewhere,
 * so that a parry or dash pressed in time on THEIR screen counts.
 * @param {{damage:number, angle:number, push?:number, foe?:Foe, by?:number, parry?:boolean, gold?:boolean, contact?:number}} blow  angle = direction the blow travels
 */
export function hurtHero(world, hero, blow) {
  const hit = { parry: true, push: 0, contact: world.now, ...blow };
  if (hero.remote) hero.pending.push(hit);
  else settle(world, hero, hit);
}
function settle(world, hero, hit) {
  if (!hero.on || hero.hp <= 0 || hero.act === 'away' || hero.act === 'hay') return;
  if (hero.safeUntil > hit.contact) return;
  const front = Math.abs(turn(hero.a, hit.angle + Math.PI)) <= rad(COOP.parry.arc);
  if (hit.parry && front && hit.contact - hero.parryAt <= COOP.parry.early && hero.parryAt - hit.contact <= COOP.parry.late) {
    hero.stamina = Math.min(100, hero.stamina + COOP.parry.gainStamina);
    hero.counterUntil = world.now + COOP.counter.window;
    hero.parryWait = world.now + COOP.parry.againAfterSuccess;
    hero.streak++;
    charge(hero, COOP.parry.gainRally);
    deed(world, hero, 'parry');
    cue(world, 'parry', hero, { a: hit.angle + Math.PI, who: hero.slot, p: Math.min(7, hero.streak), foe: hit.foe?.id ?? null });
    if (hit.gold) { if (!hit.foe.memo.together.includes(hero.slot)) hit.foe.memo.together.push(hero.slot); return together(world, hit.foe); }
    if (hit.foe) stunFoe(world, hit.foe, FOE_KITS[hit.foe.kind].boss || hit.foe.kind === 'leader' ? COOP.parry.stunLeader : COOP.parry.stun);
    return;
  }
  const braced = front && hero.act === 'brace';
  const damage = hit.damage * difficulty(world).damage * (braced ? COOP.brace.block : 1);
  hero.hp = Math.max(0, hero.hp - damage);
  hero.streak = 0;
  hero.safeUntil = world.now + HERO.safeAfterHit;
  cue(world, braced ? 'block' : 'hurt', hero, { a: hit.angle, who: hero.slot, p: Math.min(7, Math.round(damage / 6)) });
  if (hero.hp <= 0) downHero(world, hero, hit.by);
  else if (hit.push) pushHero(world, hero, hit.angle, hit.push);
  else if (!braced) setAct(world, hero, 'stagger', 180);
}
export function downHero(world, hero, by = NOBODY) {
  if (hero.carry) dropThing(world, hero);
  const time = DOWN.time[Math.min(hero.downs, DOWN.time.length - 1)];
  hero.downs++;
  Object.assign(hero, { hp: 0, downUntil: world.now + time, aid: 0 });
  setAct(world, hero, 'down');
  cue(world, 'down', hero, { who: hero.slot });
  say(world, 'down', { slot: hero.slot, by, x: Math.round(hero.x), y: Math.round(hero.y) });
}
export function reviveHero(world, hero, hp = DOWN.hp, by = NOBODY) {
  Object.assign(hero, { hp: Math.min(hero.hpMax, hp), downUntil: 0, aid: 0, safeUntil: world.now + 1200 });
  setAct(world, hero, 'idle');
  cue(world, 'up', hero, { who: hero.slot });
  say(world, 'up', { slot: hero.slot, by });
}
/** A downed hero cheers: taps become rally of the Last Hero. Called by the `cheer` action. Returns the taps that counted. */
export function cheer(world, hero, taps) {
  const last = world.heroes[world.run?.last];
  if (!last?.on || last === hero || !isDown(hero)) return 0;
  const n = Math.max(0, Math.min(8, Math.floor(taps) || 0));
  charge(last, n * LAST.cheer);
  hero.deeds.cheer = (hero.deeds.cheer ?? 0) + n;
  return n;
}
export function heal(world, hero, amount) {
  if (!hero.on || hero.hp <= 0 || hero.hp >= hero.hpMax) return;
  hero.hp = Math.min(hero.hpMax, hero.hp + amount);
  cue(world, 'heal', hero, { who: hero.slot });
}

// -------------------------------------------------------------------------------------------------------------------- foes

/** opts: { band, hp, goal, delay }. band = number of the group (stop index, wave), free for scripts. Returns null when the field is full. */
export function spawnFoe(world, kind, x, y, { band = 0, hp, goal = null, delay = 0 } = {}) {
  if (world.foes.length >= MAX.foes) return null;
  const kit = FOE_KITS[kind], d = difficulty(world), full = hp ?? kit.hp * d.hp;
  const foe = { id: nextFoeId(world), kind, x, y, a: 0, hp: full, hpMax: full, state: 'walk', at: world.now, until: 0, band, restUntil: world.now + 400 + delay, goal, target: NOBODY, damage: kit.damage, speed: kit.speed * d.speed, memo: {} };
  world.foes.push(foe);
  return foe;
}
function nextFoeId(world) {
  do world.nextId = (world.nextId % 511) + 1; while (world.foes.some((f) => f.id === world.nextId));
  return world.nextId;
}
/** opts of the blow: { damage, angle, push, stun, by, how } how = strike1 strike2 finisher counter weapon rally gift bomb. Returns true when it hurt. */
export function hurtFoe(world, foe, { damage, angle = 0, push = 0, stun = 0, by = NOBODY, how = 'strike1' }) {
  if (foe.hp <= 0) return false;
  foe.hp -= damage;
  const p = how === 'finisher' ? 1 : how === 'counter' ? 2 : 0;
  cue(world, 'hit', foe, { a: angle, who: by, p, foe: foe.id });
  if (push) walk(world, foe, Math.cos(angle) * push * 0.4, Math.sin(angle) * push * 0.4, FOE_KITS[foe.kind].radius);
  if (stun) stunFoe(world, foe, stun);
  if (foe.hp <= 0) {
    cue(world, 'beaten', foe, { a: angle, who: by, foe: foe.id });
    const hero = world.heroes[by];
    if (hero) { charge(hero, RALLY.foe); hero.deeds.beaten = (hero.deeds.beaten ?? 0) + 1; if (hero.deeds.beaten % 5 === 0) deed(world, hero, 'foes'); }
    world.beaten?.(foe, by, how); // set by stepWorld, see hooks
  }
  return true;
}
export function stunFoe(world, foe, ms) { Object.assign(foe, { state: 'stun', at: world.now, until: world.now + ms }); }
/**
 * The attacks a brain can start. The core does the rest: warning time, contact, reach, parry, dash, rest.
 *   foeWind   melee blow, or a rush along the angle for kinds with `charge` in their kit
 *   foeShoot  aims for `warn` ms (the line locks CROWD.flash before the shot), then one ball
 *   foeBomb   throws a bomb, the disc on the ground is full when it bursts
 *   foeGold   golden swing: wide cone. Parried by TOGETHER.heroes heroes (one if only one stands) the guard is broken
 *   foeCast   only the pose for a signature move, the script adds zones, shots and foes itself
 */
export function foeWind(world, foe, angle) { start(world, foe, 'wind', angle, FOE_KITS[foe.kind].warn); }
export function foeShoot(world, foe, angle) { start(world, foe, 'aim', angle, FOE_KITS[foe.kind].warn); }
export function foeBomb(world, foe, x, y) {
  const kit = FOE_KITS[foe.kind], blast = kit.shell?.radius ?? kit.blast ?? 79, damage = kit.shell?.damage ?? foe.damage, ms = kit.shell?.min ?? kit.warn;
  start(world, foe, 'cast', angleTo(foe, { x, y }), 500);
  addShot(world, kit.shell ? 'shell' : 'bomb', foe, { x, y }, ms);
  addZone(world, 'disc', x, y, blast, ms, { blow: { damage, push: 60 }, foes: kit.foeDamage ?? 0 });
}
export function foeGold(world, foe, angle) {
  foe.memo.together = [];
  foe.memo.guard = Math.min(TOGETHER.heroes, standing(world).length);
  start(world, foe, 'gold', angle, TOGETHER.contact);
}
export function foeCast(world, foe, ms, angle = foe.a) { start(world, foe, 'cast', angle, ms); }
function start(world, foe, state, a, ms) { Object.assign(foe, { state, a, at: world.now, until: world.now + ms }); }
function rest(world, foe) { Object.assign(foe, { state: 'walk', at: world.now, until: 0, restUntil: world.now + FOE_KITS[foe.kind].rest }); }
function foeBlow(world, foe) {
  const kit = FOE_KITS[foe.kind], gold = foe.state === 'gold', contact = foe.until;
  if (!gold && kit.charge) { foe.memo.touched = []; return start(world, foe, 'charge', foe.a, kit.charge.time); }
  const reach = gold ? TOGETHER.reach : kit.radius + (kit.reach ?? 41), half = gold ? rad(TOGETHER.arc) : 1.2;
  for (const hero of standing(world)) {
    const angle = angleTo(foe, hero);
    if (dist(foe, hero) <= reach + 6 && Math.abs(turn(foe.a, angle)) <= half) hurtHero(world, hero, { damage: gold ? TOGETHER.damage : foe.damage, push: gold ? 90 : 0, angle, foe, gold, contact });
  }
  cue(world, 'swing', foe, { a: foe.a, foe: foe.id });
  if (foe.state === 'wind' || foe.state === 'gold') rest(world, foe); // a parry has already put it into stun or broken
}
function foeRush(world, foe, dt) {
  const kit = FOE_KITS[foe.kind], bumped = walk(world, foe, Math.cos(foe.a) * kit.charge.speed * dt, Math.sin(foe.a) * kit.charge.speed * dt, kit.radius);
  for (const hero of standing(world)) if (!foe.memo.touched.includes(hero.slot) && dist(foe, hero) < kit.radius + HERO.radius + 8) { foe.memo.touched.push(hero.slot); hurtHero(world, hero, { damage: foe.damage, push: 40, angle: foe.a, foe }); }
  if (foe.state === 'charge' && (bumped || world.now >= foe.until)) rest(world, foe);
}
function foeFire(world, foe) {
  const kit = FOE_KITS[foe.kind], to = { x: foe.x + Math.cos(foe.a) * kit.range, y: foe.y + Math.sin(foe.a) * kit.range };
  addShot(world, 'ball', foe, to, (kit.range / kit.shot) * 1000, { blow: { damage: foe.damage, foe } });
  cue(world, 'shot', foe, { a: foe.a, foe: foe.id });
  rest(world, foe);
}
/** A golden swing was parried by one more hero */
function together(world, foe) {
  const need = foe.memo.guard, slots = foe.memo.together;
  if (foe.hp <= 0 || foe.state === 'broken' || slots.length < need) return;
  const ms = need > 1 ? TOGETHER.open : TOGETHER.openAlone;
  start(world, foe, 'broken', foe.a, ms);
  cue(world, 'broken', foe, { foe: foe.id });
  say(world, 'together', { slots: [...slots], ms });
  for (const slot of slots) if (need > 1) deed(world, world.heroes[slot], 'together');
}

// ------------------------------------------------------------------------------------------------------- zones, shots, things

/**
 * Area on the ground that fills up until `ms` from now. blow = what happens to heroes inside when it is full.
 * @param {{a?:number, len?:number, blow?:{damage:number, push?:number}|null, foes?:number, tag?:string}} opts foes = damage to foes inside
 */
export function addZone(world, kind, x, y, r, ms, { a = 0, len = 0, blow = null, foes = 0, tag = '' } = {}) {
  const zone = { id: (world.nextId = (world.nextId % 511) + 1) % 64, kind, x, y, r, a, len, at: world.now, until: world.now + ms, blow, foes, tag };
  world.zones.push(zone);
  return zone;
}
/** Straight or thrown flight from one point to another. kind of SHOTS, by = slot or NOBODY. blow lands on heroes near the end point (cabbage, bomb) or on the way (ball). */
export function addShot(world, kind, from, to, ms, { by = NOBODY, blow = null, thing = 0 } = {}) {
  const shot = { id: (world.nextId = (world.nextId % 511) + 1) % 128, kind, by, x: from.x, y: from.y, tx: to.x, ty: to.y, at: world.now, until: world.now + ms, blow, thing };
  world.shots.push(shot);
  return shot;
}
/** Letter, log, cart, scout, sheep ... `v` 0 to 1 */
export function addThing(world, kind, x, y, { v = 0, a = 0, tag = '' } = {}) {
  const used = new Set(world.things.map((t) => t.id));
  let id = 1;
  while (used.has(id)) id++;
  const thing = { id, kind, x, y, a, v, holder: NOBODY, tag, freeAt: world.now };
  world.things.push(thing);
  return thing;
}
export const thingOf = (world, id) => world.things.find((t) => t.id === id) ?? null;
export const removeThing = (world, thing) => { for (const h of world.heroes) if (h.carry === thing.id) h.carry = 0; world.things = world.things.filter((t) => t !== thing); };
export function giveThing(world, thing, hero) { dropThing(world, hero); thing.holder = hero.slot; hero.carry = thing.id; }
export function dropThing(world, hero) { const thing = thingOf(world, hero.carry); hero.carry = 0; if (thing) Object.assign(thing, { holder: NOBODY, x: hero.x, y: hero.y, freeAt: world.now + 400 }); return thing; }

/** Throw what the hero carries. A standing friend near the end of the flight catches it. */
export function throwThing(world, hero, angle) {
  const thing = thingOf(world, hero.carry);
  if (!thing) return null;
  let to = { x: hero.x + Math.cos(angle) * CARRY.throw, y: hero.y + Math.sin(angle) * CARRY.throw };
  const friend = standing(world).filter((h) => h !== hero && !h.carry && dist(h, to) < CARRY.snap * 2).sort((a, b) => dist(a, to) - dist(b, to))[0];
  if (friend) to = { x: friend.x, y: friend.y };
  dropThing(world, hero);
  thing.freeAt = world.now + CARRY.flight;
  setAct(world, hero, 'throw', 300);
  cue(world, 'throw', hero, { a: angle, who: hero.slot });
  return addShot(world, thing.kind === 'log' ? 'log' : 'letter', hero, to, CARRY.flight, { by: hero.slot, thing: thing.id });
}
function thrown(world, shot, hooks) {
  const thing = thingOf(world, shot.thing);
  if (!thing) return;
  thing.x = shot.tx; thing.y = shot.ty;
  const friend = standing(world).find((h) => h.slot !== shot.by && !h.carry && dist(h, thing) < CARRY.snap);
  if (!friend) return;
  giveThing(world, thing, friend);
  cue(world, 'catch', friend, { who: friend.slot });
  hooks.caught?.(world, thing, friend, world.heroes[shot.by]);
}

// ------------------------------------------------------------------------------------------------------------- hero buttons

/**
 * One press of a button, already cleaned. The host calls this for people and bots alike.
 * @param {{t:number, a:number, v:number}} press
 * @returns {boolean} accepted
 */
export function pressHero(world, hero, name, press) {
  const now = world.now, free = hero.until <= press.t || hero.act === 'idle' || hero.act === 'brace';
  if (!hero.on || hero.hp <= 0) return false;
  if (name === 'parry') {
    if (now < hero.parryWait || hero.stamina < COOP.parry.stamina) return false;
    spend(world, hero, COOP.parry.stamina);
    Object.assign(hero, { a: press.a, parryAt: press.t, parryWait: press.t + COOP.parry.again });
    setAct(world, hero, 'parry', COOP.parry.busy, press.t);
    return true;
  }
  if (name === 'dash') {
    if (now < hero.dashReady || hero.stamina < COOP.dash.stamina) return false;
    spend(world, hero, COOP.dash.stamina);
    Object.assign(hero, { dashReady: press.t + COOP.dash.cooldown, safeUntil: press.t + COOP.dash.safe });
    setAct(world, hero, 'dash', COOP.dash.time, press.t);
    cue(world, 'dash', hero, { a: press.a, who: hero.slot });
    return true;
  }
  if (!free) return false;
  if (name === 'toss') return !!throwThing(world, hero, press.a);
  if (name === 'strike') {
    const gap = press.t - hero.lastBeat, chain = gap < COOP.drop ? hero.beats % 3 : 0;
    const act = now < hero.counterUntil ? 'counter' : ['strike1', 'strike2', 'finisher'][chain], move = COOP[act];
    if (hero.stamina < move.stamina) return false;
    spend(world, hero, move.stamina);
    Object.assign(hero, { a: press.a, contact: press.t + move.contact, struck: false, beats: act === 'counter' ? 0 : chain + 1, lastBeat: press.t, counterUntil: 0 });
    setAct(world, hero, act, move.busy, press.t);
    cue(world, 'swing', hero, { a: press.a, who: hero.slot, p: chain });
    return true;
  }
  if (name === 'weapon') {
    const kit = WEAPON_KITS[hero.weapon];
    if (now < hero.reloadAt || hero.stamina < COOP.weapon.stamina) return false;
    spend(world, hero, COOP.weapon.stamina);
    Object.assign(hero, { a: press.a, contact: press.t + COOP.weapon.contact, struck: false, reloadAt: press.t + kit.reload });
    setAct(world, hero, 'weapon', COOP.weapon.busy, press.t);
    return true;
  }
  if (name === 'rally' && hero.rally >= COOP.rally.cost) {
    hero.rally = 0;
    hero.safeUntil = now + COOP.rally.safe;
    setAct(world, hero, 'rally', COOP.rally.busy);
    cue(world, 'rally', hero, { who: hero.slot });
    for (const foe of world.foes) if (dist(foe, hero) < COOP.rally.radius) hurtFoe(world, foe, { damage: COOP.rally.damage, stun: COOP.rally.stun, angle: angleTo(hero, foe), by: hero.slot, how: 'rally' });
    heal(world, hero, COOP.rally.heal);
    return true;
  }
  return false; // link (Kolo, Boost): package core
}
function spend(world, hero, amount) { hero.stamina -= amount; hero.restAt = world.now + HERO.staminaRest; }
function land(world, hero) {
  hero.struck = true;
  const weapon = hero.act === 'weapon', kit = WEAPON_KITS[hero.weapon], move = weapon ? { damage: kit.damage, reach: kit.reach, arc: kit.arc ?? 12, push: 60, stun: 0 } : COOP[hero.act];
  if (!move) return;
  if (weapon) cue(world, kit.kind === 'sweep' ? 'sweep' : 'shot', hero, { a: hero.a, who: hero.slot, p: hero.path });
  for (const foe of world.foes) {
    if (foe.hp <= 0 || dist(foe, hero) > move.reach + FOE_KITS[foe.kind].radius) continue;
    const angle = angleTo(hero, foe);
    if (Math.abs(turn(hero.a, angle)) > rad(move.arc)) continue;
    hurtFoe(world, foe, { damage: move.damage, angle, push: move.push, stun: move.stun, by: hero.slot, how: hero.act });
  }
}

// -------------------------------------------------------------------------------------------------------------------- step

/**
 * One tick. Everything a mission or a brain wants to do happens in the hooks.
 * @param {World} world
 * @param {number} dt  seconds
 * @param {{ think?: (world:World, foe:Foe, dt:number)=>void, beaten?: (world:World, foe:Foe, by:number, how:string)=>void, full?: (world:World, zone:object)=>void, landed?: (world:World, shot:object)=>void, caught?: (world:World, thing:object, hero:Hero, from:Hero)=>void,
 *   out?: (world:World, hero:Hero, how:'edge'|'health'|'time', by:number)=>void }} hooks
 *   think: decide for one foe, called every CROWD.think ms per foe. beaten: a foe is out. full: a zone reached its end. landed: a flight ended. caught: a friend caught a throw.
 *   out: a hero's down time ran out, or in Megdan left the ring / lost all health.
 */
export function stepWorld(world, dt, hooks = {}) {
  const now = world.now;
  world.beaten = (foe, by, how) => hooks.beaten?.(world, foe, by, how);
  for (const hero of world.heroes) if (hero.on) stepHero(world, hero, dt, hooks);
  for (const foe of world.foes) stepFoe(world, foe, dt, hooks);
  for (const zone of world.zones) if (now >= zone.until && !zone.done) {
    zone.done = true;
    if (zone.blow) for (const h of standing(world)) if (dist(h, zone) <= zone.r) hurtHero(world, h, { damage: zone.blow.damage, push: zone.blow.push, angle: angleTo(zone, h), parry: false });
    if (zone.foes) for (const f of world.foes) if (dist(f, zone) <= zone.r) hurtFoe(world, f, { damage: zone.foes, angle: angleTo(zone, f), how: 'bomb' });
    hooks.full?.(world, zone);
  }
  for (const shot of world.shots) {
    if (shot.done) continue;
    if (shot.blow && shot.kind === 'ball') {
      const k = Math.min(1, (now - shot.at) / (shot.until - shot.at)), at = { x: shot.x + (shot.tx - shot.x) * k, y: shot.y + (shot.ty - shot.y) * k };
      const hero = standing(world).find((h) => dist(h, at) < HERO.radius + 6);
      if (hero) { shot.done = true; hurtHero(world, hero, { ...shot.blow, angle: angleTo(shot, { x: shot.tx, y: shot.ty }) }); }
    }
    if (now >= shot.until) { shot.done = true; if (shot.thing) thrown(world, shot, hooks); hooks.landed?.(world, shot); }
  }
  world.zones = world.zones.filter((z) => !z.done);
  world.shots = world.shots.filter((s) => !s.done);
  world.foes = world.foes.filter((f) => f.hp > 0);
  delete world.beaten;
}
function stepHero(world, hero, dt, hooks) {
  const now = world.now, input = hero.input;
  if (hero.act === 'away' || hero.act === 'hay') return;
  hero.pending = hero.pending.filter((hit) => { if (input.t < hit.contact && now < hit.contact + NET.hold) return true; settle(world, hero, hit); return false; });
  if (hero.downUntil) {
    const helper = standing(world).find((h) => h !== hero && dist(h, hero) < DOWN.reach && !h.until);
    hero.aid = Math.max(0, Math.min(1, hero.aid + (helper ? dt / (DOWN.revive / 1000) : -dt)));
    if (hero.aid >= 1) { deed(world, helper, 'revive'); reviveHero(world, hero, DOWN.hp, helper.slot); }
    else if (now > hero.downUntil && !hero.aid) hooks.out?.(world, hero, 'time', NOBODY);
  }
  if (now >= hero.restAt) hero.stamina = Math.min(100, hero.stamina + HERO.staminaRate * dt);
  if (!hero.struck && now >= hero.contact) land(world, hero);
  if (hero.until && now >= hero.until) setAct(world, hero, hero.downUntil ? 'down' : 'idle');
  if (hero.act === 'idle' && input.h & HELD.guard && now - hero.parryAt > COOP.brace.hold) setAct(world, hero, 'brace');
  if (hero.act === 'brace' && !(input.h & HELD.guard)) setAct(world, hero, 'idle');
  if (hero.act === 'idle' || hero.act === 'brace') hero.a = input.a;
  // People move themselves in their own browser and report the position (src/net checks it). Everybody else is moved here.
  if (!hero.self) {
    const v = heroSpeed(world, hero);
    walk(world, hero, v.x * dt, v.y * dt, HERO.radius);
    hero.vx = v.x; hero.vy = v.y;
  }
  const thing = hero.carry ? thingOf(world, hero.carry) : null;
  if (thing) { thing.x = hero.x; thing.y = hero.y; }
}
/** Wanted velocity from stick and act. The same function moves the own hero in the player's browser. */
export function heroSpeed(world, hero) {
  const now = world.now, input = hero.input, kit = HERO_KITS[hero.hero];
  if (hero.act === 'dash') {
    const s = COOP.dash.speed + COOP.dash.extra * Math.sin(Math.PI * Math.min(1, (now - hero.at) / COOP.dash.time)), m = Math.hypot(input.x, input.y);
    const a = m > 0.2 ? Math.atan2(input.y, input.x) : hero.a;
    return { x: Math.cos(a) * s, y: Math.sin(a) * s };
  }
  const slow = hero.downUntil ? DOWN.crawl / kit.speed : ['stagger', 'tumble', 'stunned', 'dizzy', 'lift'].includes(hero.act) ? 0 : ['parry', 'brace', 'link'].includes(hero.act) ? HERO.whileGuarding : hero.until > now ? HERO.whileStriking : 1;
  const s = kit.speed * world.mods.speed * slow * (hero.carry ? kit.carry ?? HERO.whileCarrying : 1);
  return { x: input.x * s, y: input.y * s };
}
function stepFoe(world, foe, dt, hooks) {
  const now = world.now;
  if (foe.hp <= 0) return;
  if (foe.state === 'charge') return foeRush(world, foe, dt);
  if (now >= foe.until) {
    if (foe.state === 'stun' || foe.state === 'broken') Object.assign(foe, { state: 'walk', at: now, until: 0 });
    else if (foe.state === 'wind' || foe.state === 'gold') foeBlow(world, foe);
    else if (foe.state === 'aim') foeFire(world, foe);
    else if (foe.state === 'cast') rest(world, foe);
  }
  if (foe.state !== 'walk') return;
  if (now >= (foe.thinkAt ?? 0)) { foe.thinkAt = now + CROWD.think; hooks.think?.(world, foe, CROWD.think / 1000); }
  if (foe.state !== 'walk') return;
  const to = foe.goal;
  if (!to) return;
  const d = dist(foe, to);
  if (d < 4) return;
  foe.a = angleTo(foe, to);
  let x = Math.cos(foe.a), y = Math.sin(foe.a);
  for (const other of world.foes) if (other !== foe) { const dx = foe.x - other.x, dy = foe.y - other.y, d2 = dx * dx + dy * dy; if (d2 < 900 && d2 > 0.01) { x += (dx / Math.sqrt(d2)) * 0.6; y += (dy / Math.sqrt(d2)) * 0.6; } }
  walk(world, foe, x * foe.speed * dt, y * foe.speed * dt, FOE_KITS[foe.kind].radius);
}
export { TAU, dist, angleTo, turn };
