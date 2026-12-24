// rank.js: the rating rules of Ranked. Pure: no DOM, no clock, no dice (tools/rank_test.mjs checks it).
//
// A rating (RP) is a whole number from 0. Every 100 is a step: six tiers of three divisions (III, II, I), then
// Insurgent, which has no divisions and no top. The first PLACEMENTS ranked matches move the rating faster and
// keep the rank hidden; the last of them reveals it.
//
//   rankOf(rp) -> { index, tier, name, div, into, need, frac }   index 1..RANKS; div 3, 2, 1 or 0 (Insurgent)
//   rankAt(index) -> { index, tier, name, div }                  0 or anything else: null (unranked)
//   newProfile() / cleanProfile(saved)                           what is kept between visits, always well formed
//   rate(profile, r) -> { profile, report }                      one finished ranked match; the input is not changed
//       r = { mode, rounds?, score?, map, n, place, outcome 1 | .5 | 0, mine, theirs (average ratings), pts, avgPts, k, d, left, at }
//       report = { before, after, delta, parts: [[label, value]], placing, placed, up, down, shield }
//   casual(profile, r) -> profile                                a finished casual match: counted, never rated
//   skillOf(rp) -> 0..3                                          how well an operative of that rating plays
//   standing(report) is the caller's: ladder places are in operatives.js

export const STEP = 100;
export const PLACEMENTS = 5;
export const START_RP = 650;
export const TIERS = [
  { id: 'iron', name: 'Iron', col: '#8E979E', hi: '#C9D0D5' },
  { id: 'bronze', name: 'Bronze', col: '#B8743F', hi: '#EDB07A' },
  { id: 'silver', name: 'Silver', col: '#A9B9C6', hi: '#F0F6FA' },
  { id: 'gold', name: 'Gold', col: '#E0B23C', hi: '#FFE69A' },
  { id: 'platinum', name: 'Platinum', col: '#3FBFB4', hi: '#B4F5EC' },
  { id: 'diamond', name: 'Diamond', col: '#6C8CFF', hi: '#D0DBFF' },
  { id: 'insurgent', name: 'Insurgent', col: '#F0503C', hi: '#FFC2A8' },
];
const DIVS = 3;
export const RANKS = (TIERS.length - 1) * DIVS + 1;
export const TOP_RP = (RANKS - 1) * STEP;
const ROMAN = ['', 'I', 'II', 'III'];
const HISTORY = 20;
const WAITS = 12;
const DRIFTS = 160;

const K = 42;                 // the most a match between equals can be worth, halved by an even expectation
const LONG = 1.25;            // a long match (first to 7 rounds) weighs more than a short one
const K_PLACING = 2.2;        // placement matches move this much faster
const LOSS_SOFT = 0.82;       // a loss costs a little less than the win it mirrors
const PERF = 8;               // most that playing better or worse than the lobby adds or takes
const STREAK_FROM = 3;        // the third win in a row starts the bonus
const STREAK_MOST = 8;
const LEAVE_COST = -28;

const modeOf = (m) => (m === 'ffa' || m === 'bomb' ? m : 'tdm');
const whole = (v, lo, hi, dflt) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : dflt);

export function rankAt(index) {
  if (!Number.isInteger(index) || index < 1 || index > RANKS) return null;
  const t = Math.min(TIERS.length - 1, Math.floor((index - 1) / DIVS));
  const tier = TIERS[t];
  const div = t === TIERS.length - 1 ? 0 : DIVS - ((index - 1) % DIVS);
  return { index, tier, div, name: tier.name + (div ? ' ' + ROMAN[div] : '') };
}

export function rankOf(rp) {
  const v = whole(rp, 0, 99999, 0);
  const r = rankAt(Math.min(RANKS, Math.floor(v / STEP) + 1));
  const into = v - (r.index - 1) * STEP;
  // Insurgent has no next step: the bar is full and the figure keeps growing
  const top = r.index === RANKS;
  return Object.assign(r, { into, need: top ? 0 : STEP - into, frac: top ? 1 : into / STEP });
}

export function skillOf(rp) {
  return rp < 450 ? 0 : rp < 1000 ? 1 : rp < 1550 ? 2 : 3;
}

export function newProfile() {
  return {
    v: 2, rp: START_RP, peak: 0, games: 0, wins: 0, losses: 0, draws: 0, streak: 0, best: 0,
    casual: { games: 0, wins: 0 }, hist: [], waits: { ranked: [], casual: [] }, drift: {}, queue: 'casual', mode: 'tdm', len: 'short', map: '', lastMap: '',
  };
}

export function cleanProfile(s) {
  const p = newProfile();
  if (!s || typeof s !== 'object') return p;
  p.rp = whole(s.rp, 0, 99999, START_RP);
  p.games = whole(s.games, 0, 1e7, 0);
  p.peak = whole(s.peak, 0, 99999, 0);
  p.wins = whole(s.wins, 0, 1e7, 0);
  p.losses = whole(s.losses, 0, 1e7, 0);
  p.draws = whole(s.draws, 0, 1e7, 0);
  p.streak = whole(s.streak, -1e4, 1e4, 0);
  p.best = whole(s.best, 0, 1e4, 0);
  if (s.casual) { p.casual.games = whole(s.casual.games, 0, 1e7, 0); p.casual.wins = whole(s.casual.wins, 0, 1e7, 0); }
  if (Array.isArray(s.hist)) {
    p.hist = s.hist.filter((h) => h && typeof h === 'object').slice(0, HISTORY).map((h) => ({
      at: whole(h.at, 0, 1e14, 0), q: h.q === 'casual' ? 'casual' : 'ranked', mode: modeOf(h.mode), score: String(h.score || '').slice(0, 9),
      map: String(h.map || '').slice(0, 24), res: h.res === 1 ? 1 : h.res === 0.5 ? 0.5 : 0, delta: whole(h.delta, -999, 999, 0),
      rp: whole(h.rp, 0, 99999, 0), k: whole(h.k, 0, 9999, 0), d: whole(h.d, 0, 9999, 0), place: whole(h.place, 0, 99, 0), left: h.left ? 1 : 0,
    }));
  }
  for (const q of ['ranked', 'casual']) {
    const w = s.waits && s.waits[q];
    if (Array.isArray(w)) p.waits[q] = w.filter((x) => Number.isFinite(x) && x >= 0 && x < 600).slice(-WAITS);
  }
  if (s.drift && typeof s.drift === 'object') {
    for (const k of Object.keys(s.drift).slice(0, DRIFTS)) if (/^[0-9]{1,4}$/.test(k)) p.drift[k] = whole(s.drift[k], -600, 600, 0);
  }
  // Casual unless they chose Ranked; the saves before v 2 held 'ranked' for everybody who never chose
  p.queue = s.v >= 2 && s.queue === 'ranked' ? 'ranked' : 'casual';
  p.mode = s.mode === 'any' ? 'any' : modeOf(s.mode);
  p.len = s.len === 'long' ? 'long' : 'short';
  p.map = typeof s.map === 'string' ? s.map.slice(0, 24) : '';
  p.lastMap = typeof s.lastMap === 'string' ? s.lastMap.slice(0, 24) : '';
  return p;
}

export const placing = (p) => p.games < PLACEMENTS;
// The rank other people see: 0 until the placement matches are done.
export const shownRank = (p) => (placing(p) ? 0 : rankOf(p.rp).index);

export const expected = (mine, theirs) => 1 / (1 + Math.pow(10, (theirs - mine) / 400));

function remember(p, r, q, delta) {
  p.hist.unshift({
    at: whole(r.at, 0, 1e14, 0), q, mode: modeOf(r.mode), score: String(r.score || ''), map: String(r.map || ''), res: r.outcome, delta,
    rp: p.rp, k: r.k | 0, d: r.d | 0, place: r.place | 0, left: r.left ? 1 : 0,
  });
  p.hist.length = Math.min(p.hist.length, HISTORY);
}

export function rate(profile, r) {
  const p = cleanProfile(profile);
  const before = p.rp;
  const wasPlacing = placing(p);
  const k = K * (wasPlacing ? K_PLACING : 1) * (r.rounds === 7 ? LONG : 1);
  const parts = [];
  // free for all is scored by the place taken, so second of eight is nearly a win
  const ffa = r.mode === 'ffa' && r.n > 1;
  const score = r.left ? 0 : ffa ? (r.n - Math.min(r.n, Math.max(1, r.place))) / (r.n - 1) : r.outcome;
  const won = !r.left && (ffa ? r.place === 1 : r.outcome === 1);
  const good = !r.left && (ffa ? score >= 0.5 : r.outcome === 1);
  const draw = !r.left && !ffa && r.outcome === 0.5;
  if (r.left) {
    parts.push(['Left the match', LEAVE_COST]);
  } else {
    let base = k * (score - expected(Number.isFinite(r.mine) ? r.mine : before, Number.isFinite(r.theirs) ? r.theirs : before));
    if (good && base < 8) base = 8;                         // a good result is never a loss of rating
    if (!good && !draw && base > -4) base = -4;
    if (base < 0) base *= LOSS_SOFT;
    const label = ffa ? (won ? 'First place' : 'Place ' + r.place + ' of ' + r.n) : won ? 'Victory' : draw ? 'Draw' : 'Defeat';
    parts.push([label, Math.round(base)]);
    const avg = Math.max(1, r.avgPts || 0);
    const perf = Math.round(PERF * Math.max(-1, Math.min(1, ((r.pts || 0) / avg) - 1)));
    if (perf) parts.push([perf > 0 ? 'Played above the lobby' : 'Played below the lobby', perf]);
  }
  p.streak = good ? Math.max(1, p.streak + 1) : draw ? 0 : Math.min(-1, p.streak - 1);
  p.best = Math.max(p.best, p.streak);
  if (good && p.streak >= STREAK_FROM) parts.push([p.streak + ' wins in a row', Math.min(STREAK_MOST, (p.streak - STREAK_FROM + 1) * 2)]);
  let delta = parts.reduce((n, x) => n + x[1], 0);
  if (good && delta < 5) { parts.push(['Win bonus', 5 - delta]); delta = 5; }
  let after = Math.max(0, before + delta);
  // The shield: a loss that would cross a division's floor stops on it first; the next loss from there goes through.
  let shield = false;
  const floor = Math.min(RANKS - 1, Math.floor(before / STEP)) * STEP;
  if (!wasPlacing && !r.left && delta < 0 && before > floor && after < floor) { after = floor; shield = true; }
  if (after - before !== delta) {
    const back = after - before - delta;
    if (shield) parts.push(['Rank protected', back]); else parts.push(['Nothing below zero', back]);
    delta = after - before;
  }
  p.rp = after;
  p.games++;
  if (good) p.wins++; else if (draw) p.draws++; else p.losses++;
  const nowPlaced = wasPlacing && !placing(p);
  if (!placing(p)) p.peak = Math.max(p.peak, after);
  remember(p, Object.assign({}, r, { outcome: good ? 1 : draw ? 0.5 : 0 }), 'ranked', delta);
  const a = rankOf(before).index;
  const b = rankOf(after).index;
  return {
    profile: p,
    report: {
      before, after, delta, parts, placing: placing(p), placed: nowPlaced, played: p.games, streak: p.streak, shield, left: !!r.left,
      up: !wasPlacing && b > a, down: !wasPlacing && b < a,
    },
  };
}

export function casual(profile, r) {
  const p = cleanProfile(profile);
  p.casual.games++;
  if (r.outcome === 1) p.casual.wins++;
  remember(p, r, 'casual', 0);
  return p;
}

// The average of the person's own last waits in a queue, in seconds, or null before the first.
export function averageWait(p, queue) {
  const w = p.waits[queue];
  return w && w.length ? w.reduce((a, b) => a + b, 0) / w.length : null;
}
export function addWait(p, queue, seconds) {
  const w = p.waits[queue];
  w.push(Math.round(seconds * 10) / 10);
  while (w.length > WAITS) w.shift();
}
// Every step from 0 up, for the ladder of ranks on the Play screen.
export const ALL_RANKS = Array.from({ length: RANKS }, (_, i) => rankAt(i + 1));
