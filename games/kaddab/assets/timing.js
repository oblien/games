// How long everything takes, in ms. This is a game, not a film: cards open in under a second and
// the gun is up a second later. The rest is the player's own nerve.
export const CALL = 760; // "Liar!": one sees who says it, and then the cards
export const FLIP = 150; // from one card to the next
export const VERDICT = 260; // the last card turns, then: a lie, or the truth
export const READ = 850; // long enough to read it
export const RAISE = 900; // the gun goes up
export const NERVE = 6000; // so long the loser may wait with the finger on the trigger
export const HOLD = 380; // the finger moves, everybody holds the breath
export const CLICK = 1500; // the relief
export const BANG = 2700;

// The part of a scene in which nobody can do anything.
export function lasts(e) {
  if (e.t === 'deal') return 1700;
  if (e.t === 'play') return 800; // the player, and then the cards on the table
  if (e.t === 'call') return CALL + e.cards.length * FLIP + VERDICT + READ + RAISE;
  if (e.t === 'pull') return HOLD + (e.bang ? BANG : CLICK);
  if (e.t === 'out') return 700;
  if (e.t === 'drop') return 60;
  return 1600; // win
}
