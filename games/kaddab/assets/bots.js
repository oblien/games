// How the bots think. They are only for trying the game at home. A bot knows its own cards and
// what everybody can see, nothing else. It never looks into another hand.
import { HAND, fits, mustCall } from './rules.js';

// One character for each look. lies: how often it lies when it does not have to.
// doubt: how quickly it calls somebody a liar. more: how gladly it plays several cards.
export const TEMPERS = [
  { lies: 0.35, doubt: 0.45, more: 0.45 },
  { lies: 0.5, doubt: 0.5, more: 0.35 },
  { lies: 0.12, doubt: 0.62, more: 0.3 },
  { lies: 0.6, doubt: 0.3, more: 0.6 },
  { lies: 0.4, doubt: 0.55, more: 0.4 },
  { lies: 0.3, doubt: 0.42, more: 0.45 },
];
export const pickTemper = (look) => TEMPERS[look % TEMPERS.length];

// Eight of the twenty cards are right. I know mine: how likely is it that k cards are all right?
export function belief(own, kind, k, ownPlayed = []) {
  const known = [...own, ...ownPlayed], left = 8 - known.filter((c) => fits(c, kind)).length, all = 20 - known.length;
  let chance = 1;
  for (let i = 0; i < k; i++) chance *= Math.max(0, left - i) / Math.max(1, all - i);
  // Whoever plays has looked at five cards and picked the good ones.
  return Math.min(1, chance * [1, 1.9, 2.7, 4][k]);
}
// view: open(game). Gives { call: true } or { cards }.
export function decide(view, p, hand, ownPlayed, temper, random = Math.random) {
  const good = hand.filter((c) => fits(c, view.kind)), bad = hand.filter((c) => !fits(c, view.kind));
  if (view.last && view.last.p !== p) {
    if (mustCall(view)) return { call: true };
    const trust = belief(hand, view.kind, view.last.k, ownPlayed), scared = (view.pulls[p] / 6) * 0.25;
    const empty = view.counts[view.last.p] === 0 ? 0.12 : 0;
    if (random() < Math.max(0.04, Math.min(0.96, (1 - trust) * (0.55 + temper.doubt * 0.9) - scared + empty - 0.12 + (good.length ? 0 : 0.14)))) return { call: true };
  }
  const lie = !good.length || (bad.length && random() < temper.lies * (hand.length < HAND ? 0.8 : 1));
  if (!lie) {
    let k = 1;
    while (k < Math.min(3, good.length) && random() < temper.more) k++;
    return { cards: good.slice(0, k) };
  }
  const cards = [bad[Math.floor(random() * bad.length)]];
  if (bad.length > 1 && random() < temper.more * 0.4) cards.push(bad.find((c) => c !== cards[0]));
  else if (good.length && random() < temper.more * 0.5) cards.push(good[0]);
  return { cards };
}
