// What all mission scripts share. A script is { begin, enter, step, targets, tasks, recover? }:
//   begin   fills world.goal once        enter  creates the things on the field, also after load
//   step    every tick, returns 'won', 'lost' (one candle) or nothing
//   targets what everybody sees          tasks  what a bot friend may do about it
import { NOBODY, angleTo, dist, turn } from '../../protocol.js';
import { MAPS } from '../../data/maps.js';
import { CANDLES, COOP, RALLY, rad } from '../../data/tune.js';
import { WEAPON_KITS } from '../../data/content.js';
import { charge, crew, cue, deed, giveThing, placeHero, reviveHero, say, setAct, standing } from '../../sim/index.js';
import { freeNear } from '../ground.js';
import { offer } from '../gifts.js';

export const mapOf = (world) => MAPS[world.run.road[world.run.leg]];
export const inRing = (world, at, r) => standing(world).filter((h) => dist(h, at) < r && h.act !== 'fly' && h.act !== 'tumble');
export const foesIn = (world, at, r) => world.foes.reduce((n, f) => n + (f.hp > 0 && f.kind !== 'shadow' && dist(f, at) < r ? 1 : 0), 0);
/** Clock for the screen. Rounded, so that shared state does not change every tick. */
export const clockTo = (world, ms) => Math.round((world.now + ms) / 200) * 200;
/** Share for a target ring in steps of a tenth */
export const tenth = (v) => Math.round(Math.max(0, Math.min(1, v)) * 10) / 10;

/** New line on screen */
export function line(world, text, { n = 0, of = 0, until = 0 } = {}) { const g = world.goal; Object.assign(g, { step: g.step + 1, text, n, of, until }); }
/** An objective is done: checkpoint, rally for everybody, carried friends come back, second one brings a gift. */
export function done(world, at, text = world.goal.text) {
  const goal = world.goal;
  goal.base = { x: Math.round(at.x), y: Math.round(at.y) };
  goal.marks++;
  for (const h of crew(world)) charge(h, RALLY.objective);
  say(world, 'goal', { text, n: goal.n, of: goal.of, x: goal.base.x, y: goal.base.y });
  for (const h of crew(world)) if (h.act === 'away') comeBack(world, h);
  if (goal.marks === 2 && !goal.gift) { goal.gift = 1; offer(world); }
  goal.keep = true; // flow saves a checkpoint
}
/** Somebody was carried off and returns beside a friend, or at the last checkpoint. */
export function comeBack(world, hero, hp = 60) {
  const goal = world.goal, friend = standing(world).filter((h) => h !== hero).sort((a, b) => (a.bot ? 1 : 0) - (b.bot ? 1 : 0))[0] ?? goal?.base ?? hero;
  const p = freeNear(world, friend.x + 34 * (hero.slot % 2 ? 1 : -1), friend.y + 26);
  if (goal?.away) delete goal.away[hero.slot];
  setAct(world, hero, 'idle');
  hero.downUntil = 0;
  placeHero(world, hero, p.x, p.y);
  reviveHero(world, hero, hp);
}
/** A free hero who walks over a thing takes it. */
export function pickUp(world, thing, reach = 32) {
  if (thing.holder !== NOBODY || thing.freeAt > world.now || world.shots.some((s) => s.thing === thing.id)) return null;
  let best = null, d = reach;
  for (const h of standing(world)) if (!h.carry && !['fly', 'kolo', 'tumble', 'link'].includes(h.act) && dist(h, thing) < d) { d = dist(h, thing); best = h; }
  if (!best) return null;
  giveThing(world, thing, best);
  cue(world, 'pick', best, { who: best.slot });
  return best;
}
const BLOWS = ['strike1', 'strike2', 'finisher', 'counter', 'weapon', 'rally'];
/** Blades against wood: which heroes hit a solid thing in this step? Calls back once per swing. */
export function chops(world, at, radius, hit) {
  const goal = world.goal, seen = (goal.swings ??= {});
  for (const h of standing(world)) {
    if (!BLOWS.includes(h.act)) continue;
    const move = COOP[h.act] ?? COOP.strike1, contact = h.at + move.contact, key = h.slot + ':' + Math.round(at.x);
    if (world.now < contact || world.now > contact + 160 || seen[key] === Math.round(h.at)) continue;
    const reach = h.act === 'weapon' ? WEAPON_KITS[h.weapon].reach : h.act === 'rally' ? COOP.rally.radius : move.reach;
    if (dist(h, at) > reach + radius || (h.act !== 'rally' && dist(h, at) > radius + 20 && Math.abs(turn(h.a, angleTo(h, at))) > rad(h.act === 'weapon' ? 40 : move.arc))) continue;
    seen[key] = Math.round(h.at);
    hit(h, h.act === 'weapon' ? 34 : move.damage);
  }
}
/** Fresh strikes near a place, for the pulse of a Heave. Calls back once per press with the time of the press. */
export function pulls(world, at, radius, hit) {
  const seen = (world.goal.presses ??= {});
  for (const h of standing(world)) if ((h.act.startsWith('strike') || h.act === 'finisher' || h.act === 'counter') && dist(h, at) < radius && seen[h.slot] !== Math.round(h.at)) { seen[h.slot] = Math.round(h.at); hit(h, h.at); }
}
/** Jela's rally mends flag, cart and fire. True once per rally. */
export function balm(world, at) {
  const seen = (world.goal.balms ??= {});
  for (const h of standing(world)) if (h.act === 'rally' && h.hero === 'jela' && dist(h, at) < COOP.rally.radius && seen[h.slot] !== Math.round(h.at)) { seen[h.slot] = Math.round(h.at); return true; }
  return false;
}
/** The hidden seal: a candle, full rallies, 12 Glory for the finder. */
export function seal(world, dt) {
  const goal = world.goal, at = mapOf(world).seal;
  if (goal.seal >= 1) return;
  const finder = inRing(world, at, 44)[0];
  goal.seal = finder ? Math.min(1, goal.seal + dt / 0.8) : 0;
  if (goal.seal < 1) return;
  world.run.candles = Math.min(CANDLES.max, world.run.candles + 1);
  for (const h of crew(world)) charge(h, 100);
  deed(world, finder, 'seal');
  cue(world, 'pick', finder, { who: finder.slot, p: 1 });
  say(world, 'seal', { slot: finder.slot, x: at.x, y: at.y });
}
/** Middle of the company */
export function middle(world) { const list = standing(world), n = list.length || 1; return list.length ? { x: list.reduce((s, h) => s + h.x, 0) / n, y: list.reduce((s, h) => s + h.y, 0) / n } : world.goal.base; }
