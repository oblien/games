// What this device has shown so far. The referee is always a little ahead of the pictures,
// so the numbers on the screen come from here: every event changes them when it is seen.
import { RANKS } from './rules.js';

export const from = (g, game) => ({
  g,
  n: game.n,
  turn: game.turn,
  rank: game.rank,
  counts: [...game.counts],
  pile: game.pile,
  last: game.last && { ...game.last },
  final: !!game.final,
  winner: game.winner,
});
export const before = (g, players) => ({ g, n: 0, turn: -1, rank: null, counts: Array(players).fill(0), pile: 0, last: null, final: false, winner: null });

// Changes s as the event says. An event that is old or came twice does nothing.
export function follow(s, e) {
  if (e.n <= s.n) return false;
  const count = s.counts.length;
  s.n = e.n;
  if (e.t === 'deal') {
    s.counts = s.counts.map((_, p) => Math.floor(52 / count) + ((p - e.first + count) % count < 52 % count ? 1 : 0));
    ((s.turn = e.first), (s.pile = 0), (s.rank = s.last = s.winner = null), (s.final = false));
  } else if (e.t === 'play') {
    s.counts[e.p] -= e.k;
    s.pile += e.k;
    s.rank = e.r;
    s.last = { p: e.p, k: e.k, r: e.r, n: e.n };
    s.final = s.counts[e.p] === 0;
    s.turn = (e.p + 1) % count;
  } else if (e.t === 'pass' || e.t === 'away') s.turn = (e.p + 1) % count;
  else if (e.t === 'clear') ((s.pile = 0), (s.rank = s.last = null), (s.turn = e.p));
  else if (e.t === 'check') {
    s.counts[e.lie ? e.of : e.by] += e.k;
    ((s.pile = 0), (s.rank = s.last = null), (s.final = false), (s.turn = e.lie ? e.by : e.of));
  } else if (e.t === 'win') ((s.winner = e.p), (s.last = null), (s.final = false));
  return true;
}

// The public state comes from another device, so nothing in it is taken for granted.
const whole = (x, least, most) => Number.isInteger(x) && x >= least && x <= most;
export function stateOf(d) {
  if (d?.v !== 1 || !['lobby', 'play', 'over'].includes(d.phase) || !Array.isArray(d.who) || d.who.length > 4) return null;
  if (!d.who.every((w) => w && typeof w.name === 'string' && whole(w.look, 0, 99))) return null;
  if (d.phase === 'lobby') return { ...d, game: null };
  const g = d.game, players = d.who.length;
  if (!g || players < 2 || !Array.isArray(g.counts) || g.counts.length !== players || !g.counts.every((c) => whole(c, 0, 52))) return null;
  if (!whole(g.n, 1, 1e6) || !whole(g.turn, 0, players - 1) || !whole(g.pile, 0, 52) || !(g.rank === null || whole(g.rank, 0, RANKS - 1)) || !Array.isArray(g.log)) return null;
  if (g.last && !(whole(g.last.p, 0, players - 1) && whole(g.last.k, 1, 4) && whole(g.last.n, 1, 1e6))) return null;
  const good = (e) => e && whole(e.n, 1, 1e6) && ['p', 'by', 'of', 'first'].every((k) => e[k] === undefined || whole(e[k], 0, players - 1)) &&
    (e.t !== 'play' || (whole(e.k, 1, 4) && whole(e.r, 0, RANKS - 1))) && (e.t !== 'check' || (Array.isArray(e.cards) && e.cards.length <= 4 && e.cards.every((c) => whole(c, 0, 51)) && whole(e.i, 0, 1e6)));
  return g.log.every(good) ? d : null;
}
