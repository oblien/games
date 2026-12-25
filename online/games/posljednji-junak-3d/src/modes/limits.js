// Lengths of the flow that tune.js does not know. ms.
export { DUEL } from '../data/tune.js';
export const TICKS = {
  peace: 3000, // after load, a lost candle, a new host
  fall: 1500, // everybody down: the picture may be seen before the candle goes out
  vote: 20000, voteShort: 12000, // middle map, with and without a Megdan after the tally
  lost: 4500, // tally of a lost leg
  away: 25000, // carried off: back at the next objective or after this time
};
