// How long everything takes, in ms. This is a game, not a film: nobody ever waits longer than
// about a second and a half, and a joke never holds up the game. It begins with the verdict,
// and goes on in the background while the next player already plays.
//
// The two lists name the jokes. Their order here is their number. The scenes themselves are
// in acts.js under the same names. The number is the length of the joke, from the verdict on.
export const CAUGHT = [
  ['cardsInFace', 1700],
  ['slipper', 1700],
  ['nose', 1800],
  ['balloon', 1800],
  ['rain', 1700],
  ['finger', 1600],
  ['fallsOff', 1800],
];
export const HONEST = [
  ['glasses', 1700],
  ['clown', 1700],
  ['jawDrop', 1600],
  ['donkey', 1600],
  ['angel', 1800],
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

export const CALL = 300; // "Liar!" and the hand on the table
export const FLIP = 80; // from one card to the next
export const VERDICT = 160; // the last card turns, then: a lie, or the truth
export const READ = 480; // long enough to read it
export const TAKE = 240; // the pile flies to the loser, and then everybody can go on

// Everybody has this long to call the newest cards a lie, before the next cards may land.
export const CHANCE = 1400;
export const CHANCE_ROOM = 1800; // with friends: their "liar!" needs a moment to travel
export const LAST = 4500; // the same for somebody's very last cards

// The part of a scene in which nobody can play.
export function lasts(e) {
  if (e.t === 'deal') return 1150;
  if (e.t === 'play') return 430 + e.k * 30;
  if (e.t === 'pass') return 240;
  if (e.t === 'away') return 60;
  if (e.t === 'clear') return 640;
  if (e.t === 'check') return CALL + e.cards.length * FLIP + VERDICT + READ + TAKE;
  return 1300; // win
}
