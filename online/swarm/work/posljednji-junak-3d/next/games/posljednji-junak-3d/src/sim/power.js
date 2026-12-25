// Numbers of one hero right now: hero kit, gifts, Golden Sabre, Inat, embers, Last Hero and place put together.
import { HERO, COOP, DUEL, INAT, SABRE, LAST } from '../data/tune.js';
import { HERO_KITS, WEAPON_KITS, GIFT_KITS, TWISTS } from '../data/content.js';
import { CAMP } from '../data/places.js';
import { NOBODY } from '../protocol.js';

export const kitOf = (hero) => HERO_KITS[hero.hero] ?? HERO_KITS.vuk;
/** Rank 0 to 3. The own gift of a hero counts as rank 1 from the start. Gifts sleep in Megdan: there everybody is equal. */
export const rankOf = (world, hero, id) => (world.pvp ? 0 : learned(hero, id));
export const learned = (hero, id) => Math.max(hero.gifts?.[id] ?? 0, kitOf(hero).gift === id ? 1 : 0);
export const ofRank = (list, rank) => list[Math.min(rank, list.length) - 1];

export const inChalk = (world, hero) => world.place === 'camp' && (hero.x - CAMP.chalk.x) ** 2 + (hero.y - CAMP.chalk.y) ** 2 < CAMP.chalk.r ** 2;
/** Heroes who may hit each other here: Megdan by teams, and the chalk ring in the camp for fun. */
export function isRival(world, a, b) {
  if (a === b || !b.on || b.hp <= 0 || b.act === 'hay' || b.act === 'away') return false;
  if (!world.pvp) return inChalk(world, a) && inChalk(world, b);
  const teams = world.megdan?.teams, t = teams?.[a.slot] ?? -1;
  return t < 0 || t !== (teams?.[b.slot] ?? -1);
}
/** The clock that counts: slower beats against people. */
export const clockOf = (world, hero) => (world.pvp || inChalk(world, hero) ? DUEL : COOP);

/** Factor on contact and length of every swing */
export function swingOf(world, hero) {
  const kit = kitOf(hero), quick = rankOf(world, hero, 'quick'), own = kit.gift === 'quick' ? 1 : kit.swing;
  return quick ? own * ofRank(GIFT_KITS.quick.swing, quick) : kit.swing;
}
export function reachOf(world, hero, base) {
  const wide = rankOf(world, hero, 'wide');
  return (base + (wide ? ofRank(GIFT_KITS.wide.reach, wide) : 0)) * world.mods.reach;
}
export function arcOf(world, hero, base) {
  const wide = rankOf(world, hero, 'wide');
  return Math.min(180, base + (wide ? ofRank(GIFT_KITS.wide.arc, wide) : 0));
}
export const isLast = (world, hero) => !!world.run && world.run.last === hero.slot && world.now < world.run.lastUntil;
/** Factor on all damage a hero deals */
export function mightOf(world, hero) {
  const giant = rankOf(world, hero, 'giant'), run = world.run;
  let m = (hero.might ?? 1) * (giant ? ofRank(GIFT_KITS.giant.damage, giant) : 1);
  if (run?.sabre === hero.slot) m *= SABRE.damage;
  if (run?.inat && !world.pvp) m *= 1 + INAT.damage * run.inat;
  if (world.pvp && hero.embers) m *= 1 + DUEL.ember.damage * Math.min(DUEL.ember.max, hero.embers);
  if (isLast(world, hero)) m *= LAST.damage;
  return m;
}
/** Factor on pushes a hero takes in Megdan: missing health makes you fly */
export function flight(world, hero) {
  const missing = 1 - Math.max(0, hero.hp) / Math.max(1, hero.hpMax);
  let f = 1 + DUEL.anger * missing;
  if (hero.embers) f *= 1 + DUEL.ember.push * Math.min(DUEL.ember.max, hero.embers);
  if (isLast(world, hero)) f *= 0.6;
  return f;
}
export const dashWait = (world, hero) => { const wind = rankOf(world, hero, 'wind'); return clockOf(world, hero).dash.cooldown + (wind ? ofRank(GIFT_KITS.wind.dash, wind) : 0); };
export function runSpeed(world, hero) {
  const wind = rankOf(world, hero, 'wind');
  return (kitOf(hero).speed + (wind ? ofRank(GIFT_KITS.wind.speed, wind) : 0)) * world.mods.speed;
}
export const weaponOf = (hero) => { const kit = WEAPON_KITS[hero.weapon] ?? WEAPON_KITS.yatagan, path = kit.paths[hero.path] ?? {}; return { ...kit, ...path, reload: kit.reload * (path.reload ?? 1), reach: path.reach ?? kit.reach, arc: path.arc ?? kit.arc ?? 0 }; };

/** Health a slot can have here. Called when hero, gift, place, twist or Inat change. */
export function fullHealth(world, hero) {
  if (world.pvp) return TWISTS[world.twist]?.hp ?? DUEL.hp[hero.hero] ?? HERO.hp;
  const kit = kitOf(hero), steel = learned(hero, 'steel'), list = GIFT_KITS.steel.hp;
  const base = kit.hp + (steel ? list[steel - 1] - (kit.gift === 'steel' ? list[0] : 0) : 0);
  return Math.round(base * (1 + INAT.hp * (world.run?.inat ?? 0)));
}
export function refit(world, hero) {
  const full = fullHealth(world, hero);
  if (full === hero.hpMax) return;
  const more = full - hero.hpMax;
  hero.hpMax = full;
  if (hero.hp > 0) hero.hp = Math.max(1, Math.min(full, hero.hp + Math.max(0, more)));
}
export const NOONE = NOBODY;
