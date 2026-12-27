// How long each scene takes, in ms. The referee waits this long before a bot plays or the
// clock of a player starts, and the stage (acts.js) plays the scenes at this pace.
//
// The two lists name the jokes. Their order here is their number. The scenes themselves are
// in acts.js under the same names.
export const CAUGHT = [
  ['cardsInFace', 5200],
  ['slipper', 5000],
  ['nose', 5400],
  ['balloon', 5600],
  ['rain', 5400],
  ['finger', 5000],
  ['fallsOff', 5000],
];
export const HONEST = [
  ['glasses', 5000],
  ['clown', 5200],
  ['jawDrop', 5000],
  ['donkey', 5000],
  ['angel', 5200],
];

// The same joke never comes twice in a row: every game shuffles the list once, and all
// devices shuffle it the same way because they know the number of the game.
export function jokeFor(g, i, lie) {
  const list = (lie ? CAUGHT : HONEST).map((_, x) => x);
  let s = (Number(g) || 1) >>> 0;
  for (let a = list.length - 1; a > 0; a--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const b = s % (a + 1);
    [list[a], list[b]] = [list[b], list[a]];
  }
  return list[i % list.length];
}

export const REVEAL = 1500; // "Liar!", the hand on the table, all eyes on the cards
export const FLIP = 520; // one card turns over
export const TAKE = 1300; // the pile flies to the loser

export function lasts(e, g) {
  if (e.t === 'deal') return 3000;
  if (e.t === 'play') return 1000 + e.k * 90;
  if (e.t === 'pass') return 850;
  if (e.t === 'clear') return 2300;
  if (e.t === 'check') return REVEAL + e.cards.length * FLIP + (e.lie ? CAUGHT : HONEST)[jokeFor(g, e.i, e.lie)][1] + TAKE;
  return 4500; // win
}
