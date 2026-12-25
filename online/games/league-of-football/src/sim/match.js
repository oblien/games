// Match flow: warm-up, kick-offs, halves, goals, cards, golden goal, results. Owner: core.
import { ARENAS } from '../data/arenas.js';
import { AWARDS, POINTS } from '../data/awards.js';
import { readyBoosts } from '../data/boosts.js';
import { HEROES, readyHeroes } from '../data/heroes.js';
import { TEAMS } from '../data/modes.js';
import { BOT_CAST, KEEPER_CAST } from '../data/bots.js';
import { CHAIN, FLOW, FLUX, ULT } from '../data/tuning.js';
import { ACT, SLOTS, STATUS, attackZ, elementId, isKeeper, point, teamOf } from '../protocol.js';
import { addBall, bodies, emit, mainBall, newBall, newBody, say, setAct } from './state.js';
import { gainUlt } from './play.js';
import { clearPowers, onBoost, onImpact } from './powers/index.js';

/**
 * Fill the slots. people: [{ seat: seatId, name, team, hero, keeper?: true }] in join order. Everybody else becomes a bot.
 * Who asked for it (keeper) or the last person of a full team is the Warden. A hero is unique inside a team.
 */
export function fillTeams(w, people = []) {
  w.bodies = Array(SLOTS).fill(null);
  const cast = w.rng.shuffle(BOT_CAST);
  for (const team of [0, 1]) {
    const mine = people.filter((p) => p.team === team), used = new Set();
    const slots = [...Array(w.perTeam).keys()].map((i) => team * 4 + i).concat(team * 4 + 3);
    const goalie = mine.find((p) => p.keeper) ?? (mine.length > w.perTeam ? mine[w.perTeam] : null);
    if (goalie) mine.splice(mine.indexOf(goalie), 1);
    for (const slot of slots) {
      const keeper = isKeeper(slot), person = keeper ? goalie : mine.shift();
      let hero = keeper ? 'warden' : person?.hero;
      if (!keeper) {
        const pool = readyHeroes().filter((h) => !used.has(h));
        if (!HEROES[hero]?.ready || used.has(hero)) hero = pool.length ? (person ? pool[0] : w.rng.pick(pool)) : w.rng.pick(readyHeroes());
        used.add(hero);
      }
      const c = keeper ? { name: KEEPER_CAST[team], habit: 'steady', line: '' } : cast.pop() ?? BOT_CAST[slot % BOT_CAST.length];
      const b = (w.bodies[slot] = newBody(slot, hero, { seat: person?.seat ?? null, name: person?.name ?? c.name, bot: { level: w.level, habit: c.habit, line: c.line, name: c.name } }));
      if (person) b.pick = HEROES[person.hero]?.ready ? person.hero : null;
      if (keeper && person) b.wardenTurns = 1;
    }
  }
}
/** A person takes over a bot: the one farthest from the ball on the given team, heroes before Wardens. @returns {number} slot or -1 */
export function takeBody(w, seat, name, team, hero, slot = -1) {
  const ball = mainBall(w), dist = (b) => (ball ? Math.hypot(b.x - ball.x, b.z - ball.z) : 0) - (b.keeper ? 1000 : 0) - (ball?.owner === b.slot ? 500 : 0);
  const open = bodies(w).filter((b) => b.seat === null && (slot < 0 ? b.team === team : b.slot === slot)).sort((a, b) => dist(b) - dist(a));
  const b = open[0];
  if (!b) return -1;
  Object.assign(b, { seat, name, auto: false, idleAt: w.time, buffer: null, loadAt: 0 });
  b.wantHero = hero && hero !== b.hero ? hero : null;
  emit(w, 'joined', { s: b.slot, name });
  return b.slot;
}
export function dropBody(w, seat) {
  const b = w.bodies.find((o) => o?.seat === seat);
  if (!b) return;
  emit(w, 'left', { s: b.slot, name: b.name });
  b.seat = null; b.auto = false; b.name = b.bot.name;
}
/** Two people of one team change places: the Warden becomes a hero and the other way round. Points and name move with the person. */
export function swapBodies(w, a, b) {
  const keep = (x) => ({ seat: x.seat, name: x.name, auto: x.auto, idleAt: x.idleAt, stats: x.stats, ult: x.ult, pick: x.pick ?? (x.keeper ? null : x.hero), wardenTurns: x.wardenTurns, wantHero: x.wantHero });
  const A = keep(a), B = keep(b);
  Object.assign(a, B); Object.assign(b, A);
  for (const x of [a, b]) {
    x.modsOf = ''; x.buffer = null; x.loadAt = 0;
    if (x.keeper) { x.boosts = []; x.wardenTurns++; continue; }
    const free = (h) => HEROES[h]?.ready && !w.bodies.some((o) => o && o !== x && o.team === x.team && o.hero === h);
    if (x.pick && free(x.pick)) x.hero = x.pick;
    if (x.seat !== null) emit(w, 'joined', { s: x.slot, name: x.name });
  }
}
/** Only people in a team and nobody asked to stay in goal: everybody takes a turn. */
export function rotateWardens(w, stay = []) {
  for (const team of [0, 1]) {
    const all = bodies(w).filter((b) => b.team === team), goalie = all.find((b) => b.keeper);
    if (!goalie || goalie.seat === null || stay.includes(goalie.seat) || all.some((b) => b.seat === null)) continue;
    const next = all.filter((b) => !b.keeper).sort((x, y) => x.wardenTurns - y.wardenTurns || x.slot - y.slot)[0];
    if (next) swapBodies(w, goalie, next);
  }
}
/** Hero changes wait for a pause. */
function swapHeroes(w) {
  for (const b of bodies(w)) {
    const h = b.wantHero;
    b.wantHero = null;
    if (!h || b.keeper || !HEROES[h]?.ready || w.bodies.some((o) => o && o !== b && o.team === b.team && o.hero === h && o.seat !== null)) continue;
    const twin = w.bodies.find((o) => o && o !== b && o.team === b.team && o.hero === h);
    if (twin) twin.hero = b.hero;
    b.hero = h; b.pick = b.seat === null ? b.pick : h; b.ult = Math.min(b.ult, 50); b.skillAt = w.time;
  }
}

export function setPhase(w, phase, seconds = 0) {
  w.phase = phase; w.phaseAt = w.time; w.phaseUntil = seconds ? w.time + seconds * 1000 : 0;
  emit(w, 'phase', { p: phase, half: w.half });
}
/** Everybody to his place. Mirrored spots are jittered: exactly mirrored kick-offs are always won by the same side. */
export function lineUp(w, owner) {
  const a = ARENAS[w.arena];
  clearPowers(w);
  w.balls = []; w.held = null;
  const spots = [[0, 7], [-0.42, 11], [0.42, 11]];
  for (const b of bodies(w)) {
    const own = -attackZ(b.team), [sx, sz] = b.keeper ? [0, a.halfL - 1.6] : spots[b.slot & 3], j = () => (b.keeper ? 0 : w.rng.range(-0.4, 0.4));
    Object.assign(b, { x: sx * a.halfW * own + j(), y: 0, z: own * Math.min(sz, a.halfL - 4) + j(), vx: 0, vy: 0, vz: 0, yaw: b.team === 0 ? Math.PI : 0, act: ACT.none, status: STATUS.none, dash: null, slide: null, buffer: null, aftertouch: null, loadAt: 0, retrapAt: 0, tackleAt: 0, hopAt: 0, shoulder: 0, hands: false, flux: Math.max(b.flux, 60) });
    // Bots start with a clear head.
    const { level, habit, line, name, calm } = b.bot;
    b.bot = { level, habit, line, name, ...(calm ? { calm } : {}) };
  }
  const ball = addBall(w, newBall(w));
  w.kickoff = owner;
  if (owner === 2) { ball.y = FLOW.crystal; return ball; } // the crystal lowers it during the count and lets go at the whistle
  const starter = bodies(w).filter((b) => b.team === owner && !b.keeper).sort((x, y) => (x.seat === null) - (y.seat === null))[0];
  if (starter) { starter.x = 0; starter.z = -attackZ(owner) * 0.7; ball.owner = ball.last = starter.slot; starter.graceUntil = w.time + 4000; }
  return ball;
}
const startBall = (ball, n) => { if (!ball || n <= 0) return; ball.charge = Math.min(2, n); ball.els = Array(ball.charge).fill('rune'); ball.chain = Array(ball.charge).fill(-1); };

/** From the lobby into a match. */
export function startMatch(w, { first = false } = {}) {
  for (const b of bodies(w)) { b.ult = 0; b.boosts = b.boosts.slice(0, 1); }
  w.score = [0, 0]; w.half = 1; w.clock = w.mode === 'duel' ? FLOW.duelLimit : w.halfTime; w.golden = false; w.surge = false; w.emptyNets = false; w.first = first; w.best = null; w.overAt = 0;
  lineUp(w, 2);
  setPhase(w, 'intro', FLOW.intro);
}
function kickOff(w, owner, chargeN = 0, seconds = FLOW.kickoff) {
  swapHeroes(w);
  startBall(lineUp(w, owner), chargeN);
  w.overAt = 0;
  setPhase(w, 'kickoff', seconds);
}
export function onGoal(w, ball, team) {
  if (w.phase === 'warmup') { emit(w, 'goal', { team, s: ball.last, own: false, value: 0, chain: [], kmh: ball.shot?.kmh ?? 0, dist: 0, golden: false, score: [0, 0], p: point(ball), combo: null }); w.respawn = w.time + 1500; return; }
  if (w.phase !== 'play' && w.phase !== 'golden') return;
  // Parried or blocked into the net still belongs to the shooter.
  const shot = ball.shot ?? (ball.was && w.time - ball.was.until < 0 && teamOf(ball.was.by) === team ? ball.was : null), by = shot?.by ?? ball.last, scorer = w.bodies[by] ?? null, own = !!scorer && scorer.team !== team;
  const value = own ? 1 : CHAIN.value[shot?.charge ?? 0] + (scorer?.sock ? 1 : 0), golden = w.phase === 'golden';
  w.score[team] += value;
  const dist = shot ? Math.round(Math.hypot(shot.x - w.goal.x, shot.z - attackZ(team) * ARENAS[w.arena].halfL)) : 0, lastPass = !own && shot?.from >= 0 ? w.bodies[shot.from] : null;
  if (scorer && !own) {
    const s = scorer.stats;
    s.goals++; s.points += (value > 1 ? POINTS.fluxGoal : POINTS.goal) + (golden ? POINTS.golden : 0); if (value > 1) s.flux++;
    s.longest = Math.max(s.longest, dist);
    scorer.flux = Math.min(FLUX.max, scorer.flux + FLUX.goal);
    gainUlt(w, scorer, ULT.goal);
    if (lastPass && lastPass !== scorer) { lastPass.stats.assists++; lastPass.stats.points += POINTS.assist; gainUlt(w, lastPass, ULT.assist); }
    if (value > 1) for (const slot of new Set(shot?.chain ?? [])) { const o = w.bodies[slot]; if (o && o !== scorer && o !== lastPass && o.team === team) { o.stats.points += POINTS.chainPass; gainUlt(w, o, ULT.pass); } }
  } else if (scorer) { scorer.stats.own++; scorer.stats.points += POINTS.ownGoal; }
  for (const b of bodies(w)) if (b.team !== team) gainUlt(w, b, ULT.conceded);
  const combo = !own && shot ? comboOf(w, ball, shot) : null;
  if (combo && scorer) { scorer.stats.combos++; scorer.stats.points += POINTS.combo; }
  const weight = 1 + (shot?.charge ?? 0) + (combo ? 1 : 0) + dist / 20 + (shot?.volley ? 1 : 0) + (golden ? 2 : 0);
  const best = !w.best || weight > w.best.weight;
  if (best) w.best = { weight: Math.round(weight * 100) / 100, at: Math.round(w.time), s: by };
  w.lastGoal = { team, by, golden };
  emit(w, 'goal', { team, s: by, own, value, chain: own ? [] : [...new Set([...(shot?.chain ?? []), lastPass?.slot ?? -1])].filter((x) => x >= 0 && x !== by && teamOf(x) === team), kmh: shot?.kmh ?? 0, dist, golden, score: [...w.score], p: point(ball), combo, best });
  if (scorer && !own) setAct(w, scorer, ACT.cheer, 2.4);
  if (shot?.charge >= 3) onImpact(w, ball, null);
  ball.fuseAt = 0; ball.charge = 0;
  setPhase(w, 'goal', FLOW.goalSlow + FLOW.goalCheer + FLOW.goalReplay);
  w.skip = {};
}
function comboOf(w, ball, shot) {
  if (shot.charge >= 3 && new Set((shot.els ?? []).filter((e) => e !== 'rune')).size >= 3) return 'fullHouse';
  if (shot.volley && shot.up) return 'slamDunk';
  if (w.time - (w.blastAt ?? -1e9) < 3000) return 'demolition';
  if (w.time - (ball.rampartAt ?? -1e9) < 1500 || (ball.wallAt > shot.at && w.time - ball.wallAt < 1500)) return 'pinball';
  return null;
}
/** Cards for everybody with a seat, bots choose by themselves. */
function openDraft(w) {
  const normal = readyBoosts(), wild = readyBoosts(true), seats = {};
  for (const b of bodies(w)) {
    if (b.keeper) continue;
    const behind = w.score[1 - b.team] - w.score[b.team], pool = w.rng.shuffle(normal.filter((id) => !b.boosts.includes(id)));
    const cards = pool.slice(0, behind > 0 ? 4 : 3);
    if (behind >= 2 && wild.length) cards[cards.length - 1] = w.rng.pick(wild);
    seats[b.slot] = { cards, picked: null };
  }
  w.draft = { until: w.time + FLOW.halfPick * 1000, seats };
}
export function pickCard(w, b, i) {
  const row = w.draft?.seats[b.slot], id = row?.cards[i];
  if (!id || row.picked) return false;
  row.picked = id;
  b.boosts.push(id);
  onBoost(w, b, id);
  emit(w, 'boost', { s: b.slot, id });
  return true;
}
function closeDraft(w) {
  if (!w.draft) return;
  for (const [slot, row] of Object.entries(w.draft.seats)) if (!row.picked && w.bodies[slot]) pickCard(w, w.bodies[slot], w.rng.int(0, row.cards.length - 1));
  w.draft = null;
}

/** Golden goal: both goals grow until somebody scores. */
function growGoals(w) {
  const a = ARENAS[w.arena], steps = w.golden ? Math.floor(w.clock / FLOW.goldenGrow) : 0;
  w.goal.w = Math.min(FLOW.goldenMaxWidth, a.goalW + steps * FLOW.goldenWidth); w.goal.h = Math.min(FLOW.goldenMaxHeight, a.goalH + steps * FLOW.goldenHeight);
}
/** Clock and phases. Returns 'end' once, when the results are due. */
export function stepMatch(w, dt) {
  const left = w.phaseUntil ? w.phaseUntil - w.time : 0, over = w.phaseUntil && left <= 0;
  if (w.phase === 'warmup') {
    if (w.respawn && w.time > w.respawn) { w.respawn = 0; w.balls = []; }
    if (!w.balls.length) { const o = addBall(w, newBall(w, w.rng.range(-2, 2), 6, w.rng.range(-2, 2))); o.looseAt = w.time; }
  } else if (w.phase === 'intro') { if (over) kickOff(w, 2, w.first ? 1 : 0); }
  else if (w.phase === 'kickoff') {
    if (over) {
      setPhase(w, w.golden ? 'golden' : 'play'); emit(w, 'whistle', {});
      const o = mainBall(w);
      if (o) { o.looseAt = w.time; if (w.held && o.owner < 0) Object.assign(o, w.held); }
      w.held = null;
    }
  } else if (w.phase === 'play') {
    w.clock = Math.max(0, w.clock - dt);
    if (w.half === 2 && !w.surge && w.clock <= Math.min(FLOW.surge, w.halfTime / 2)) { w.surge = true; emit(w, 'surge', {}); }
    // The half ends when the ball is not on its way into a goal, but nobody waits longer than two seconds.
    if (w.clock <= 0) { w.overAt ||= w.time + FLOW.lastShot * 1000; const o = mainBall(w); if (!o || o.owner >= 0 || !(o.shot || o.was) || w.time >= w.overAt) return endHalf(w); }
  } else if (w.phase === 'golden') {
    w.clock += dt;
    growGoals(w);
    if (w.clock > FLOW.emptyNets && !w.emptyNets) { w.emptyNets = true; emit(w, 'nets', {}); }
  } else if (w.phase === 'goal') {
    const people = bodies(w).filter((b) => b.seat !== null && !b.auto), skipped = people.length && people.every((b) => w.skip[b.slot]) && w.time - w.phaseAt > (FLOW.goalSlow + FLOW.goalCheer) * 1000;
    if (over || skipped) afterGoal(w);
  } else if (w.phase === 'half') {
    if (w.draft) {
      for (const b of bodies(w)) if ((b.seat === null || b.auto) && !b.keeper && !w.draft.seats[b.slot]?.picked && w.time > w.phaseAt + 1500 + b.slot * 400) pickCard(w, b, w.rng.int(0, 2));
      if (w.time > w.draft.until || Object.values(w.draft.seats).every((r) => r.picked)) closeDraft(w);
    }
    if (over) { closeDraft(w); w.half = 2; w.clock = w.halfTime; kickOff(w, 2); }
  } else if (w.phase === 'end' && over) { w.phaseUntil = 0; return 'end'; }
  return null;
}
function afterGoal(w) {
  const g = w.lastGoal, conceded = 1 - g.team;
  if (g.golden) return finish(w);
  if (w.half === 2 && Math.abs(w.score[0] - w.score[1]) >= FLOW.mercy) return finish(w);
  if (w.clock <= 0) return endHalf(w);
  kickOff(w, conceded, Math.min(2, Math.max(0, w.score[g.team] - w.score[conceded])), FLOW.kickoffAfterGoal);
}
function endHalf(w) {
  emit(w, 'whistle', {});
  if (w.half === 1) { setPhase(w, 'half', w.useBoosts ? FLOW.half : 5); rotateWardens(w, w.stayKeepers); lineUp(w, 2); if (w.useBoosts) openDraft(w); return null; }
  if (w.score[0] === w.score[1]) {
    w.half = 3; w.golden = true; w.surge = true; w.clock = 0;
    for (const b of bodies(w)) b.ult = Math.max(50, b.ult);
    kickOff(w, 2);
    return null;
  }
  return finish(w);
}
/**
 * Go on after a host reload or a host change. net/rules.js has already put back bodies, score, clock and half.
 * d: the saved match. Without d.balls: a short count and a jump ball. With d.balls (handover) everybody keeps his place and the ball its flight.
 */
export function resumeMatch(w, d) {
  growGoals(w);
  const phase = d.phase, exact = d.balls?.length && ['play', 'golden', 'kickoff'].includes(phase);
  lineUp(w, 2);
  if (phase === 'goal' && w.lastGoal) return afterGoal(w);
  if (phase === 'end') return finish(w);
  if (phase === 'half') {
    setPhase(w, 'half', w.useBoosts ? FLOW.half : 5);
    if (w.useBoosts && d.draft) w.draft = { until: w.time + FLOW.halfPick * 1000, seats: d.draft };
    return;
  }
  if (exact) {
    for (const r of d.bodies ?? []) { const b = w.bodies[r.slot]; if (b && r.at) [b.x, b.z, b.yaw] = r.at; }
    const { hands, ...o } = d.balls[0], ball = Object.assign(mainBall(w), o), b = w.bodies[ball.owner];
    ball.last = ball.owner >= 0 ? ball.owner : (o.last ?? -1);
    if (ball.charge >= 3) ball.fuseAt = w.time + (FLOW.resume + CHAIN.fuseSurge) * 1000;
    if (b) { b.hands = !!hands; b.graceUntil = w.time + 2500; b.holdUntil = w.time + 4500; }
    w.held = { vx: ball.vx, vy: ball.vy, vz: ball.vz, x: ball.x, y: ball.y, z: ball.z };
    w.kickoff = 2;
  }
  setPhase(w, 'kickoff', exact ? FLOW.resume : FLOW.kickoff);
}
function finish(w) {
  setPhase(w, 'end', FLOW.end);
  const win = w.score[0] > w.score[1] ? 0 : 1;
  for (const b of bodies(w)) setAct(w, b, b.team === win ? ACT.dance : ACT.sad, 30);
  return null;
}

/** Everything the results screen needs. Rows are ordered by points. `slot` lets the view build the podium. */
export function results(w) {
  const all = bodies(w).sort((a, b) => b.stats.points - a.stats.points || b.stats.passes - a.stats.passes), win = w.score[0] > w.score[1] ? 0 : 1;
  const id = (b) => b.seat ?? 'bot-' + b.slot, best = all[0], taken = new Set(), awards = [];
  const mean = (k) => Math.max(0.5, all.reduce((s, b) => s + b.stats[k], 0) / all.length);
  for (const b of all) {
    if (b === best) continue;
    let pick = null, score = -1;
    for (const a of AWARDS) {
      const v = b.stats[a.stat];
      if (taken.has(a.id) || v < a.min) continue;
      const lead = a.low ? 0.4 : v / mean(a.stat), top = !a.low && all.every((o) => o.stats[a.stat] <= v);
      if (lead + (top ? 1 : 0) > score) { score = lead + (top ? 1 : 0); pick = a; }
    }
    pick ??= AWARDS.at(-1);
    taken.add(pick.id);
    awards.push({ icon: pick.icon, title: pick.title, player: id(b), name: b.name, slot: b.slot, color: TEAMS[b.team].color, text: pick.text.replace('{n}', Math.round(b.stats[pick.stat])) });
  }
  const row = (b) => ({ id: id(b), slot: b.slot, name: b.name, color: TEAMS[b.team].color, bot: b.seat === null, hero: b.hero, points: b.stats.points, goals: b.stats.goals, assists: b.stats.assists, steals: b.stats.steals, saves: b.stats.saves, passes: b.stats.passes, flux: b.stats.flux });
  return { title: TEAMS[win].name + ' WINS ' + Math.max(...w.score) + ' : ' + Math.min(...w.score), subtitle: w.golden ? 'Golden goal' : '', win, score: [...w.score], winners: all.filter((b) => b.team === win).map((b) => ({ id: id(b), name: b.name, color: TEAMS[b.team].color })), rows: all.map(row), awards, mvp: { id: id(best), slot: best.slot, name: best.name, color: TEAMS[best.team].color, text: best.stats.points + ' points' }, replay: w.best?.at ?? 0 };
}
export { elementId, teamOf };
