// The clerks as people: arriving in a box, dozing off, dropping out, being replaced, wearing the sash.
import { CS, FX, PHASE } from '../protocol.js';
import { THING } from '../data/goods.js';
import { APRON, HATS } from '../data/people.js';
import { BOTS, MONTH } from '../data/shift.js';
import { TUNE } from '../data/tune.js';
import { lobby } from '../data/lobby.js';
import { addItem, dropHold } from '../sim/api.js';
import { fact } from '../sim/emit.js';
import { placeClerk, toSpawn } from '../sim/state.js';
import { awake, clamp, counts, isOpen, left, since } from './kit.js';
import { earn, statOf } from './score.js';
import { say } from './speaker.js';

const playing = (S) => S.round.phase !== PHASE.BREAK && S.round.phase !== PHASE.VOTE;
const memo = (S, c) => (S.life.people[c.id] ??= { x: c.x, z: c.z, still: 0 });

/** A seat got its clerk. */
export function joinCrew(S, c, seat, ctx) {
  const row = S.lobby?.seats?.[seat.id];
  c.bot = !!seat.isBot;
  c.apron = row?.pick ?? c.apron ?? 'stocker';
  c.team = S.round.mode === 'rival' && playing(S) ? Number(row?.team ?? 0) || 0 : 0;
  S.life.people[c.id] = { x: c.x, z: c.z, still: 0 };
  delete S.life.bots[c.id];
  if (playing(S)) {
    // Falls out of a delivery box and works at once.
    const spot = S.layout.delivery.find((d) => d.team === c.team) ?? S.layout.delivery[0] ?? S.layout.spawns[0];
    placeClerk(S, c, spot.x, spot.z, CS.ENTER, 1.1);
    delete S.life.stats[c.id];
    const s = statOf(S, c.id);
    if (S.round.mode === 'month') {
      const all = Object.entries(S.life.values).filter(([id]) => Number(id) !== c.id).map(([, v]) => v).sort((a, b) => a - b);
      s.value = Math.round((all[Math.floor(all.length / 2)] ?? 0) * MONTH.join);
    }
    S.life.values[c.id] = s.value;
  } else {
    toSpawn(S, c);
    if (!c.bot) placeClerk(S, c, c.x, c.z, CS.ENTER, 0.7);
  }
  if (!c.bot) {
    fact(S, 'join', { who: c.id, x: c.x, z: c.z });
    if (S.t > 1500) say(S, 'join', { name: c.id });
  }
  void ctx;
}
export function leaveCrew(S, c) {
  dropHold(S, c);
  if (!c.bot) fact(S, 'leave', { who: c.id });
  for (const k of ['bots', 'people', 'stats', 'values', 'week']) delete S.life[k][c.id];
  delete S.life.jobs.claims[c.id];
}

/** Sleepers, dropouts, helpers who take over, and the odd coin. */
export function stepCrew(S, dt, ctx) {
  const L = S.life, r = S.round;
  for (const c of S.clerks) {
    const seat = ctx.seat?.(c.seat), m = memo(S, c), i = S.inputs[c.id];
    if (c.bot) continue;
    // Connection lost: asleep on the spot, the seat is kept for a while.
    if (seat && seat.connected === false) {
      if (c.st !== CS.AWAY && c.st !== CS.FLY && c.st !== CS.CARRIED) dropHold(S, c), placeClerk(S, c, c.x, c.z, CS.AWAY, 0);
      continue;
    }
    if (c.st === CS.AWAY) placeClerk(S, c, c.x, c.z), (m.still = 0);
    const moving = i && (Math.hypot(i.m?.[0] ?? 0, i.m?.[1] ?? 0) > 0.1 || i.b), busy = c.act !== 0 || c.hold?.k >= 24 || S.tills.some((t) => t.cashier === c.id && t.npc >= 0);
    if (moving || busy || !isOpen(S) || c.st === CS.CARRIED || c.st === CS.DOWN) {
      if (moving || busy || c.st === CS.CARRIED) m.still = 0;
      if (c.st === CS.NAP && (moving || !isOpen(S))) placeClerk(S, c, c.x, c.z), fact(S, 'nap', { who: c.id, on: 0 });
      if (c.fx & FX.AFK && m.still === 0) c.fx &= ~FX.AFK;
      continue;
    }
    m.still += dt;
    if (m.still > TUNE.afk.say && !(c.fx & FX.AFK)) {
      c.fx |= FX.AFK;
      say(S, 'idle', { name: c.id });
    }
    if (m.still > TUNE.afk.nap && c.st === CS.WALK) {
      dropHold(S, c);
      placeClerk(S, c, c.x, c.z, CS.NAP, 0);
      fact(S, 'nap', { who: c.id, on: 1 });
    }
  }
  syncLooks(S, ctx);
  if (S.t - (L.balanceAt ?? 0) > 1000) (L.balanceAt = S.t), balance(S, ctx);
  if (r.mode === 'month' && counts(S)) month(S);
}
/** Outside a shift the lobby's picks are the truth. */
function syncLooks(S) {
  if (playing(S)) return;
  for (const c of S.clerks) {
    const row = S.lobby?.seats?.[c.seat];
    if (row?.pick && APRON[row.pick]) c.apron = row.pick;
  }
}
/** A helper takes the place of somebody who left, and makes room when the store is full. */
function balance(S, ctx) {
  const r = S.round, F = S.life.flow;
  if (!F.on || r.phase === PHASE.RESULTS || r.phase === PHASE.VOTE || !ctx.addBot) return;
  const bots = S.clerks.filter((c) => c.bot);
  const add = (team) => {
    const seat = ctx.addBot();
    if (S.lobby.seats[seat.id]) Object.assign(S.lobby.seats[seat.id], { filled: true, team });
    const c = S.clerks.find((k) => k.seat === seat.id);
    if (c) c.team = team;
  };
  if (S.clerks.length > 8 && bots.length) return ctx.removeBot(bots.at(-1).seat);
  if (r.mode === 'rival') {
    const n = [0, 1].map((t) => S.clerks.filter((c) => c.team === t && c.st !== CS.AWAY).length);
    if (Math.abs(n[0] - n[1]) < 1 || S.clerks.length >= 8) return;
    const big = n[0] > n[1] ? 0 : 1, extra = bots.find((c) => c.team === big);
    if (extra && n[big] > 2) ctx.removeBot(extra.seat);
    else add(1 - big);
  } else if (S.lobby.opts.helpers !== 'none' && S.clerks.filter((c) => c.st !== CS.AWAY).length < 2) add(0); // who wants to be alone may be alone
}

// ------------------------------------------------------------------------------------------------ Clerk of the Month

/** The sash for the leader, a friendly eye for the last one, coins on the floor. */
function month(S) {
  const L = S.life, rows = S.clerks.map((c) => [L.values[c.id] ?? 0, c]).sort((a, b) => b[0] - a[0] || a[1].id - b[1].id);
  const lead = rows.length > 1 && rows[0][0] > rows[1][0] + 4 ? rows[0][1].id : L.lead ?? -1, last = since(S) > MONTH.favouriteAt && rows.length > 2 ? rows.at(-1)[1].id : -1;
  L.lead = lead;
  for (const [, c] of rows) {
    c.fx = c.id === lead ? c.fx | FX.GOLD : c.fx & ~FX.GOLD;
    c.fx = c.id === last && left(S) > MONTH.finale ? c.fx | FX.FAVOURITE : c.fx & ~FX.FAVOURITE;
  }
}
/** Knocking the leader over shakes some coins loose, every four seconds at most. */
export function crewFact(S, name, d) {
  const L = S.life;
  if (name === 'call' || name === 'emote' || name === 'shove' || name === 'slap' || name === 'take' || name === 'throw' || name === 'place') {
    const m = L.people[d.by];
    if (m) m.still = 0;
  }
  // core puts coins into the pocket of whoever walks over them.
  if (name === 'take' && d.t === THING.COIN) earn(S, d.by, 5, 'coin', d.x, d.z), fact(S, 'coin', { who: d.by, x: d.x, z: d.z });
  if (S.round.mode !== 'month' || name !== 'hit' || !d.down || d.who !== L.lead || !counts(S) || S.t < (L.shaken ?? 0)) return;
  const c = S.clerks.find((k) => k.id === d.who), s = c && L.stats[c.id];
  if (!s || s.value < MONTH.sash) return;
  L.shaken = S.t + MONTH.sashEvery * 1000;
  s.value -= MONTH.sash;
  L.values[c.id] = s.value;
  for (let i = 0; i < 3; i++) {
    const a = S.rng.range(-3.1, 3.1);
    addItem(S, { t: THING.COIN, x: c.x, y: 0.9, z: c.z, vx: Math.sin(a) * 2.6, vy: 4, vz: Math.cos(a) * 2.6, by: c.id });
  }
}

// ------------------------------------------------------------------------------------------------ requests of a player

export function setApron(S, c, id) {
  if (!APRON[id]) throw Error('Unknown apron');
  if (playing(S) && S.round.phase !== PHASE.RESULTS) throw Error('Change it in the Break Room');
  const row = S.lobby?.seats?.[c.seat];
  if (row) row.pick = id;
  c.apron = id;
  return true;
}
export function setLook(S, seat, hat) {
  if (!Number.isInteger(hat) || hat < 0 || hat >= HATS.length) throw Error('Unknown hat');
  S.looks = { ...S.looks, [seat.id]: hat };
  return true;
}
/** What a page remembers from last time. Everything is optional and checked. */
export function hello(S, c, seat, data, ctx) {
  if (Number.isInteger(data?.hat) && data.hat >= 0 && data.hat < HATS.length) setLook(S, seat, data.hat);
  if (APRON[data?.apron]) {
    try {
      setApron(S, c, data.apron);
    } catch {} // in the middle of a shift: next time
  }
  if (typeof data?.color === 'string') {
    try {
      lobby.action(S.lobby, seat, 'color', { color: data.color }, ctx);
    } catch {} // somebody else has it
  }
  return true;
}
void BOTS, awake, clamp;
