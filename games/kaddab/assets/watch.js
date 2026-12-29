// What this device has shown so far. The referee is always a little ahead of the pictures, so
// the numbers on the screen come from here: every event changes them when it is seen.
import { PLACES_ } from './crowd.js';
import { CARDS, KINDS, PLACES } from './rules.js';

export const from = (g, x) => ({ g, n: x.n, kind: x.kind, round: x.round, turn: x.turn, counts: [...x.counts], alive: [...x.alive], pulls: [...x.pulls], pile: x.pile, last: x.last && { ...x.last }, laid: x.laid.map((l) => l && { ...l }), gun: x.gun, winner: x.winner });
export const before = (g, players) => ({ g, n: 0, kind: 0, round: 0, turn: -1, counts: Array(players).fill(0), alive: Array(players).fill(true), pulls: Array(players).fill(0), pile: 0, last: null, laid: Array(players).fill(null), gun: null, winner: null });

const next = (s, p, ok) => {
  for (let i = 1; i <= s.counts.length; i++) if (ok((p + i) % s.counts.length)) return (p + i) % s.counts.length;
  return p;
};
const clean = (s) => ((s.gun = s.last = null), (s.laid = s.laid.map(() => null))); // nobody has said anything any more
const holds = (s) => (p) => s.alive[p] && s.counts[p] > 0;

// Changes s as the event says. An event that is old or came twice does nothing.
export function follow(s, e) {
  if (e.n <= s.n) return false;
  s.n = e.n;
  if (e.t === 'deal') (Object.assign(s, { counts: [...e.counts], kind: e.kind, round: e.round, turn: e.first, pile: 0 }), clean(s));
  else if (e.t === 'play') {
    s.counts[e.p] -= e.k;
    s.pile += s.last?.k ?? 0;
    s.last = { p: e.p, k: e.k, n: e.n };
    s.laid = s.laid.map((_, p) => (p === e.p ? { k: e.k, n: e.n } : null)); // only the last one can be checked
    s.turn = next(s, e.p, holds(s));
  } else if (e.t === 'call') s.gun = e.lie ? e.of : e.by;
  else if (e.t === 'pull') {
    s.pulls[e.p] = e.at;
    if (e.bang) ((s.alive[e.p] = false), (s.counts[e.p] = 0));
    s.turn = e.bang ? next(s, e.p, (p) => s.alive[p]) : e.p;
    clean(s);
  } else if (e.t === 'drop') {
    s.counts[e.p] = 0;
    if (s.gun === null && s.turn === e.p) s.turn = next(s, e.p, holds(s));
  } else if (e.t === 'out') {
    ((s.alive[e.p] = false), (s.counts[e.p] = 0));
    s.laid[e.p] = null;
    if (s.gun === e.p || s.last?.p === e.p) { const gun = s.gun === e.p ? null : s.gun; clean(s); s.gun = gun; }
    if (s.turn === e.p) s.turn = next(s, e.p, (p) => s.alive[p]);
  } else if (e.t === 'win') ((s.winner = e.p), clean(s));
  return true;
}

// The public state comes from another device, so nothing in it is taken for granted.
const whole = (x, least, most) => Number.isInteger(x) && x >= least && x <= most;
export function stateOf(d) {
  if (d?.v !== 3 || !['lobby', 'play', 'over'].includes(d.phase) || !Array.isArray(d.who) || d.who.length > 4 || !PLACES_.includes(d.place)) return null;
  if (!d.who.every((w) => w && typeof w.name === 'string' && whole(w.look, 0, 99))) return null;
  if (d.phase === 'lobby') return { ...d, game: null };
  const g = d.game, players = d.who.length, seat = (x) => whole(x, 0, players - 1),
    list = (x, ok) => Array.isArray(x) && x.length === players && x.every(ok), bool = (x) => typeof x === 'boolean';
  if (!g || players < 2 || !list(g.counts, (c) => whole(c, 0, 5)) || !list(g.pulls, (c) => whole(c, 0, PLACES)) || !list(g.alive, bool)) return null;
  if (!whole(g.n, 1, 1e6) || !whole(g.round, 1, 1e4) || !seat(g.turn) || !whole(g.pile, 0, CARDS) || !whole(g.kind, 0, KINDS - 1) || !Array.isArray(g.log)) return null;
  if (!(g.gun === null || seat(g.gun)) || !(g.winner === null || seat(g.winner))) return null;
  if (g.last && !(seat(g.last.p) && whole(g.last.k, 1, 3) && whole(g.last.n, 1, 1e6))) return null;
  if (!list(g.laid, (l) => l === null || (l && whole(l.k, 1, 3) && whole(l.n, 1, 1e6))) || (g.last && g.laid[g.last.p]?.n !== g.last.n)) return null;
  const good = (e) => e && whole(e.n, 1, 1e6) && ['deal', 'play', 'call', 'pull', 'drop', 'out', 'win'].includes(e.t) && ['p', 'by', 'of', 'first'].every((k) => e[k] === undefined || seat(e[k])) &&
    (e.t !== 'deal' || (list(e.counts, (c) => whole(c, 0, 5)) && whole(e.kind, 0, KINDS - 1) && whole(e.round, 1, 1e4) && seat(e.first))) &&
    (!['play', 'pull', 'drop', 'out', 'win'].includes(e.t) || seat(e.p)) && (e.t !== 'play' || whole(e.k, 1, 3)) && (e.t !== 'pull' || (whole(e.at, 1, PLACES) && bool(e.bang))) &&
    (e.t !== 'call' || (seat(e.by) && seat(e.of) && bool(e.lie) && Array.isArray(e.cards) && whole(e.cards.length, 1, 3) && e.cards.every((c) => whole(c, 0, CARDS - 1))));
  return g.log.every(good) ? d : null;
}
