// The rules of Kaddab. No picture, no sound, no internet: only what is allowed and what
// happens. The game object here is SECRET, it holds everybody's cards. What the others may
// see comes out of `open(game)`.
//
// A card is a number from 0 to 51. Its rank is card % 13: 0 is the Ace, 12 the King.
// Suits do not matter in this game.
export const RANKS = 13;
export const MOST = 4; // the most cards in one turn
export const rankOf = (card) => card % RANKS;
const KEEP = 8; // how many events a player who was away can still catch up with

export function shuffled(random = Math.random) {
  const cards = Array.from({ length: 52 }, (_, i) => i);
  for (let i = 51; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

const sorted = (cards) => cards.sort((a, b) => rankOf(a) - rankOf(b) || a - b);
const seed = (random) => Math.floor(random() * 1e6);

// players: 2, 3 or 4. With three players one card is left over, and the player who begins
// gets it.
export function newGame(players, random = Math.random) {
  const first = Math.floor(random() * players),
    hands = Array.from({ length: players }, () => []);
  shuffled(random).forEach((card, i) => hands[(first + i) % players].push(card));
  hands.forEach(sorted);
  const g = {
    n: 0, // the number of the last event
    hands,
    pile: [], // face down on the table
    gone: [], // left the game after everybody passed
    turn: first,
    rank: null, // the number on the table. null: the player whose turn it is picks one
    last: null, // the newest cards on the table: { p, cards, r, n }
    passed: 0, // how many passed since then
    checks: 0, // how often somebody checked in this game
    final: false, // somebody has played the last card, and the others may check it
    winner: null,
    log: [],
  };
  tell(g, { t: 'deal', first, seed: seed(random) });
  return g;
}

function tell(g, event) {
  g.log.push({ n: ++g.n, ...event });
  if (g.log.length > KEEP) g.log.shift();
}
const next = (g, p) => (p + 1) % g.hands.length;

// Why a wish is not possible, or '' when it is.
export function whyNotPlay(g, p, cards, rank) {
  if (g.winner !== null) return 'over';
  if (g.final) return 'final';
  if (g.turn !== p) return 'turn';
  if (!Array.isArray(cards) || cards.length < 1 || cards.length > MOST) return 'count';
  if (new Set(cards).size !== cards.length || cards.some((c) => !g.hands[p].includes(c))) return 'cards';
  if (!Number.isInteger(rank) || rank < 0 || rank >= RANKS) return 'rank';
  if (g.rank !== null && rank !== g.rank) return 'rank';
  return '';
}
export function whyNotPass(g, p) {
  if (g.winner !== null) return 'over';
  if (g.final) return 'final';
  if (g.turn !== p) return 'turn';
  return g.rank === null ? 'open' : '';
}
export function whyNotCheck(g, p) {
  if (g.winner !== null) return 'over';
  if (!Number.isInteger(p) || p < 0 || p >= g.hands.length) return 'who';
  if (!g.last) return 'nothing';
  return g.last.p === p ? 'own' : '';
}

export function play(g, p, cards, rank, random = Math.random) {
  if (whyNotPlay(g, p, cards, rank)) return false;
  g.hands[p] = g.hands[p].filter((c) => !cards.includes(c));
  g.pile.push(...cards);
  g.rank = rank;
  g.passed = 0;
  g.final = g.hands[p].length === 0;
  tell(g, { t: 'play', p, k: cards.length, r: rank, seed: seed(random) });
  g.last = { p, cards: [...cards], r: rank, n: g.n };
  g.turn = next(g, p);
  return true;
}

export function pass(g, p, random = Math.random) {
  if (whyNotPass(g, p)) return false;
  tell(g, { t: 'pass', p, seed: seed(random) });
  g.passed++;
  g.turn = next(g, p);
  if (g.passed < g.hands.length - 1) return true;
  // Everybody passed: the pile leaves the game and the last player picks a new number.
  const k = g.pile.length,
    p2 = g.last.p;
  g.gone.push(...g.pile);
  g.pile = [];
  g.rank = g.last = null;
  g.passed = 0;
  g.turn = p2;
  tell(g, { t: 'clear', p: p2, k, seed: seed(random) });
  return true;
}

// The person on this chair has left and would have to pick a number: the next one does it.
export function away(g, p, random = Math.random) {
  if (g.winner !== null || g.final || g.turn !== p || g.rank !== null) return false;
  tell(g, { t: 'away', p, seed: seed(random) });
  g.turn = next(g, p);
  return true;
}

// Turns the newest cards over. Who was wrong takes the whole table, who was right begins.
export function check(g, p, random = Math.random) {
  if (whyNotCheck(g, p)) return false;
  const { p: of, cards, r } = g.last,
    lie = cards.some((c) => rankOf(c) !== r),
    loser = lie ? of : p,
    right = lie ? p : of,
    k = g.pile.length;
  g.hands[loser].push(...g.pile);
  sorted(g.hands[loser]);
  g.pile = [];
  g.rank = g.last = null;
  g.passed = 0;
  g.final = false;
  g.turn = right;
  tell(g, { t: 'check', by: p, of, cards: [...cards], r, lie, k, i: g.checks++, seed: seed(random) });
  if (!g.hands[right].length) win(g, right, random);
  return true;
}

// Nobody wanted to check the last cards.
export function accept(g, random = Math.random) {
  if (!g.final || g.winner !== null) return false;
  win(g, g.last.p, random);
  return true;
}
function win(g, p, random) {
  g.winner = p;
  g.final = false;
  g.last = null;
  tell(g, { t: 'win', p, left: g.hands.map((h) => h.length), seed: seed(random) });
}

// What everybody may see. No card of a hand and no card of the pile is in it.
export const open = (g) => ({
  n: g.n,
  turn: g.turn,
  rank: g.rank,
  counts: g.hands.map((h) => h.length),
  pile: g.pile.length,
  gone: g.gone.length,
  checks: g.checks,
  last: g.last && { p: g.last.p, k: g.last.cards.length, r: g.last.r, n: g.last.n },
  final: g.final,
  winner: g.winner,
  log: structuredClone(g.log),
});

// The person who kept the secrets is gone, and another device goes on. It has the open game
// and the hands that the players still know (null for unknown). The cards nobody can name
// are dealt again to the places where they are missing, so all numbers stay the same.
export function rebuild(view, hands, lastCards, random = Math.random) {
  const used = new Set(),
    take = (cards, count) => {
      const good = Array.isArray(cards) && cards.length === count && new Set(cards).size === count && cards.every((c) => Number.isInteger(c) && c >= 0 && c < 52 && !used.has(c));
      if (good) cards.forEach((c) => used.add(c));
      return good ? [...cards] : null;
    };
  const known = view.counts.map((count, p) => take(hands[p], count)),
    lastKnown = view.last ? take(lastCards, view.last.k) : [];
  const rest = shuffled(random).filter((c) => !used.has(c)),
    some = (count) => rest.splice(0, count);
  const lastOnes = lastKnown ?? some(view.last.k);
  return {
    n: view.n,
    hands: known.map((h, p) => sorted(h ?? some(view.counts[p]))),
    pile: [...some(view.pile - lastOnes.length), ...lastOnes],
    gone: some(view.gone),
    turn: view.turn,
    rank: view.rank,
    last: view.last && { p: view.last.p, cards: lastOnes, r: view.last.r, n: view.last.n },
    passed: view.last ? (view.turn - view.last.p - 1 + view.counts.length) % view.counts.length : 0,
    checks: view.checks ?? 0,
    final: view.final,
    winner: view.winner,
    log: structuredClone(view.log),
  };
}
