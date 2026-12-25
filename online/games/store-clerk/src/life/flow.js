// The clock of a match: break -> card -> open -> closing -> results -> (vote -> card ...) -> final result -> break.
// shared/lobby.js owns the Break Room, the countdown and the rematch. While its phase is 'play' this file is in charge.
import { CS, PHASE } from '../protocol.js';
import { MAPS, MAP_IDS } from '../data/maps.js';
import { CREW, DAYS, DAY_OF_MAP, MONTH, RIVAL, SHIFT } from '../data/shift.js';
import { UPGRADES } from '../data/upgrades.js';
import { defaultMap, lobby } from '../data/lobby.js';
import { fact } from '../sim/emit.js';
import { dist, freshRound, has, loadMap } from '../sim/state.js';
import { awake, clamp, left, shoppers } from './kit.js';
import { calmBuilding, startDirector, stepDirector } from './director.js';
import { bankDay, dayResult, finalResult, startScore } from './score.js';
import { say } from './speaker.js';
import { sendHome, storm } from './shoppers.js';
import { endTrouble } from './trouble.js';

const MATS = [{ x: 5, z: 5 }, { x: 8, z: 2.5 }, { x: 11, z: 5 }];
/** Upgrades whose rules work today. The others stay in the table and are not offered. */
export const READY = new Set(['sneakers', 'belt', 'jumbo', 'bolts', 'mop', 'loyalty', 'engines', 'soles', 'pallets', 'golf', 'insurance', 'billboard']);

/** Humans + half a point per helper, at least 2. Per team in Rival Stores. */
export function crewOf(S) {
  const n = S.clerks.reduce((sum, c) => sum + (c.st === CS.AWAY ? 0 : c.bot ? 0.5 : 1), 0);
  return clamp(Math.round(S.round.mode === 'rival' ? n / 2 : n), 2, 8);
}
/** People who may vote: here, awake, not bots. */
const people = (S, ctx) => ctx.seats.filter((s) => !s.isBot && s.connected && S.clerks.some((c) => c.seat === s.id && awake(c)));

// ------------------------------------------------------------------------------------------------ match and days

export function startMatch(S, ctx) {
  const F = S.life.flow, opts = S.lobby.opts, mode = ['team', 'rival', 'month'].includes(opts.mode) ? opts.mode : 'team';
  const store = opts.store !== 'auto' && MAPS[opts.store]?.modes.includes(mode) ? opts.store : null, single = opts.length === 'day' || mode === 'month';
  Object.assign(F, { on: true, single, votes: {}, shut: -1, map: null });
  S.life.week = {};
  let day = 0;
  if (mode === 'team') {
    // 'auto' is the next day of the week: a rematch of a single day moves on, a full week always starts on its first day.
    day = store ? DAY_OF_MAP[store] ?? 0 : single ? (F.repeat >= 0 ? F.repeat : (F.line ?? 0) % DAYS.length) : 0;
  } else F.map = store ?? (mode === 'month' ? (ctx.seats.length > 4 ? 'big-box' : defaultMap.month) : defaultMap.rival);
  F.repeat = -1;
  const n = S.round.n;
  S.round = { ...freshRound(), n, mode, day, week: mode === 'team' ? Array(day).fill(null) : [] };
  for (const c of S.clerks) c.team = mode === 'rival' ? Number(S.lobby.seats[c.seat]?.team ?? c.id % 2) || 0 : 0;
  startDay(S, ctx, day);
}
/** Load the store and show the card. Nobody can move until the doors open. */
export function startDay(S, ctx, day) {
  const F = S.life.flow, r = S.round, mode = r.mode, map = mode === 'team' ? DAYS[day].map : F.map, length = mode === 'team' ? DAYS[day].length : mode === 'rival' ? RIVAL.length : MONTH.length;
  loadMap(S, map, { stock: SHIFT.startStock });
  r.crew = crewOf(S);
  const opens = Math.round(S.t + SHIFT.card * 1000);
  Object.assign(r, {
    n: r.n + 1, phase: PHASE.CARD, map, day, opensAt: opens, closesAt: opens + length * 1000, until: opens, mats: [], rush: false, last: false, hands: false, sale: -1, result: null,
    stars: mode === 'team' ? DAYS[day].stars.map((p) => Math.round((p * CREW.stars[r.crew]) / 10) * 10) : [0, 0, 0],
    limit: mode === 'month' ? MONTH.slips : CREW.slips[r.crew],
  });
  Object.assign(S.life, { later: [], q: [], boss: null, vans: [], truck: null, leak: null, fuse: null, fights: [], bots: {} });
  Object.assign(F, { votes: {}, shut: -1, stand: {}, picks: 0 });
  startScore(S);
  startDirector(S);
  fact(S, 'card');
  ctx.save();
}
function openDoors(S, ctx) {
  S.round.phase = PHASE.OPEN;
  S.round.until = S.round.closesAt;
  for (const p of Object.values(S.life.people)) p.still = 0;
  fact(S, 'open');
  say(S, 'open');
  ctx.save();
}
function closeDoors(S, ctx, seconds = SHIFT.closing) {
  const r = S.round;
  Object.assign(r, { phase: PHASE.CLOSING, until: S.t + seconds * 1000, rush: false, sale: -1 });
  calmBuilding(S);
  endTrouble(S);
  sendHome(S);
  fact(S, 'close');
  ctx.save();
}
/** Too many slips on the spike. */
function shutStore(S, ctx, team) {
  const F = S.life.flow;
  F.shut = team;
  closeDoors(S, ctx, 4);
  fact(S, 'shut', { team });
  say(S, 'closed');
  for (const n of shoppers(S)) if (n.b && n.b.mode !== 'storm' && n.b.mode !== 'leave') n.b.mode = 'storm', (n.b.t = 0);
}

/** Which map comes after this day, '' at the end. */
function following(S) {
  const r = S.round, F = S.life.flow;
  if (F.single) return '';
  if (r.mode === 'team') return DAYS[r.day + 1]?.map ?? '';
  if (r.mode === 'rival') return Math.max(...r.wins) >= 2 || r.day >= RIVAL.best - 1 ? '' : r.map;
  return '';
}
function showResults(S, ctx) {
  const F = S.life.flow, r = S.round;
  sendHome(S, true);
  S.point = null;
  r.last = r.rush = r.hands = false;
  let result = dayResult(S, ctx);
  if (r.mode === 'rival' && result.winner >= 0) r.wins[result.winner]++, fact(S, 'dayWon', { team: result.winner });
  if (r.mode === 'team') {
    r.week = r.week.slice();
    r.week[r.day] = result.stars;
    if (F.single) F.line = (r.day + 1) % DAYS.length;
  }
  bankDay(S, result);
  result.next = following(S);
  r.phase = PHASE.RESULTS;
  F.votes = {};
  if (F.single) {
    // One day only: this page is the end. The lobby counts the rematch votes under it.
    result.final = true;
    if (r.mode === 'team') result.next = DAYS[F.line].map;
    r.result = result;
    F.on = false;
    r.until = Math.round(S.t + lobby.def.resultsMs);
    lobby.finish(S.lobby, result, ctx);
    return;
  }
  r.result = result;
  r.until = Math.round(S.t + SHIFT.results * 1000);
  ctx.save();
}
/** After the results page. */
function goOn(S, ctx) {
  const F = S.life.flow, r = S.round, votes = Object.values(F.votes), again = votes.filter((v) => v === 'again').length;
  if (again && again * 2 >= votes.length) {
    if (r.mode === 'rival' && r.result?.winner >= 0) r.wins[r.result.winner]--;
    return startDay(S, ctx, r.day);
  }
  if (!following(S)) return finish(S, ctx);
  startVote(S, ctx);
}
function finish(S, ctx, now = false) {
  const F = S.life.flow, r = S.round, result = finalResult(S, ctx, r.result ?? dayResult(S, ctx));
  r.result = result;
  r.phase = PHASE.RESULTS;
  F.on = false;
  lobby.finish(S.lobby, result, ctx);
  r.until = S.lobby.endsAt;
  if (now) S.lobby.endsAt = 0;
}

// ------------------------------------------------------------------------------------------------ the vote on the mats

/** Three things that nobody owns yet. */
export function offer(S) {
  const r = S.round, mine = new Set(r.upgrades.flat()), list = UPGRADES.filter((u) => READY.has(u.id) && !mine.has(u.id) && (!u.modes || u.modes.includes(r.mode)));
  return S.rng.shuffle(list).slice(0, 3).map((u, i) => ({ id: u.id, ...MATS[i] }));
}
function startVote(S, ctx) {
  const r = S.round, mats = offer(S), day = r.day;
  if (!mats.length) return startDay(S, ctx, day + 1);
  const stars = r.week[day] ?? 0, result = r.result;
  loadMap(S, 'break-room');
  Object.assign(r, { n: r.n + 1, phase: PHASE.VOTE, day, mats, until: Math.round(S.t + SHIFT.vote * 1000), result: null });
  Object.assign(S.life.flow, { stand: Object.fromEntries(mats.map((m) => [m.id, 0])), picks: r.mode === 'team' && stars >= 3 ? 2 : 1, loser: r.mode === 'rival' && result ? 1 - result.winner : -1, alone: 0 });
  S.life.bots = {};
  ctx.save();
}
/** Weight of the clerks on a mat. Helpers count half, so nobody is outvoted by machines. */
export const onMat = (S, m, team = -1) => S.clerks.reduce((n, c) => n + (awake(c) && c.y < 0.5 && dist(c, m) < 1.05 && (team < 0 || c.team === team) ? (c.bot ? 0.45 : 1) : 0), 0);
function stepVote(S, dt, ctx) {
  const r = S.round, F = S.life.flow, humans = S.clerks.filter((c) => !c.bot && awake(c));
  for (const m of r.mats) if (onMat(S, m)) F.stand[m.id] += dt;
  // Everybody agrees? Then do not wait.
  const one = humans.length && r.mats.find((m) => humans.every((c) => dist(c, m) < 1.05));
  F.alone = one ? F.alone + dt : 0;
  if (F.alone > 2.5 && r.until - S.t > 1200) r.until = Math.round(S.t + 1000);
  if (S.t < r.until) return;
  const pick = (team, n) => {
    const own = r.upgrades[Math.max(0, team)], rows = r.mats.map((m) => [m.id, onMat(S, m, team), F.stand[m.id]]).sort((a, b) => b[1] - a[1] || b[2] - a[2]);
    for (const [id, votes] of rows.slice(0, n)) if (!own.includes(id)) own.push(id), fact(S, 'picked', { id, team: Math.max(0, team), n: Math.round(votes) });
  };
  r.upgrades = r.upgrades.map((l) => l.slice());
  if (r.mode === 'rival') pick(0, F.loser === 0 ? 2 : 1), pick(1, F.loser === 1 ? 2 : 1);
  else pick(-1, F.picks);
  startDay(S, ctx, r.day + 1);
}

// ------------------------------------------------------------------------------------------------ every step

/** Back to the Break Room, after a match or at the very start. */
export function breakRoom(S, ctx) {
  const F = S.life.flow;
  F.on = false;
  const { n, week } = S.round;
  S.round = { ...freshRound(), n: n + 1, mode: S.lobby?.opts?.mode ?? 'team', week: S.round.mode === 'team' ? week : [] };
  Object.assign(S.life, { later: [], q: [], boss: null, vans: [], truck: null, leak: null, fuse: null, fights: [], bots: {}, dir: null, tally: null, values: {} });
  loadMap(S, 'break-room');
  ctx.save();
}
export function stepFlow(S, dt, ctx) {
  const F = S.life.flow, change = lobby.step(S.lobby, ctx);
  if (change === 'play') startMatch(S, ctx);
  else if (change === 'lobby' && (S.round.map !== 'break-room' || F.on || S.round.phase !== PHASE.BREAK)) breakRoom(S, ctx);
  const r = S.round;
  if (S.lobby.phase !== 'play') {
    // The room fell back to the lobby while a day was running (nobody left to play it).
    if (F.on) breakRoom(S, ctx);
    return;
  }
  if (!F.on) return;
  if (r.phase === PHASE.CARD) {
    if (S.t >= r.until) openDoors(S, ctx);
  } else if (r.phase === PHASE.OPEN) {
    stepDirector(S, dt, ctx);
    const full = r.mode === 'rival' ? [0, 1].find((k) => S.slips[k] >= r.limit) : S.slips[0] >= r.limit ? 0 : undefined;
    if (full !== undefined && !(S.lobby.opts.calm && r.mode === 'team')) shutStore(S, ctx, full);
    else if (S.t >= r.closesAt) closeDoors(S, ctx);
  } else if (r.phase === PHASE.CLOSING) {
    stepDirector(S, dt, ctx);
    const queueing = S.tills.some((t) => t.queue.length);
    if (S.t >= r.until || (!queueing && r.until - S.t < (SHIFT.closing - 2.5) * 1000 && F.shut < 0)) showResults(S, ctx);
  } else if (r.phase === PHASE.RESULTS) {
    const here = people(S, ctx);
    if (S.t >= r.until || (here.length && here.every((s) => F.votes[s.id]))) goOn(S, ctx);
  } else if (r.phase === PHASE.VOTE) stepVote(S, dt, ctx);
}

/** Action next on the results page. */
export function voteNext(S, seat, go, ctx) {
  const F = S.life.flow, r = S.round;
  if (!['next', 'again', 'stop'].includes(go)) throw Error('Unknown choice');
  if (go === 'stop') {
    if (!seat.isHost && !ctx.solo) throw Error('Only the host can do that');
    if (S.lobby.phase === 'results') S.lobby.endsAt = 0;
    else if (S.lobby.phase === 'play') finish(S, ctx, true);
    return true;
  }
  if (S.lobby.phase === 'results') {
    // The match is over: both buttons ask for a rematch, 'again' for the same day.
    if (go === 'again') F.repeat = r.mode === 'team' && F.single ? r.day : -1;
    lobby.action(S.lobby, seat, 'rematch', { vote: true }, ctx);
    return true;
  }
  if (r.phase !== PHASE.RESULTS || !F.on) throw Error('Not now');
  F.votes[seat.id] = go;
  return true;
}
void MAP_IDS, has, left, storm;
