// World state, space, finding and telling. Everything else in this folder builds on it. Plain JSON, no DOM, no Date, no Math.random.
import { createRng } from '../../../../shared/rng.js';
import { MAPS, HALF } from '../data/maps.js';
import { CAMP, RINGS } from '../data/places.js';
import { HERO, RALLY, SCALE, DIFFICULTY, SABRE, WEATHER } from '../data/tune.js';
import { ARENAS, TWISTS, GLORY } from '../data/content.js';
import { SLOTS, NOBODY, NEUTRAL, openPlace, emptyCrew } from '../protocol.js';
import { refit } from './power.js';

const NEVER = -1e9;

export function createWorld({ seed = 1, now = 0 } = {}) {
  return {
    now, seed, dice: seed >>> 0, place: 'camp', weather: 'clear', half: { ...CAMP.half }, ring: null, pvp: false,
    heroes: Array.from({ length: SLOTS }, (_, slot) => createHero(slot)),
    foes: [], shots: [], zones: [], things: [], kolos: [], boss: 0, bar: 0, dawn: 0, grip: 1,
    twist: '', mods: { size: 1, reach: 1, speed: 1 },
    run: null, goal: null, megdan: null, cues: [], said: [], nextId: 1, cueId: 0, shotId: 0, zoneId: 0, beatenCount: 0, lastAt: NEVER,
  };
}
export function createHero(slot) {
  return {
    ...emptyCrew(), slot, on: false, x: 0, y: 0, vx: 0, vy: 0, a: 0, act: 'idle', at: 0, until: 0,
    freeAt: 0, queue: null, // when the next press may begin, and a press that came a moment too early
    contact: 0, struck: true, lag: 0, beats: 0, lastBeat: NEVER, lastLand: NEVER, onBeat: false, // lag: how far the picture of the attacker is behind, ms
    parryAt: NEVER, parryA: 0, parryWait: 0, paidAt: NEVER, counterUntil: 0, dashReady: 0, dashA: 0, reloadAt: 0, restAt: 0, second: 0,
    hp: 100, stamina: 100, rally: RALLY.start, q: 0, safeFrom: 0, safeUntil: 0, downUntil: 0, downs: 0, aid: 0, carry: 0,
    slide: null, ownFrom: 0, // a push or flight the rules carry out, and from when on the player's own position counts again
    fastUntil: 0, fast: 1, slow: false, shieldHp: 0, shieldUntil: 0, freshUntil: 0, tripAt: NEVER, hopAt: 0,
    self: false, remote: false, auto: false, input: { ...NEUTRAL }, trail: [], pending: [], deeds: {}, streak: 0, inatSeen: 0, might: 1,
    timers: {}, // gifts and passives: name -> ms when it is ready again
    teetered: 0, tossAt: 0, hitBy: NOBODY, hitAt: NEVER,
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
  Object.assign(world, { place, foes: [], shots: [], zones: [], things: [], kolos: [], boss: 0, bar: 0, ring: null, pvp: kind === 'ring', grip: 1, weather: kind === 'map' ? MAPS[id].weather : 'clear' });
  if (kind === 'map') world.half = { ...HALF };
  else if (kind === 'ring') {
    const arena = ARENAS[id];
    world.half = { x: 600, y: 600 };
    world.ring = { shape: arena.shape, x: 0, y: 0, r: 280, w: arena.w ?? 0, h: arena.h ?? 0, hot: false, fall: arena.fall };
  } else world.half = { ...CAMP.half };
  setTwist(world);
  for (const h of world.heroes) {
    const spot = spots[h.slot] ?? CAMP.spots[h.slot];
    placeHero(world, h, spot.x, spot.y, spot.a ?? 0);
    refit(world, h);
    freshBody(world, h);
  }
}
/** Full health, no act, no cooldown, nothing pending. The slot keeps gifts, rally and Glory. */
export function freshBody(world, h) {
  Object.assign(h, {
    act: 'idle', at: world.now, until: 0, freeAt: 0, queue: null, struck: true, beats: 0, lastBeat: NEVER, lastLand: NEVER, parryAt: NEVER, parryWait: 0, counterUntil: 0, dashReady: 0, reloadAt: 0, second: 0,
    downUntil: 0, downs: 0, aid: 0, carry: 0, pending: [], slide: null, trail: [], hp: h.hpMax, stamina: 100, safeFrom: world.now - 1000, safeUntil: world.now + 1000, fastUntil: 0, shieldHp: 0, streak: 0, timers: {}, teetered: 0, hitBy: NOBODY, hitAt: NEVER,
  });
}
/** Rules of a Megdan round that also change movement and reach. Host and prediction call it with the same id. */
export function setTwist(world, id = '') {
  const t = TWISTS[id] ?? {};
  world.twist = TWISTS[id] ? id : '';
  world.grip = t.grip ?? ARENAS[openPlace(world.place).id]?.grip ?? 1;
  world.mods = { size: t.size ?? 1, reach: t.reach ?? 1, speed: t.speed ?? 1 };
}

// ------------------------------------------------------------------------------------------------------------------ space

/** Colliders of a place in cells of 128 u, so 64 soldiers do not test every hut of the map. */
const grounds = new Map(), CELL = 128, COLS = 20, ROWS = 14;
const cellOf = (x, y) => Math.max(0, Math.min(COLS - 1, Math.floor(x / CELL) + COLS / 2)) + COLS * Math.max(0, Math.min(ROWS - 1, Math.floor(y / CELL) + ROWS / 2));
function groundOf(place) {
  let g = grounds.get(place);
  if (g) return g;
  const p = openPlace(place), rocks = p.kind === 'map' ? MAPS[p.id].rocks : p.kind === 'ring' ? RINGS[p.id].rocks : CAMP.rocks;
  const cells = Array.from({ length: COLS * ROWS }, () => []);
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
    const x0 = (c - COLS / 2) * CELL, y0 = (r - ROWS / 2) * CELL;
    for (const rock of rocks) { const dx = Math.max(x0 - rock.x, 0, rock.x - x0 - CELL), dy = Math.max(y0 - rock.y, 0, rock.y - y0 - CELL), need = rock.r + 40; if (dx * dx + dy * dy < need * need) cells[c + COLS * r].push(rock); }
  }
  grounds.set(place, (g = { rocks, cells, map: p.kind === 'map' ? MAPS[p.id] : null }));
  return g;
}
/** Solid circles of the current place */
export const rocksOf = (world) => groundOf(world.place).rocks;
/** Map record of a mission place, null in camp and Megdan */
export const mapOf = (world) => groundOf(world.place).map;
/** Move a body and slide along colliders and borders. Returns true when something was hit. */
export function walk(world, body, dx, dy, radius) {
  const far = Math.max(Math.abs(dx), Math.abs(dy));
  if (far > 40) { // a long push must not jump over a post
    const n = Math.ceil(far / 30);
    let hit = false;
    for (let i = 0; i < n; i++) hit = walk(world, body, dx / n, dy / n, radius) || hit;
    return hit;
  }
  body.x += dx; body.y += dy;
  let bumped = false;
  const ground = groundOf(world.place);
  for (const rock of radius > 40 ? ground.rocks : ground.cells[cellOf(body.x, body.y)]) {
    const x = body.x - rock.x, y = body.y - rock.y, need = rock.r + radius, d2 = x * x + y * y;
    if (d2 >= need * need) continue;
    const d = Math.sqrt(d2) || 1;
    body.x = rock.x + (x / d) * need; body.y = rock.y + (y / d) * need;
    bumped = true;
  }
  if (world.ring) return bumped; // no wall around a Megdan floor: that is the point
  const x = Math.max(-world.half.x, Math.min(world.half.x, body.x)), y = Math.max(-world.half.y, Math.min(world.half.y, body.y));
  if (x !== body.x || y !== body.y) bumped = true;
  body.x = x; body.y = y;
  return bumped;
}
/** Is this point free for a body? */
export const isFree = (world, x, y, radius = 14) => Math.abs(x) <= world.half.x && Math.abs(y) <= world.half.y && !groundOf(world.place).rocks.some((r) => (r.x - x) ** 2 + (r.y - y) ** 2 < (r.r + radius) ** 2);
/** How far a straight shot flies before a wall stops it */
export function clearWay(world, x, y, a, far) {
  const cx = Math.cos(a), cy = Math.sin(a);
  let best = far;
  for (const rock of rocksOf(world)) {
    if (rock.kind === 'fire' || rock.kind === 'logs') continue; // low things
    const dx = rock.x - x, dy = rock.y - y, along = dx * cx + dy * cy, r = rock.r * 0.86;
    if (along < 0 || along > best + r) continue;
    const off2 = dx * dx + dy * dy - along * along;
    if (off2 >= r * r) continue;
    const hit = along - Math.sqrt(r * r - off2);
    if (hit > 10 && hit < best) best = hit; // standing at the wall and shooting along it is fine
  }
  return best;
}
/**
 * Muddy spots on rainy maps, WEATHER.rain.mud slows heroes in them. Fixed per map: along the roads, never on a stop.
 * Pure data, so the picture may read it too.
 */
const muds = new Map();
export function mudOf(place) {
  let out = muds.get(place);
  if (out) return out;
  const map = groundOf(place).map;
  out = [];
  if (map?.weather === 'rain') {
    const rng = createRng(9000 + map.id);
    for (const road of map.roads) for (let i = 1; i < road.length; i++) {
      const a = road[i - 1], b = road[i], n = Math.floor(Math.hypot(b.x - a.x, b.y - a.y) / 230);
      for (let k = 0; k < n; k++) {
        const t = (k + 0.3 + rng() * 0.4) / n, m = { x: a.x + (b.x - a.x) * t + rng.range(-16, 16), y: a.y + (b.y - a.y) * t + rng.range(-16, 16), r: rng.range(30, 44) };
        if (Math.abs(m.x) < 900 && Math.abs(m.y) < 610 && ![map.start, map.exit, ...map.stops].some((s) => Math.hypot(s.x - m.x, s.y - m.y) < 105) && !out.some((o) => Math.hypot(o.x - m.x, o.y - m.y) < 120) && out.length < 14) out.push(m);
      }
    }
  }
  muds.set(place, out);
  return out;
}
export const mudFactor = WEATHER.rain.mud;

// -------------------------------------------------------------------------------------------------------- finding and telling

export const crew = (world) => world.heroes.filter((h) => h.on);
export const stands = (h) => h.on && h.hp > 0 && h.act !== 'away' && h.act !== 'hay';
/** Heroes that stand and are on the field */
export const standing = (world) => world.heroes.filter(stands);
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
/** Glory and award counters. deed = key of GLORY or only a counter name. The holder of the Golden Sabre earns more. */
export function deed(world, hero, name, n = 1) {
  hero.deeds[name] = (hero.deeds[name] ?? 0) + n;
  if (GLORY[name]) glory(world, hero, GLORY[name] * n);
}
export const glory = (world, hero, amount) => { hero.glory += amount * (world.run && world.run.sabre === hero.slot ? SABRE.glory : 1); };

/** Safe from `from` on for `ms`. A dash that began after a blow does not undo it. */
export function protect(hero, from, ms) {
  if (hero.safeUntil < from) hero.safeFrom = from;
  hero.safeUntil = Math.max(hero.safeUntil, from + ms);
}
/** Starts an act. ms = length, 0 = open end. freeAt = when the next press may begin. */
export function setAct(world, hero, act, ms = 0, at = world.now) {
  Object.assign(hero, { act, at, until: ms ? at + ms : 0, freeAt: ms ? at + ms : 0 });
}
/** Teleport. The player's own screen follows because q changes. */
export function placeHero(world, hero, x, y, a = hero.a) {
  Object.assign(hero, { x, y, a, vx: 0, vy: 0, slide: null, trail: [], ownFrom: world.now, q: (hero.q + 1) % 16 });
}
export const radiusOf = (world) => HERO.radius * world.mods.size;
