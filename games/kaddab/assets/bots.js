// How the bots think. A bot knows its own cards and what everybody can see, nothing else.
// It never looks into another hand.
import { MOST, RANKS, rankOf } from './rules.js';

// One character for each look, so a bot plays the way it looks.
//   lies: how often it lies when it does not have to.  brave: lie instead of passing.
//   doubt: how quickly it calls somebody a liar.
export const TEMPERS = [
  { lies: 0.1, brave: 0.55, doubt: 0.5 },
  { lies: 0.35, brave: 0.85, doubt: 0.42 },
  { lies: 0.2, brave: 0.7, doubt: 0.68 },
  { lies: 0.05, brave: 0.4, doubt: 0.55 },
  { lies: 0.28, brave: 0.75, doubt: 0.5 },
  { lies: 0.15, brave: 0.65, doubt: 0.6 },
  { lies: 0.4, brave: 0.9, doubt: 0.35 },
  { lies: 0.12, brave: 0.6, doubt: 0.45 },
];

const choose = (n, k) => {
  let x = 1;
  for (let i = 1; i <= k; i++) x = (x * (n - k + i)) / i;
  return k < 0 || k > n ? 0 : x;
};
// The chance that a hand of `size` cards holds at least `k` of `left` special cards, when
// `all` cards are unknown.
export function chance(all, left, size, k) {
  if (k > left || k > size) return 0;
  let sum = 0;
  for (let i = k; i <= Math.min(left, size); i++) sum += (choose(left, i) * choose(all - left, size - i)) / choose(all, size);
  return Math.min(1, sum);
}

// view: what everybody sees. me: which player. hand: my cards. mine: my cards in the pile.
// Gives a number from 0 (surely true) to 1 (surely a lie).
export function doubt(view, me, hand, mine = []) {
  const { k, r, p } = view.last,
    seen = hand.filter((c) => rankOf(c) === r).length + mine.filter((c) => rankOf(c) === r).length,
    left = 4 - seen;
  if (k > left) return 1;
  const honest = chance(52 - hand.length - mine.length, left, Math.min(view.counts[p] + k, 52 - hand.length - mine.length), k),
    // Everything that was said since this number came to the table: all cards of the pile.
    said = view.pile,
    tooMany = Math.max(0, said + hand.filter((c) => rankOf(c) === r).length - 4) * 0.13;
  // Who opens a round picks the number, and nearly always has it.
  const opened = said === k ? 0.55 : 1;
  return Math.min(0.97, (1 - honest) * 0.8 * opened + tooMany + (k - 1) * 0.04);
}

export function wantsToCheck(view, me, hand, mine, temper, random = Math.random) {
  if (!view.last || view.last.p === me) return false;
  const sure = doubt(view, me, hand, mine);
  if (sure >= 1) return random() < 0.93;
  if (view.final) return random() < 0.9; // nothing to lose
  // A big pile hurts more when I am wrong, but it also hurts the liar.
  const need = 1.08 - temper.doubt * 0.55 + Math.min(0.08, view.pile * 0.004) - (view.counts[view.last.p] <= 2 ? 0.14 : 0);
  return sure + (random() - 0.5) * 0.3 > need;
}

// { cards, rank } to play, or null to pass.
export function wantsToPlay(view, me, hand, temper, random = Math.random) {
  const groups = Array.from({ length: RANKS }, (_, r) => hand.filter((c) => rankOf(c) === r)),
    pick = (list) => list[Math.floor(random() * list.length)];
  // Cards that are not worth much: the smallest groups first.
  const junk = (not, count) =>
    hand
      .filter((c) => rankOf(c) !== not)
      .map((c) => [groups[rankOf(c)].length + random() * 0.9, c])
      .sort((a, b) => a[0] - b[0])
      .slice(0, count)
      .map((x) => x[1]);
  if (view.rank === null) {
    const have = groups.map((g, r) => [g.length + random() * 0.8, r]).filter(([, r]) => groups[r].length),
      best = have.sort((a, b) => b[0] - a[0])[0][1];
    let cards = groups[best].slice(0, MOST);
    // With few cards left it stays honest, so that the last cards are true.
    if (hand.length > 5 && cards.length < 3 && random() < temper.lies) cards = [...cards, ...junk(best, 1)];
    return { cards, rank: best };
  }
  const own = groups[view.rank];
  if (own.length) {
    let cards = own.slice(0, MOST);
    if (hand.length > 4 && cards.length < 3 && random() < temper.lies) cards = [...cards, ...junk(view.rank, 1)];
    return { cards, rank: view.rank };
  }
  // Nothing true to play. The more was said about this number, the harder it is to lie.
  const brave = temper.brave - Math.max(0, view.pile - 2) * 0.13 - (hand.length === 1 ? 0.35 : 0);
  if (random() > brave) return null;
  return { cards: junk(view.rank, hand.length > 6 && random() < 0.3 ? 2 : 1), rank: view.rank };
}
export const pickTemper = (look) => TEMPERS[((look % TEMPERS.length) + TEMPERS.length) % TEMPERS.length];
