// Gift cards and weapon paths. Three cards for everybody at the same moment, twelve seconds, the fight goes on meanwhile.
import { GIFTS, NOBODY } from '../protocol.js';
import { FUSIONS } from '../data/content.js';
import { crew, learnGift, learnPath, random, say } from '../sim/index.js';

export const CHOICE = 12000;
const partners = (id) => Object.values(FUSIONS).filter((f) => f.of.includes(id)).map((f) => f.of.find((g) => g !== id));

/** Three different gifts: what you have and what goes with it come more often. */
function draw(world, hero) {
  const d = random(world), mine = Object.keys(hero.gifts), friends = crew(world).filter((h) => h !== hero).flatMap((h) => Object.keys(h.gifts)), out = [];
  while (out.length < 3) {
    const rows = GIFTS.filter((g) => (hero.gifts[g] ?? 0) < 3 && !out.includes(g)).map((g) => [g, 1 + (hero.gifts[g] ? 1.6 : 0) + (partners(g).some((p) => mine.includes(p)) ? 1.6 : 0) + (partners(g).some((p) => friends.includes(p)) ? 0.5 : 0)]);
    if (!rows.length) break;
    out.push(d.weighted(rows));
  }
  return out;
}
/** Cards for everybody. Whoever still has cards open gets the first of them. */
export function offer(world) {
  for (const h of crew(world)) {
    if (h.cards) choose(world, h, 0);
    const cards = draw(world, h);
    if (cards.length) Object.assign(h, { cards, cardsUntil: Math.round(world.now + CHOICE) });
  }
}
export function choose(world, hero, i) {
  const gift = hero.cards?.[i];
  if (!gift) return null;
  Object.assign(hero, { cards: null, cardsUntil: 0 });
  const before = hero.fusions?.length ?? 0, rank = learnGift(world, hero, gift), fusion = (hero.fusions?.length ?? 0) > before ? hero.fusions.at(-1) : undefined;
  say(world, 'gift', { slot: hero.slot, gift, rank, ...(fusion ? { fusion } : {}) });
  return gift;
}
export function choosePath(world, hero, path) { hero.askPath = false; learnPath(world, hero, path); }
/** Clock of the cards. Bots think for two or three seconds, people who do not pick get the first card. */
export function stepCards(world) {
  const now = world.now;
  for (const h of crew(world)) {
    if (h.cards && now > h.cardsUntil - (h.bot ? CHOICE - 2000 - h.slot * 500 : 0)) {
      const mine = Object.keys(h.gifts), best = h.bot ? h.cards.findIndex((c) => partners(c).some((p) => mine.includes(p))) : 0;
      choose(world, h, Math.max(0, best));
    }
    if (h.askPath) {
      h.askUntil ??= now + CHOICE;
      if (now > h.askUntil - (h.bot ? CHOICE - 2500 : 0)) { choosePath(world, h, h.bot ? 1 + (h.slot % 2) : 1); }
    }
    if (!h.askPath) delete h.askUntil;
  }
}
/** Somebody new on a slot without gifts: as many random ones as the poorest of the group has. */
export function catchUp(world, hero) {
  const others = crew(world).filter((h) => h !== hero), sum = (h) => Object.values(h.gifts).reduce((n, r) => n + r, 0);
  if (!others.length || sum(hero)) return;
  for (let n = Math.min(...others.map(sum)); n > 0; n--) { const g = draw(world, hero)[0]; if (g) learnGift(world, hero, g); }
  if (!hero.path && others.every((h) => h.path)) hero.askPath = true;
}
export const nobody = NOBODY;
