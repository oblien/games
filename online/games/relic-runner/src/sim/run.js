// One run from the first step to the gate: bodies, loose masks, traps, snatches, bells. The host owns it.
// Bodies of people advance by claim(), bodies of bots and silent players by the host itself.
import { BELL, BODIES, BODY, DIVE, DT, HZ, LANE, MASK, POINTS, RATE, RUN, ticks } from '../config.js';
import { createRng } from '../../../../shared/rng.js';
import { ACT } from './blocks.js';
import { makeBody, press, roadOf, shove, stepBody, stumble } from './body.js';
import { buildCourse, createField } from './course.js';
import { canSteer, diveEnd, diveOffset, divePast, diveX, halfOf, laneAt, makeDive, spotOf, threat } from './dive.js';
import { distK, leadAt, speedK } from './pace.js';
import { TRAPS, place } from './traps.js';

export function bellTimes(n) {
  const table = BODIES[Math.max(1, Math.min(8, n))], count = table.length - 1;
  const last = n <= 5 ? BELL.lastSmall : BELL.lastBig;
  return Array.from({ length: count }, (_, i) => ({ k: ticks(count > 1 ? BELL.first + ((last - BELL.first) * i) / (count - 1) : last), keep: table[i + 1] }));
}
/** players: [{ id, family }] in seat order. The index is `who` everywhere below */
export function createRun({ seed = 1, players, tune = {} }) {
  const n = players.length, rng = createRng('run-' + seed);
  const run = {
    seed, k: 0, end: ticks(RUN.length), n, tune: { lead: MASK.lead, rate: 1, density: 1, ...tune },
    players: players.map((p, i) => ({ id: p.id, family: p.family ?? ['log', 'beam', 'twins', 'rift'][i % 4], coins: 0, points: 0, snatches: 0, lost: 0, worn: 0 })),
    bodies: [], masks: [], traps: [], bells: bellTimes(n), events: [], nextTrap: 1, nextDive: 1, nextBody: 0, over: false, lastDive: -999,
  };
  run.course = buildCourse(seed, { density: run.tune.density });
  run.field = createField(run.course, () => run.traps);
  const order = rng.shuffle(players.map((_, i) => i)), first = BODIES[Math.max(1, Math.min(8, n))][0];
  order.forEach((who, i) => {
    if (i < first) addBody(run, who, { d: first === 1 ? 0 : 5 - (10 * i) / (first - 1), lane: (i % 3) - 1, safe: ticks(RUN.calm) });
    else loosen(run, who, (i % 3) - 1);
  });
  return run;
}
export const maskOf = (run, who) => run.masks.find((m) => m.who === who);
export const bodyOf = (run, who) => run.bodies.find((b) => b.who === who);
const emit = (run, name, data) => run.events.push({ name, k: run.k, ...data });

function addBody(run, who, { d, lane, safe }) {
  const b = makeBody(run.k, d, lane);
  b.safe = run.k + safe;
  run.bodies.push({ id: run.nextBody++, who, e: 0, b, at: run.k });
}
function loosen(run, who, lane) {
  // The first dive is ready after a breath, so that a swap is never answered by the same mask at once
  run.masks.push({ who, lane, x: lane * LANE, charge: 0.45, stone: 0.5, wrath: 0.3, since: run.k, dive: null, gold: false, home: 0 });
}
/** The body goes to somebody else. cause: { owner?, kind, id? }: a dive, a stone or one of the temple's own obstacles */
function snatch(run, body, block) {
  const loser = body.who, owner = block?.owner ?? null;
  let taker = owner !== null && maskOf(run, owner) ? owner : null;
  const mine = taker !== null;
  if (taker === null) taker = [...run.masks].sort((a, b) => a.since - b.since)[0]?.who ?? null;
  const lane = body.b.lane;
  emit(run, 'snatch', { body: body.id, from: loser, to: taker, kind: block?.kind, trap: block?.id ?? null, own: mine });
  run.players[loser].lost++;
  if (taker === null) {
    // Nobody is waiting: the body gets up again
    body.e++;
    body.b.safe = body.b.k + ticks(BODY.safe);
    stumble(body.b, BODY.stumble);
    return;
  }
  run.masks.splice(run.masks.findIndex((m) => m.who === taker), 1);
  if (mine) {
    run.players[taker].snatches++;
    run.players[taker].points += POINTS.snatch;
  }
  body.who = taker;
  body.e++;
  Object.assign(body.b, { y: 0, vy: 0, act: ACT.run, left: 0, buf: 0, low: 0, push: 0, safe: body.b.k + ticks(BODY.safe) });
  loosen(run, loser, lane);
}
/** A press of the wearer. Called at the tick of the body it belongs to */
export function bodyPress(run, body, move) {
  const was = body.b.lane, dir = press(body.b, move);
  if (dir) {
    body.moved = body.b.k;
    body.left = was;
    for (const o of run.bodies) {
      if (o === body || o.b.lane !== body.b.lane || Math.abs(o.b.d - body.b.d) > BODY.shoveReach) continue;
      const wall = shove(o.b, dir);
      emit(run, 'shove', { by: body.who, who: o.who, body: o.id, dir, wall });
    }
  }
  if (move === 'd' && body.b.act === ACT.slide && body.b.left >= ticks(BODY.slide) - 1) {
    const o = run.bodies.filter((x) => x !== body && x.b.lane === body.b.lane && x.b.d > body.b.d + 0.3 && x.b.d - body.b.d < BODY.tackleReach && x.b.y < 0.5).sort((a, b) => a.b.d - b.b.d)[0];
    if (o) {
      stumble(o.b, BODY.tackle);
      emit(run, 'tackle', { by: body.who, who: o.who, body: o.id });
    }
  }
}
/** Advance one body by one tick and handle what it runs into */
export function bodyTick(run, body) {
  const b = body.b, before = b.charm, d0 = b.d, block = stepBody(b, { near: run.field.near, coins: run.field.coins, known: (t) => !t.skip || !t.skip[body.id] });
  if (before && !b.charm) emit(run, 'charm', { who: body.who, body: body.id, broke: true });
  if (!before && b.charm) emit(run, 'charm', { who: body.who, body: body.id });
  if (block) return snatch(run, body, block);
  for (const m of run.masks) {
    if (!m.dive || diveOffset(m.dive, b.k - 1) <= d0 || diveOffset(m.dive, b.k) > b.d) continue;
    // The mask passes this runner in this tick
    const near = Math.abs(diveX(m.dive, b.k) - b.x) < halfOf(m.dive), safe = b.k < b.safe;
    if (!near || safe) {
      if (!safe && body.moved > b.k - ticks(DIVE.close) && threat(laneAt(m.dive, b.k), m.dive.gold) & (1 << (body.left + 1))) {
        b.push += 2 * BODY.coin;
        b.coins += 2;
        emit(run, 'close', { who: body.who, by: m.who, body: body.id });
      }
      continue;
    }
    if (b.charm) {
      b.charm = 0;
      b.safe = b.k + ticks(1);
      m.dive = null;
      m.home = run.k + ticks(DIVE.home + 1);
      emit(run, 'charm', { who: body.who, body: body.id, broke: true, by: m.who });
      return;
    }
    return snatch(run, body, { owner: m.who, kind: m.dive.gold ? 'gold' : 'dive', id: m.dive.id });
  }
}
/** A loose mask throws itself at the pack */
export function startDive(run, who) {
  const m = maskOf(run, who);
  if (!m || m.dive || m.home > run.k || m.charge < 1 || run.k - run.lastDive < ticks(DIVE.gap) || run.k < ticks(RUN.calm)) return null;
  const from = leadNow(run) + Math.max(0, frontOf(run));
  m.dive = { id: run.nextDive++, ...makeDive({ k: run.k, from, first: frontOf(run), x: m.x, lane: m.lane, gold: m.gold }) };
  m.charge = 0;
  run.lastDive = run.k;
  emit(run, 'dive', { by: who, dive: m.dive.id, gold: m.dive.gold, lane: m.lane });
  return m.dive;
}
/** Runners a dive can still hit: their offsets */
export const openOffsets = (run) => run.bodies.filter((b) => b.b.k >= b.b.safe).map((b) => b.b.d);
const frontOf = (run) => {
  const open = openOffsets(run);
  return Math.max(...(open.length ? open : run.bodies.map((b) => b.b.d)));
};
/** Lane change of a mask, hovering or diving. false: too late, the mask is committed */
export function steerMask(run, who, dir) {
  const m = maskOf(run, who), lane = m && (m.gold ? Math.sign(dir) : Math.max(-1, Math.min(1, m.lane + dir)));
  if (!m || lane === m.lane || m.home > run.k) return false;
  if (m.dive) {
    if (!canSteer(m.dive, run.k, openOffsets(run))) return false;
    m.dive.lanes.push([run.k, lane]);
  }
  m.lane = lane;
  return true;
}
/** The wearer has seen trap t for the first time at tick k: too close and it passes through */
export function noticed(run, body, trap, k) {
  if ((trap.s0 - (distK(k) + body.b.d)) / speedK(k) < MASK.seen) trap.skip[body.id] = 1;
}
const ramp = (a, b, z, t) => (t > RUN.finale ? z : a + (b - a) * Math.min(1, t / RUN.finale));
/** Seconds until one mask can dive again, and until it can raise another stone */
export const diveEvery = (run) => Math.min(DIVE.slowest, Math.max(DIVE.recharge, run.masks.length / (ramp(RATE.dive0, RATE.dive1, RATE.diveFinale, run.k / HZ) * run.tune.rate)));
export const stoneEvery = (run) => Math.max(RATE.minStone, run.masks.length / (ramp(RATE.stone0, RATE.stone1, RATE.stoneFinale, run.k / HZ) * (run.tune.stones ?? 1)));
/** Metres in front of the pace line where loose masks hover */
export const leadNow = (run) => leadAt(run.k / HZ, run.tune.lead);
export const maskRoad = (run) => distK(run.k) + leadNow(run);

export function layTrap(run, who, kind, lane, s = maskRoad(run)) {
  const m = maskOf(run, who), def = TRAPS[kind];
  if (!m || !def) return null;
  if (m.dive || m.home > run.k) return null;
  if (def.wrath ? m.wrath < 1 || run.players[who].family !== kind : m.stone < 1) return null;
  const t = run.k / HZ;
  if (t < RUN.calm || s > distK(run.end) - speedK(run.end) * RUN.lastTrap) return null;
  const lead = Math.max(...run.bodies.map((b) => b.b.d)), here = distK(run.k);
  const nearest = here + lead + speedK(run.k) * MASK.minWarn;
  const blocks = [...run.field.ahead(here - 18, 110), ...run.traps];
  const trap = place(kind, lane, Math.max(s, nearest + (def.half ?? 0)), run.k, who, run.bodies.map((b) => b.b), blocks);
  if (!trap) return null;
  trap.id = run.nextTrap++;
  run.traps.push(trap);
  if (def.wrath) m.wrath = 0;
  else m.stone = 0;
  emit(run, 'trap', { trap: trap.id, kind, lane, by: who });
  return trap;
}
/** Everything that belongs to the host clock: masks, bells, lent bodies, the end. Bodies are moved by the caller */
export function hostTick(run) {
  if (run.over) return;
  run.k++;
  const dive = DT / diveEvery(run), stone = DT / stoneEvery(run);
  for (const m of run.masks) {
    if (!m.gold && !m.dive && run.k - m.since > ticks(DIVE.gold)) {
      m.gold = true;
      m.lane ||= run.k % 2 ? 1 : -1;
      emit(run, 'gold', { who: m.who });
    }
    m.x += (spotOf(m.lane, m.gold) - m.x) * (1 - Math.exp(-MASK.steer * DT));
    m.charge = Math.min(1, m.charge + dive);
    m.stone = Math.min(1, m.stone + stone);
    m.wrath = Math.min(1, m.wrath + DT / RATE.wrath);
    // Bodies of far away players report late: the dive stays open for them until it is over
    if (m.dive && divePast(m.dive, run.k)) {
      emit(run, 'miss', { by: m.who, dive: m.dive.id });
      m.home = diveEnd(m.dive);
      m.dive = null;
    }
  }
  const back = distK(run.k) - 30;
  while (run.traps.length && run.traps[0].s1 < back) run.traps.shift();
  for (const b of run.bodies) run.players[b.who].worn += DT;
  if (run.bells[0]?.k <= run.k) {
    const { keep } = run.bells.shift(), out = [];
    while (run.bodies.length > keep) {
      const last = run.bodies.reduce((a, b) => (b.b.d < a.b.d ? b : a));
      run.bodies.splice(run.bodies.indexOf(last), 1);
      out.push(last.who);
      loosen(run, last.who, last.b.lane);
    }
    for (const b of run.bodies) run.players[b.who].points += POINTS.bell;
    emit(run, 'bell', { keep, out, left: run.bodies.map((b) => b.who) });
  }
  if (run.k >= run.end) {
    run.over = true;
    for (const b of run.bodies) run.players[b.who].points += POINTS.escape;
    emit(run, 'escape', { who: run.bodies.map((b) => b.who) });
  }
}
export { roadOf };
