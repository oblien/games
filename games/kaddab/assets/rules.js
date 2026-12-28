// The rules of Kaddab. No picture, no sound, no internet: only what is allowed and what
// happens. The game object here is SECRET: it holds everybody's cards and the places of the
// bullets. What the others may see comes out of `open(game)`.
//
// Twenty cards: six kings, six queens, six aces and two jokers. A card is a number from 0 to
// 19; kindOf says what it is. Every round the table asks for one kind, and a joker is always
// right. Everybody has a revolver with six places and one bullet, and it is never spun again.
export const KINDS = 3; // 0 king, 1 queen, 2 ace
export const JOKER = 3;
export const CARDS = 20;
export const HAND = 5;
export const MOST = 3; // the most cards in one turn
export const PLACES = 6;
export const kindOf = (card) => (card >= 18 ? JOKER : Math.floor(card / 6));
export const fits = (card, kind) => kindOf(card) === kind || kindOf(card) === JOKER;
const KEEP = 8; // how many events a player who was away can still catch up with

export function shuffled(random = Math.random) {
  const cards = Array.from({ length: CARDS }, (_, i) => i);
  for (let i = CARDS - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}
const roll = (random, n) => Math.floor(random() * n);
const sorted = (cards) => cards.sort((a, b) => a - b);

// players: 2, 3 or 4.
export function newGame(players, random = Math.random) {
  const g = {
    n: 0, // the number of the last event
    round: 0,
    kind: 0, // what the table asks for
    hands: Array.from({ length: players }, () => []),
    alive: Array(players).fill(true),
    pulls: Array(players).fill(0), // how often each one has pulled the trigger
    bullets: Array.from({ length: players }, () => roll(random, PLACES)), // SECRET: which pull is the last one
    pile: 0, // cards under the newest ones
    last: null, // the newest cards on the table: { p, cards, n }
    turn: roll(random, players),
    gun: null, // who has to pull the trigger now
    done: false, // this round is over: it is time for new cards
    winner: null,
    log: [],
  };
  deal(g, random);
  return g;
}

function tell(g, event) {
  g.log.push({ n: ++g.n, ...event });
  if (g.log.length > KEEP) g.log.shift();
}
const size = (g) => g.hands.length;
const living = (g) => g.alive.flatMap((a, p) => (a ? [p] : []));
const after = (g, p, ok) => {
  for (let i = 1; i <= size(g); i++) if (ok((p + i) % size(g))) return (p + i) % size(g);
  return p;
};
const holds = (g) => (p) => g.alive[p] && g.hands[p].length > 0;

// New cards for everybody who is alive. away: people who are not here just now get none.
export function deal(g, random = Math.random, away = []) {
  const cards = shuffled(random);
  g.round++;
  g.kind = roll(random, KINDS);
  g.hands = g.hands.map((_, p) => (g.alive[p] && !away.includes(p) ? sorted(cards.splice(0, HAND)) : []));
  ((g.pile = 0), (g.last = null), (g.gun = null), (g.done = false));
  if (!holds(g)(g.turn)) g.turn = after(g, g.turn, holds(g));
  tell(g, { t: 'deal', first: g.turn, kind: g.kind, round: g.round, counts: g.hands.map((h) => h.length) });
}

// Only one person has cards left: nothing can be played any more, the newest cards must be called.
export const mustCall = (g) => g.last !== null && g.gun === null && (g.hands ? g.hands.map((h) => h.length) : g.counts).filter((n, p) => n && g.alive[p]).length < 2;
// Nobody can do anything: it needs new cards.
export const stuck = (g) => g.winner === null && g.gun === null && (g.done || !holds(g)(g.turn) || (!g.last && living(g).filter(holds(g)).length < 2) || (g.last?.p === g.turn));

// Why a wish is not possible, or '' when it is.
export function whyNotPlay(g, p, cards) {
  if (g.winner !== null) return 'over';
  if (g.gun !== null || g.done) return 'gun';
  if (g.turn !== p) return 'turn';
  if (mustCall(g)) return 'must';
  if (!Array.isArray(cards) || cards.length < 1 || cards.length > MOST) return 'count';
  if (new Set(cards).size !== cards.length || cards.some((c) => !g.hands[p].includes(c))) return 'cards';
  return '';
}
export function whyNotCall(g, p) {
  if (g.winner !== null) return 'over';
  if (g.gun !== null || g.done) return 'gun';
  if (g.turn !== p) return 'turn';
  if (!g.last) return 'nothing';
  return g.last.p === p ? 'own' : '';
}
export function whyNotPull(g, p) {
  if (g.winner !== null) return 'over';
  return g.gun === p ? '' : 'turn';
}

export function play(g, p, cards) {
  if (whyNotPlay(g, p, cards)) return false;
  g.hands[p] = g.hands[p].filter((c) => !cards.includes(c));
  g.pile += g.last?.cards.length ?? 0;
  tell(g, { t: 'play', p, k: cards.length });
  g.last = { p, cards: [...cards], n: g.n };
  g.turn = after(g, p, holds(g));
  return true;
}

// Turns the newest cards over. Who was wrong takes the gun.
export function call(g, p) {
  if (whyNotCall(g, p)) return false;
  const { p: of, cards } = g.last,
    lie = cards.some((c) => !fits(c, g.kind));
  g.gun = lie ? of : p;
  tell(g, { t: 'call', by: p, of, cards: [...cards], kind: g.kind, lie });
  return true;
}

// Click, or bang. Afterwards somebody has won, or there are new cards (`deal`).
export function pull(g, p) {
  if (whyNotPull(g, p)) return false;
  const bang = g.pulls[p]++ === g.bullets[p];
  if (bang) ((g.alive[p] = false), (g.hands[p] = []));
  g.gun = null;
  g.last = null;
  g.done = true;
  g.turn = bang ? after(g, p, (x) => g.alive[x]) : p;
  tell(g, { t: 'pull', p, bang, at: g.pulls[p] });
  win(g);
  return true;
}

// Somebody has gone away for a moment: no cards in this round. The chair and the gun stay.
export function drop(g, p) {
  if (g.winner !== null || !g.alive[p] || !g.hands[p].length) return false;
  g.hands[p] = [];
  tell(g, { t: 'drop', p });
  if (g.gun === null && g.turn === p) g.turn = after(g, p, holds(g));
  return true;
}
// Somebody has gone for good.
export function leave(g, p) {
  if (g.winner !== null || !g.alive[p]) return false;
  ((g.alive[p] = false), (g.hands[p] = []));
  const held = g.gun === p;
  if (held) g.gun = null;
  if (held || g.last?.p === p) g.last = null;
  if (g.gun === null) g.done = true;
  if (g.turn === p) g.turn = after(g, p, (x) => g.alive[x]);
  tell(g, { t: 'out', p });
  win(g);
  return true;
}
function win(g) {
  const left = living(g);
  if (left.length !== 1) return;
  ((g.winner = left[0]), (g.gun = null), (g.last = null));
  tell(g, { t: 'win', p: g.winner });
}

// What everybody may see. No card of a hand, no card on the table and no bullet is in it.
export const open = (g) => ({
  n: g.n,
  round: g.round,
  kind: g.kind,
  turn: g.turn,
  counts: g.hands.map((h) => h.length),
  alive: [...g.alive],
  pulls: [...g.pulls],
  pile: g.pile,
  last: g.last && { p: g.last.p, k: g.last.cards.length, n: g.last.n },
  gun: g.gun,
  done: g.done,
  winner: g.winner,
  log: structuredClone(g.log),
});

// The person who kept the secrets is gone, and another device goes on. It has the open game and
// the hands that the players still know (null for unknown). Cards nobody can name are dealt
// again to the places where they are missing. Every bullet gets a new place among those that
// are left, so the chance of everybody stays what it was.
export function rebuild(view, hands, lastCards, random = Math.random) {
  const used = new Set(),
    take = (cards, count) => {
      const good = Array.isArray(cards) && cards.length === count && new Set(cards).size === count && cards.every((c) => Number.isInteger(c) && c >= 0 && c < CARDS && !used.has(c));
      if (good) cards.forEach((c) => used.add(c));
      return good ? [...cards] : null;
    };
  const known = view.counts.map((count, p) => take(hands[p], count)),
    lastKnown = view.last ? take(lastCards, view.last.k) : [];
  const rest = shuffled(random).filter((c) => !used.has(c)),
    some = (count) => rest.splice(0, count);
  return {
    n: view.n,
    round: view.round,
    kind: view.kind,
    hands: known.map((h, p) => sorted(h ?? some(view.counts[p]))),
    alive: [...view.alive],
    pulls: [...view.pulls],
    bullets: view.pulls.map((x) => Math.min(PLACES - 1, x + roll(random, Math.max(1, PLACES - x)))),
    pile: view.pile,
    last: view.last && { p: view.last.p, cards: lastKnown ?? some(view.last.k), n: view.last.n },
    turn: view.turn,
    gun: view.gun,
    done: !!view.done,
    winner: view.winner,
    log: structuredClone(view.log),
  };
}
