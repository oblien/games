// How heroes move: stick, brake, ice, mud, springs, dash, pushes and flights. The host and every player's prediction run this same file.
import { HERO, COOP, DOWN, ZONE, WEATHER, CARRY } from '../data/tune.js';
import { walk, mapOf, mudOf, mudFactor, placeHero, setAct, radiusOf } from './base.js';
import { runSpeed, kitOf } from './power.js';
import { isGhost, hooksOf } from './live.js';

export const SWINGS = new Set(['strike1', 'strike2', 'finisher', 'counter', 'weapon', 'rally', 'throw']);
const GUARDS = new Set(['parry', 'brace', 'link']);
const STILL = new Set(['tumble', 'stunned', 'dizzy', 'teeter', 'hay', 'away', 'fly', 'kolo']);
/** Acts in which the rules own the body. The player's own position counts again afterwards. */
export const DRIVEN = new Set(['tumble', 'fly', 'kolo', 'teeter', 'hay', 'away']);

/** Factor of the ground under a hero. Sets hero.slow for the picture. */
export function footing(world, hero) {
  let f = 1;
  const map = mapOf(world);
  if (map) {
    for (const z of map.zones) if ((hero.x - z.x) ** 2 + (hero.y - z.y) ** 2 < z.r * z.r) { if (z.kind === 'bog') f *= ZONE.bog.speed; else if (z.kind === 'embers') f *= ZONE.embers.speed; }
    if (map.weather === 'rain') for (const m of mudOf(world.place)) if ((hero.x - m.x) ** 2 + (hero.y - m.y) ** 2 < m.r * m.r) { f *= mudFactor; break; }
  }
  hero.slow = f < 0.99;
  return f;
}
const gripAt = (world, hero) => { for (const z of world.zones) if (z.kind === 'ice' && (hero.x - z.x) ** 2 + (hero.y - z.y) ** 2 < z.r * z.r) return Math.min(0.25, world.grip); return world.grip; };

/** Wanted velocity from stick and act. The same function moves the own hero in the player's browser. */
export function heroSpeed(world, hero) {
  const now = world.now, input = hero.input;
  if (hero.act === 'dash') {
    const s = dashSpeed(world, (now - hero.at) / COOP.dash.time);
    return { x: Math.cos(hero.dashA) * s, y: Math.sin(hero.dashA) * s };
  }
  if (STILL.has(hero.act)) return { x: 0, y: 0 };
  let s = DOWN.crawl;
  if (!hero.downUntil && hero.act !== 'down') {
    s = runSpeed(world, hero) * footing(world, hero);
    if (GUARDS.has(hero.act)) s *= HERO.whileGuarding;
    else if (hero.act === 'stagger') s *= 0.5;
    else if (hero.until > now && SWINGS.has(hero.act)) s *= hero.struck || now >= hero.contact ? HERO.whileRecovering : HERO.whileStriking;
    if (hero.carry) s *= kitOf(hero).carry ?? HERO.whileCarrying;
    if (now < hero.fastUntil) s *= hero.fast;
  }
  return { x: input.x * s, y: input.y * s };
}
const dashSpeed = (world, share) => (COOP.dash.speed + COOP.dash.extra * Math.sin(Math.PI * Math.min(1, Math.max(0, share)))) * (world.weather === 'snow' ? WEATHER.snow.dash : 1);
/** Ground a dash covers, for the host's speed check */
export const dashLength = (world) => ((COOP.dash.speed + (COOP.dash.extra * 2) / Math.PI) * COOP.dash.time * (world.weather === 'snow' ? WEATHER.snow.dash : 1)) / 1000;

/** Bots, tests and prediction: one step of walking or dashing */
export function moveHero(world, hero, dt) {
  const v = heroSpeed(world, hero);
  if (hero.act === 'dash') { hero.vx = v.x; hero.vy = v.y; }
  else {
    const grip = gripAt(world, hero), k = 1 - Math.exp(-(Math.hypot(hero.input.x, hero.input.y) > 0.1 ? HERO.accelerate : HERO.brake) * grip * dt);
    hero.vx += (v.x - hero.vx) * k; hero.vy += (v.y - hero.vy) * k;
    if (Math.abs(hero.vx) + Math.abs(hero.vy) < 0.5 && !v.x && !v.y) hero.vx = hero.vy = 0;
  }
  if (!hero.vx && !hero.vy) return;
  const wasIn = world.ring && inRing(world.ring, hero);
  walk(world, hero, hero.vx * dt, hero.vy * dt, radiusOf(world));
  // Nobody strolls over the lip by accident. A dash, a push, a run-up or ice carries you across.
  if (wasIn && hero.act !== 'dash' && world.grip > 0.9 && Math.hypot(hero.vx, hero.vy) < 250) keepIn(world.ring, hero, 1);
}

// ------------------------------------------------------------------------------------------------------------------- Megdan floor

/** Distance to the edge: positive inside, negative outside */
export const toEdge = (ring, p) => (ring.shape === 'box' ? Math.min(ring.w / 2 - Math.abs(p.x - ring.x), ring.h / 2 - Math.abs(p.y - ring.y)) : ring.r - Math.hypot(p.x - ring.x, p.y - ring.y));
export const inRing = (ring, p) => toEdge(ring, p) >= 0;
export function keepIn(ring, p, pad) {
  if (ring.shape === 'box') {
    const w = ring.w / 2 - pad, h = ring.h / 2 - pad;
    p.x = Math.max(ring.x - w, Math.min(ring.x + w, p.x)); p.y = Math.max(ring.y - h, Math.min(ring.y + h, p.y));
    return;
  }
  const x = p.x - ring.x, y = p.y - ring.y, d = Math.hypot(x, y), r = ring.r - pad;
  if (d > r) { p.x = ring.x + (x / d) * r; p.y = ring.y + (y / d) * r; }
}
/** Direction out of the ring at the nearest edge */
export function outward(ring, p) {
  if (ring.shape === 'box' && ring.w / 2 - Math.abs(p.x - ring.x) > ring.h / 2 - Math.abs(p.y - ring.y)) return p.y < ring.y ? -Math.PI / 2 : Math.PI / 2;
  if (ring.shape === 'box') return p.x < ring.x ? Math.PI : 0;
  return Math.atan2(p.y - ring.y, p.x - ring.x);
}

// ----------------------------------------------------------------------------------------------------------------- pushes, flights

const ease = (act, k) => (act === 'fly' ? k : 1 - (1 - k) * (1 - k));
/**
 * Knock back over a distance. The rules own the body until it is over, the player's own position counts again afterwards.
 * Direction and distance travel in the snapshot, so the pushed player's own screen shows the same slide on the same clock.
 */
export function pushHero(world, hero, angle, distance, ms = HERO.tumble) {
  slideHero(world, hero, 'tumble', angle, distance, ms);
  hero.a = angle + Math.PI; // facing the one who did it
}
export function flyHero(world, hero, angle, distance, ms, at = world.now) {
  slideHero(world, hero, 'fly', angle, distance, ms, at);
  hero.a = angle;
}
function slideHero(world, hero, act, angle, distance, ms, at = world.now) {
  Object.assign(hero, { slide: { a: angle, d: distance, at, ms, done: 0 }, struck: true, queue: null, vx: 0, vy: 0, q: (hero.q + 1) % 16 });
  setAct(world, hero, act, ms, at);
}
/** Moves a pushed or thrown body. Returns true on the step it comes to rest. */
export function slideStep(world, hero) {
  const s = hero.slide;
  if (!s) return false;
  const k = Math.min(1, Math.max(0, (world.now - s.at) / s.ms)), share = ease(hero.act, k), d = s.d * (share - s.done);
  s.done = share;
  if (hero.act === 'fly') {
    hero.x += Math.cos(s.a) * d; hero.y += Math.sin(s.a) * d;
    if (!world.ring) { hero.x = Math.max(-world.half.x, Math.min(world.half.x, hero.x)); hero.y = Math.max(-world.half.y, Math.min(world.half.y, hero.y)); }
  } else walk(world, hero, Math.cos(s.a) * d, Math.sin(s.a) * d, radiusOf(world));
  if (k < 1) return false;
  hero.slide = null;
  hero.ownFrom = Math.max(hero.ownFrom, s.at + s.ms);
  if (hero.act === 'fly') walk(world, hero, 0, 0, radiusOf(world));
  return true;
}
/** Friends bump each other with big swings. Moves the body, never cancels what it is doing. */
export function shoveHero(world, hero, angle, distance) {
  if (isGhost(world) || DRIVEN.has(hero.act) || world.now < (hero.timers.shove ?? 0)) return false;
  hero.timers.shove = world.now + 900;
  if (hero.self) { walk(world, hero, Math.cos(angle) * distance, Math.sin(angle) * distance, HERO.radius); hero.q = (hero.q + 1) % 16; }
  else { hero.vx += Math.cos(angle) * distance * HERO.accelerate; hero.vy += Math.sin(angle) * distance * HERO.accelerate; }
  return true;
}
export function speedUp(world, hero, factor, ms) {
  if (world.now < hero.fastUntil && hero.fast > factor) return;
  hero.fast = factor; hero.fastUntil = world.now + ms;
}
/** Springs heal whoever stands in them */
export function springs(world, hero, heal) {
  const map = mapOf(world);
  if (!map?.zones.length || hero.hp >= hero.hpMax || world.now < (hero.timers.spring ?? 0)) return;
  for (const z of map.zones) if (z.kind === 'spring' && (hero.x - z.x) ** 2 + (hero.y - z.y) ** 2 < z.r * z.r) { hero.timers.spring = world.now + ZONE.spring.every; heal(world, hero, ZONE.spring.heal); hooksOf(world).spring?.(world, hero); return; }
}
export { placeHero, CARRY };
