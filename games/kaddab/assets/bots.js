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
// How likely it is that p calls `of` a liar for the last cards.
export function doubt(view, p, of, hand, ownPlayed, temper) {
  const trust = belief(hand, view.kind, view.laid[of].k, ownPlayed), scared = (view.pulls[p] / 6) * 0.25, empty = view.counts[of] === 0 ? 0.12 : 0;
  return Math.max(0.04, Math.min(0.96, (1 - trust) * (0.55 + temper.doubt * 0.9) - scared + empty - 0.12 + (hand.some((c) => fits(c, view.kind)) ? 0 : 0.14)));
}
// Does p shout at the newest cards although it is not the turn of p? Mostly when it is quite sure.
export const jumps = (view, p, hand, ownPlayed, temper, random = Math.random) => random() < 0.45 * doubt(view, p, view.last.p, hand, ownPlayed, temper) ** 1.6;
// view: open(game). Gives { call: true, of } or { cards }.
export function decide(view, p, hand, ownPlayed, temper, random = Math.random) {
  const good = hand.filter((c) => fits(c, view.kind)), bad = hand.filter((c) => !fits(c, view.kind));
  if (view.last && view.last.p !== p) {
    const of = view.last.p;
    if (mustCall(view) || random() < doubt(view, p, of, hand, ownPlayed, temper)) return { call: true, of };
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
