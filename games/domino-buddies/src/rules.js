// The rules of dominoes, without any picture or network. One match is one plain object that can be saved as JSON.
//   draw   Draw game: who cannot play takes tiles from the boneyard until one fits
//   block  Block game: no boneyard to draw from, who cannot play passes
// A tile is a number: 36 is the tile 3-6, the smaller side always first. An arm is where a tile goes: l or r (c: the first one)
export const MODES = ['draw', 'block'];
export const tile = (a, b) => (a < b ? a * 10 + b : b * 10 + a);
export const lo = (t) => (t / 10) | 0;
export const hi = (t) => t % 10;
export const isDouble = (t) => lo(t) === hi(t);
export const pips = (t) => lo(t) + hi(t);
export const has = (t, n) => lo(t) === n || hi(t) === n;
export const sum = (hand) => hand.reduce((s, t) => s + pips(t), 0);

export function allTiles() { // the usual set of 28, up to the double six
  const out = [];
  for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) out.push(a * 10 + b);
  return out;
}
export const handSize = ({ mode }, players) => (mode === 'block' || players === 2 ? 7 : 5);

// The open ends of the line
export function board(line) {
  const ends = {};
  if (!line.length) return ends;
  const first = line[0][0];
  ends.l = lo(first); ends.r = hi(first);
  for (const [t, arm] of line.slice(1)) ends[arm] = lo(t) === ends[arm] ? hi(t) : lo(t);
  return ends;
}

// Every way to play a tile of this hand: [[tile, arm], …]
export function moves(hand, line, must = null) {
  if (!line.length) return hand.filter((t) => must === null || t === must).map((t) => [t, 'c']);
  const ends = board(line), out = [];
  for (const t of hand) for (const arm of ['l', 'r']) if (has(t, ends[arm])) out.push([t, arm]);
  return out;
}

const cryptoRandom = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
export function shuffle(list, random = cryptoRandom) {
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}

export const sideOf = (m, seat) => (m.cfg.teams ? seat % 2 : seat);
export const sides = (m) => (m.cfg.teams ? 2 : m.players);

export function newMatch(cfg, players, random) {
  const m = {
    v: 1, cfg: { mode: cfg.mode, target: cfg.target, teams: !!cfg.teams && players === 4 }, players,
    score: [], no: 0, n: 0, phase: 'round', turn: 0, lead: null, must: null, hands: [], bones: [], line: [], miss: [], passes: 0, last: null, winner: -1,
  };
  m.score = Array(sides(m)).fill(0);
  newRound(m, random);
  return m;
}

// Shuffle and deal. In the first round the highest double has to come out first; later the winner of the round before starts
export function newRound(m, random) {
  const tiles = shuffle(allTiles(), random), size = handSize(m.cfg, m.players);
  m.no++;
  m.hands = Array.from({ length: m.players }, () => tiles.splice(0, size));
  m.bones = tiles;
  m.line = []; m.passes = 0; m.phase = 'play'; m.last = null; m.must = null;
  m.miss = m.hands.map(() => []);
  if (m.lead === null) {
    let best = -1;
    m.hands.forEach((hand, s) => hand.forEach((t) => { const worth = (isDouble(t) ? 1000 : 0) + pips(t) * 10 + hi(t); if (worth > best) { best = worth; m.must = t; m.turn = s; } }));
  } else m.turn = m.lead;
  m.n++;
  return [{ t: 'deal', s: m.turn, must: m.must !== null }];
}

// Between two rounds, not for teams: the chairs in `keep` stay in this order, and new ones come with these points
export function regroup(m, keep, scores = []) {
  if (m.phase !== 'round' || m.cfg.teams || keep.length + scores.length < 2) return false;
  if (m.lead !== null) m.lead = Math.max(0, keep.findIndex((s) => s >= m.lead)); // the leader has left: the next one leads
  m.score = [...keep.map((s) => m.score[s]), ...scores]; m.players = m.score.length;
  return true;
}

export const options = (m, seat = m.turn) => (m.phase === 'play' && seat === m.turn ? moves(m.hands[seat], m.line, m.must) : []);
export const mayDraw = (m, seat = m.turn) => m.phase === 'play' && seat === m.turn && m.cfg.mode !== 'block' && m.bones.length > 0 && !options(m, seat).length;
export const mustPass = (m, seat = m.turn) => m.phase === 'play' && seat === m.turn && !options(m, seat).length && !mayDraw(m, seat);

// Somebody does something. Answers with what happened, or null when it is not allowed (then nothing has changed)
//   { t: 'play', tile, arm }   { t: 'draw', i }   { t: 'pass' }   { t: 'pass', gone: true } from the referee, for an empty chair
export function act(m, seat, a) {
  if (m.phase !== 'play' || seat !== m.turn || !a) return null;
  const hand = m.hands[seat];
  if (a.t === 'draw') {
    if (!mayDraw(m)) return null;
    const i = Number.isInteger(a.i) && a.i >= 0 && a.i < m.bones.length ? a.i : 0;
    lacks(m, seat);
    hand.push(m.bones.splice(i, 1)[0]);
    m.n++;
    return [{ t: 'draw', s: seat, i }];
  }
  if (a.t === 'pass') {
    if (!a.gone && !mustPass(m)) return null;
    if (a.gone) m.must = null; else lacks(m, seat); // the starting tile is on an empty chair: the next one begins with any tile
    m.passes++; m.n++;
    const out = [a.gone ? { t: 'pass', s: seat, gone: true } : { t: 'pass', s: seat }];
    if (m.passes >= m.players) return [...out, ...finish(m, 'blocked', seat)];
    m.turn = (seat + 1) % m.players;
    return out;
  }
  if (a.t !== 'play' || !options(m).some(([t, arm]) => t === a.tile && arm === a.arm)) return null;
  hand.splice(hand.indexOf(a.tile), 1);
  m.line.push([a.tile, a.arm, seat]);
  m.passes = 0; m.must = null; m.n++;
  const out = [{ t: 'play', s: seat, tile: a.tile, arm: a.arm }];
  if (!hand.length) return [...out, ...finish(m, 'out', seat)];
  m.turn = (seat + 1) % m.players;
  if (!alive(m)) return [...out, ...finish(m, 'blocked', seat)];
  return out;
}

// What everybody at the table knows: this player has none of the numbers that are open now
function lacks(m, seat) {
  const open = new Set(Object.values(board(m.line)));
  m.miss[seat] = [...new Set([...m.miss[seat], ...open])];
}
// Can anybody still play, now or with a tile from the boneyard? If not, the round is blocked and nobody has to press for it
function alive(m) {
  const left = [...m.hands.flat(), ...(m.cfg.mode === 'block' ? [] : m.bones)];
  return moves(left, m.line).length > 0;
}

function finish(m, how, seat) {
  const sums = m.hands.map(sum), n = sides(m);
  let w = -1, pts = 0, s = seat;
  const team = Array.from({ length: n }, (_, k) => sums.reduce((x, y, i) => x + (sideOf(m, i) === k ? y : 0), 0));
  const others = (k) => team.reduce((x, y, i) => x + (i === k ? 0 : y), 0);
  if (how !== 'blocked') w = sideOf(m, seat);
  else { // fewest pips wins; equal is nobody's
    const least = Math.min(...team);
    if (team.filter((x) => x === least).length === 1) {
      w = team.indexOf(least);
      s = sums.map((x, i) => [x, i]).filter(([, i]) => sideOf(m, i) === w).sort((a, b) => a[0] - b[0])[0][1];
    }
  }
  if (w >= 0) {
    pts = how === 'blocked' ? others(w) - team[w] : others(w);
    m.score[w] += pts;
  }
  m.lead = w >= 0 ? s : (seat + 1) % m.players;
  m.last = { how, w, s: w >= 0 ? s : -1, pts, hands: m.hands.map((h) => [...h]), sums };
  if (w >= 0 && m.score[w] >= m.cfg.target) { m.winner = w; m.phase = 'match'; } else m.phase = 'round';
  return [{ t: m.phase, ...m.last }];
}

// What one player may see: the own tiles, and of the others only how many there are. seat -1 is somebody who only watches
export function view(m, seat) {
  const { hands, bones, ...open } = m;
  return structuredClone({ ...open, me: seat, hand: seat >= 0 ? hands[seat] : [], counts: hands.map((h) => h.length), bones: bones.length });
}
