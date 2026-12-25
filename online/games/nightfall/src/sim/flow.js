// The round: lobby crowd, deal, tides, floods, meetings, runs, results. Owner: core.
import { SEATS, LOBBY, TIDES, TIDE, DEAL, MEET, RUN, WORK, FAIR, RESULTS, SABOTAGE, HATCH } from '../data/config.js';
import { KITS, SPICE } from '../data/kits.js';
import { JOBS, DUOS } from '../data/jobs.js';
import { CARDS } from '../data/cards.js';
import { MAPS } from '../data/maps.js';
import { WINDUPS, DEFAULT_LOOK, COLORS } from '../data/looks.js';
import { hash } from '../../../../shared/rng.js';
import { isMeeting } from '../net/protocol.js';
import { contradictions } from './claims.js';
import { tape, awards, pearls } from '../story/tape.js';
import { lobby, createActor, rngOf, deckOf, openPlan, everyone, living, team, dist, fx, note, moveTo, setPose, setMood, cardOf, seconds } from './state.js';
import { sees } from './sight.js';
import { board } from './alarm.js';

export function setPhase(s, phase, ms = 0) {
  Object.assign(s.round, { phase, from: s.now, until: ms ? s.now + ms : 0 });
}

// ---- lobby -----------------------------------------------------------------------------------------------------

/** One actor per person, wind-ups up to the option. people first keep their slot, wind-ups give way. */
export function crowd(s, ctx, starting = false) {
  const people = ctx.seats.filter((p) => !p.isBot), deck = deckOf(s), spawn = lobbySpot(s);
  for (const a of everyone(s)) if (a.seat && !people.some((p) => p.id === a.seat)) s.actors[a.i] = null;
  const free = () => {
    for (let i = 0; i < SEATS; i++) if (!s.actors[i]) return i;
    return s.actors.findLastIndex((a) => a && !a.seat);
  };
  for (const p of people) {
    const row = (s.seats[p.id] ??= { i: -1, look: null });
    if (row.i >= 0 && s.actors[row.i]?.seat === p.id) continue;
    row.i = p.index < SEATS && !s.actors[p.index]?.seat ? p.index : free();
    if (row.i < 0) continue;
    const a = createActor(row.i, { ...DEFAULT_LOOK, ...(row.look ?? {}) }, spawn.x + (row.i % 5) * 1.1 - 2.2, spawn.y + (row.i > 4 ? 1.2 : 0));
    a.seat = p.id;
    a.name = p.name;
    s.actors[row.i] = a;
  }
  const fill = Number(s.lobby.opts.bots) || 0, wanted = Math.min(SEATS, starting ? Math.max(4, fill, people.length) : Math.max(fill, people.length));
  for (let guard = 0; guard < 12 && everyone(s).length !== wanted; guard++) {
    if (everyone(s).length > wanted) {
      const last = s.actors.findLastIndex((a) => a && !a.seat);
      if (last < 0) break;
      s.actors[last] = null;
    } else {
      const i = free(), w = freeWindup(s), n = everyone(s).length;
      const a = createActor(i, { ...DEFAULT_LOOK, color: w.color, hat: w.hat }, spawn.x + ((n * 1.7) % 6) - 3, spawn.y + 1.4 - (n % 3));
      a.bot = w.id;
      a.name = w.name;
      s.actors[i] = a;
    }
  }
  // Every colour exists once. People keep theirs, wind-ups change.
  const taken = new Set();
  for (const a of everyone(s).sort((x, y) => (x.seat ? 0 : 1) - (y.seat ? 0 : 1) || x.i - y.i)) {
    if (a.color < 0 || taken.has(a.color)) a.color = COLORS.findIndex((_, k) => !taken.has(k));
    taken.add(a.color);
  }
}
export const lobbySpot = (s) => {
  const deck = deckOf(s), r = deck.rooms[deck.roomIndex[deck.map.lobby]];
  return { x: r.cx, y: s.round.map === 'trench' ? r.y + 2 : r.cy - 0.5 };
};
const freeWindup = (s) => WINDUPS.find((w) => !s.actors.some((a) => a?.bot === w.id)) ?? WINDUPS[0];

/** A person comes in while a round runs: takes over a living wind-up, or watches as a stowaway ghost. */
export function takeOver(s, seat) {
  const row = (s.seats[seat.id] ??= { i: -1, look: null });
  const list = living(s).filter((a) => !a.seat && a.aboard < 0);
  if (!list.length || s.round.phase === 'run' || s.round.phase === 'win') return void (row.i = -1);
  const a = rngOf(s).pick(list);
  Object.assign(a, { seat: seat.id, name: seat.name, late: s.now + 5000, took: { name: a.name, at: Math.round(s.now) }, leftAt: 0, auto: false });
  row.i = a.i;
}
/** Somebody left for good: a wind-up continues with the same body, role and name. */
export function goWindup(s, seatId) {
  const a = s.actors[s.seats[seatId]?.i ?? -1];
  delete s.seats[seatId];
  if (a?.seat !== seatId) return;
  Object.assign(a, { seat: null, bot: freeWindup(s).id, leftAt: s.now, claim: null, holding: false, auto: false });
}

// ---- deal ------------------------------------------------------------------------------------------------------

export function startRound(s, ctx) {
  const rng = rngOf(s), o = s.lobby.opts, r = s.round, night = s.night;
  crowd(s, ctx, true);
  const cast = everyone(s), n = cast.length;
  const map = o.map === 'any' ? (night.lastMap === 'reef' ? 'trench' : 'reef') : MAPS[o.map] ? o.map : 'reef';
  s.table = LOBBY[Math.max(4, Math.min(10, n))];
  const votes = Object.values(night.votes), offer = night.offer.filter((id) => votes.includes(id));
  const top = Math.max(0, ...offer.map((id) => votes.filter((v) => v === id).length));
  const card = o.cards && top ? rng.pick(offer.filter((id) => votes.filter((v) => v === id).length === top)) : null;
  Object.assign(r, { id: r.id + 1, mode: 'deep', map, tide: 1, card, left: tideMs(s, 1, card), frozen: false });
  Object.assign(night, { lastMap: map, offer: [], votes: {}, nose: [] });
  const wings = rng.shuffle(Object.keys(MAPS[map].wings)), wet = wings.slice(0, s.table.wet);
  s.lab = { wet, next: wings[wet.length] ?? null, shut: [], weld: [], eyes: 0 };
  s.order = wings;
  // nextId starts again: job and spot ids have to stay under 1,000 on the wire, however long the evening is.
  Object.assign(s, { bodies: [], things: [], fx: [], alarm: null, meet: null, run: null, win: null, clanks: 0, fell: [], alone: {}, motesBack: Array(24).fill(0), motes: 0xffffff, saboAt: s.now + 1e9, nextId: 1, haunt: 0, passes: [], push: {}, then: null, diaryAt: 0, lookAt: 0, goalAt: 0 });
  s.work = { units: 0, goal: s.table.goal, shown: 0, shownAt: 0, spots: [], runs: [], again: 0, clean: 0, spoiled: 0 };

  const keep = (a) => ({ seat: a.seat, bot: a.bot, name: a.name });
  const look = (a) => ({ color: a.color, hat: a.hat, boots: a.boots, style: a.style, dance: a.dance });
  for (const a of cast) Object.assign((s.actors[a.i] = createActor(a.i, look(a), 0, 0)), keep(a));
  const list = everyone(s);
  dealSides(s, list, rng, o);
  const seats = rng.shuffle(deckOf(s).spawns);
  list.forEach((a, k) => (moveTo(a, seats[k].x, seats[k].y), (a.facing = Math.atan2(deckOf(s).table.y - a.y, deckOf(s).table.x - a.x))));
  s.log = { start: s.now + DEAL.cardMs, rooms: Array.from({ length: SEATS }, () => []), rows: [] };
  for (const a of list) dealJobs(s, a, true);
  setPhase(s, 'deal', DEAL.cardMs);
  ctx.save();
}
const tideMs = (s, tide, card = s.round.card) => (CARDS[card]?.n.tides?.[tide - 1] ?? TIDES[tide - 1]) * 1000 * (Number(s.lobby.opts.pace) || 1);
const keyOf = (a) => a.seat ?? 'bot:' + a.bot;

function dealSides(s, list, rng, o) {
  const n = list.length, hist = s.night.hist;
  const count = Math.max(1, Math.min(Number(o.lurkers) || s.table.lurkers, Math.floor((n - 1) / 2)));
  const pool = [...list], lurkers = [];
  while (lurkers.length < count) {
    const fresh = pool.filter((a) => (hist[keyOf(a)]?.row ?? 0) < FAIR.streak), from = fresh.length ? fresh : pool;
    const wish = s.wish === 'lurker' && !lurkers.length ? pool.find((a) => a.seat) : null;
    const a = wish ?? rng.weighted(from.map((x) => [x, s.wish === 'crew' && x.seat ? 1e-6 : (x.seat ? 1 : FAIR.bot) / (1 + FAIR.repeat * (hist[keyOf(x)]?.n ?? 0))]));
    lurkers.push(a);
    pool.splice(pool.indexOf(a), 1);
  }
  for (const a of list) {
    const h = (hist[keyOf(a)] ??= { n: 0, row: 0 });
    a.side = lurkers.includes(a) ? 'lurker' : 'crew';
    if (a.side === 'lurker') h.n++, h.row++;
    else h.row = 0;
  }
  const spice = SPICE[o.spice] ?? SPICE.medium, built = (ids) => ids.filter((id) => KITS[id].built);
  const bad = rng.shuffle(built(spice.lurker));
  lurkers.forEach((a, k) => (a.kits = count === 1 && n <= 7 ? bad.slice(0, 2) : [bad[k % bad.length]]));
  // A dart and a normal kill share the red button, so the dart needs no second kit slot rule here.
  const drifters = built(spice.drifter), odd = rng.shuffle(pool).slice(0, drifters.length ? spice.drifters(n, s.table.drifters) : 0);
  odd.forEach((a, k) => ((a.side = 'drifter'), (a.kits = [drifters[k % drifters.length]])));
  const crew = rng.shuffle(pool.filter((a) => !odd.includes(a))), good = rng.shuffle(built(spice.crew)), special = crew.length - Math.ceil(crew.length / 3);
  crew.forEach((a, k) => (a.kits = [k < special && good[k] ? good[k] : 'deckhand']));
}

/** Three solo jobs in three dry rooms. The first one of a round is next to the table. */
export function dealJobs(s, a, first = false) {
  const rng = rngOf(s), deck = deckOf(s), plan = openPlan(s), list = [];
  const usable = rng.shuffle(deck.stations.filter((p) => plan.roomDry(p.room))).map((p) => ({ p, kind: kindAt(s, a, p) })).filter((x) => x.kind);
  if (first) {
    const close = usable.filter((x) => dist(x.p, deck.table) < WORK.firstWithin + 4 && deck.rooms[x.p.room].wing === 'hub');
    if (close.length) list.push(close[0]);
  }
  for (const x of usable) if (list.length < WORK.deal && !list.some((y) => y.p.room === x.p.room)) list.push(x);
  a.jobs = list.map((x) => newJob(s, x));
}
const newJob = (s, x, bonus = false) => ({ id: s.nextId++, kind: x.kind, station: x.p.index, room: x.p.room, seed: hash(s.round.id, s.nextId, x.kind) & 0xffffff, done: false, bonus });
function kindAt(s, a, p) {
  let kind = p.kind;
  if (kind === 'scan') return s.round.tide > 1 && !a.scanned && a.side === 'crew' ? 'scan' : null;
  for (let guard = 0; guard < 4 && kind && !JOBS[kind].built; guard++) kind = JOBS[kind].alt;
  return kind;
}
export function bonusJob(s, a) {
  const deck = deckOf(s), plan = openPlan(s), x = rngOf(s).shuffle(deck.stations.filter((p) => plan.roomDry(p.room) && p.room !== deck.roomAt(a.x, a.y))).map((p) => ({ p, kind: kindAt(s, a, p) })).find((q) => q.kind && q.kind !== 'scan');
  if (x) a.jobs = [...a.jobs.filter((j) => !j.done), newJob(s, x, true)];
}
/** Units of charge, with the comeback rule for a small crew. */
export function charge(s, units) {
  s.work.units = Math.max(0, s.work.units + units * (units > 0 && team(s, 'crew').length <= WORK.doubleAt ? 2 : 1));
}
export function openSpots(s) {
  const deck = deckOf(s), plan = openPlan(s), w = s.work, most = living(s).length <= WORK.fewPlayers ? WORK.duoOpenFew : WORK.duoOpen;
  while (w.spots.length < most) {
    const used = new Set(w.spots.map((x) => x.at));
    const list = deck.duos.filter((d) => DUOS[d.kind].built && !used.has(d.index) && plan.roomDry(d.a.room) && plan.roomDry(d.b.room));
    if (!list.length) break;
    const d = rngOf(s).pick(list);
    w.spots.push({ id: s.nextId++, at: d.index, kind: d.kind, who: [-1, -1], busy: false });
  }
}

// ---- free play -------------------------------------------------------------------------------------------------

/** first: the round begins. fresh: a new tide, not the rest of one after a meeting. */
export function startTide(s, first, fresh = first) {
  const t = s.table;
  setPhase(s, 'tide', s.round.left);
  s.saboAt = s.now + SABOTAGE.first * 1000;
  s.work.again = 0;
  s.passes = [];
  openSpots(s);
  const wait = cardOf(s)?.n.wait ?? 1;
  for (const a of living(s)) {
    a.movedAt = s.now;
    if (a.side === 'lurker') a.killAt = Math.max(a.killAt, s.now + (first ? t.first : t.after) * 1000 * wait);
    if (fresh) a.charges = a.kits.map((k) => KITS[k].perTide || -1);
    a.eye = 0;
  }
}
export function flood(s) {
  const wing = s.lab.next;
  if (wing && s.lab.wet.length < 2) {
    s.lab.wet.push(wing);
    s.lab.next = s.lab.wet.length < 2 ? (s.order.find((w) => !s.lab.wet.includes(w)) ?? null) : null;
    s.lab.shut = [];
    s.bodies = [];
    s.things = [];
    s.work.spots = [];
    s.work.runs = [];
    sit(s);
    fx(s, 'whoosh', deckOf(s).button.x, deckOf(s).button.y, -1, 99);
    return true;
  }
  return false;
}
/** Everybody back to the table. */
function sit(s) {
  const deck = deckOf(s), rows = living(s);
  rows.forEach((a) => {
    const p = deck.spawns[a.i % deck.spawns.length];
    moveTo(a, p.x, p.y);
    a.facing = Math.atan2(deck.table.y - p.y, deck.table.x - p.x);
    Object.assign(a, { work: null, spot: null, duo: null, hatch: -1, eye: 0, holding: false, mask: null, sprint: 0, blind: 0, stuck: 0, sonar: 0 });
  });
}
/** Where everybody really is, and with whom: the preselected answer to "Where were you?". */
function remember(s) {
  const deck = deckOf(s);
  for (const a of living(s)) {
    const here = deck.roomAt(a.x, a.y);
    const mate = living(s).filter((o) => o !== a && deck.roomAt(o.x, o.y) === here && sees(s, a, o)).sort((p, q) => dist(a, p) - dist(a, q))[0];
    a.truth = { r: here, w: mate?.i ?? -1 };
  }
}
export function tideOver(s) {
  if (s.round.tide < 3) remember(s);
  if (s.round.tide >= 3) return startMeeting(s, 'last', -1, -1);
  if (flood(s)) setPhase(s, 'flood', MEET.floodMs);
  else startMeeting(s, 'tide', -1, -1);
}

// ---- meeting ---------------------------------------------------------------------------------------------------

export function startMeeting(s, kind, by, body) {
  const r = s.round, w = s.work, victim = s.actors[body], deck = deckOf(s);
  if (r.phase === 'tide') r.left = Math.max(0, r.until - s.now);
  if (r.phase === 'tide') remember(s);
  for (const a of everyone(s)) Object.assign(a, { said: 0, saidAt: 0, vote: null, bet: -2 });
  const place = body >= 0 ? s.bodies.find((b) => b.i === body) : by >= 0 ? s.actors[by] : deck.button;
  s.meet = {
    id: s.nextId++, kind, by, body, room: deck.roomAt(place?.x ?? deck.button.x, place?.y ?? deck.button.y),
    facts: { cold: victim ? Math.round((s.now - victim.deadAt) / 5000) * 5 : -1, clean: w.clean, spoiled: w.spoiled, clanks: s.clanks },
    fell: s.fell, draft: {}, alibis: null, log: [], strings: [], accused: [], spot: null, voted: [], runoff: null, result: null, began: s.now, tideOver: kind === 'tide' || kind === 'last' || r.left <= TIDE.countsAsTide * 1000,
  };
  Object.assign(w, { clean: 0, spoiled: 0, spots: [], runs: [] });
  Object.assign(s, { clanks: 0, fell: [], alarm: null, bodies: [], things: [] });
  s.lab.shut = [];
  s.lab.eyes = 0;
  note(s, 'meet', by, { o: body });
  sit(s);
  setPhase(s, 'slam', MEET.slamMs);
}
export function say(s, a, c) {
  const m = s.meet, phase = s.round.phase;
  if (c.k === 'alibi') {
    if (m.draft[a.i] && phase !== 'alibi') return false;
    m.draft[a.i] = { k: 'alibi', r: c.r, w: c.w === a.i ? -1 : c.w };
    note(s, 'claim', a.i, { c: m.draft[a.i], v: a.truth && c.r === a.truth.r && (c.w === a.truth.w || c.w === -1) ? 1 : a.truth && c.r !== a.truth.r ? 0 : -1 });
    if (m.alibis) publish(s);
    return true;
  }
  m.log.push({ n: (m.n = (m.n ?? 0) + 1), i: a.i, c, at: Math.round(s.now) });
  if (m.log.length > 40) m.log.shift();
  note(s, 'claim', a.i, { c, v: truthOf(s, a, c) });
  if (c.k === 'accuse') {
    m.accused.push({ i: a.i, t: c.t, at: s.now });
    const two = new Set(m.accused.filter((x) => x.t === c.t && s.now - x.at < MEET.spotWindowMs).map((x) => x.i));
    if (two.size > 1 && !(m.spot?.until > s.now)) m.spot = { i: c.t, until: s.now + MEET.spotMs };
    setPose(a, 'point', s.now + 900);
  } else setPose(a, c.k === 'answer' ? (c.y === 2 ? 'bang' : 'shrug') : 'shrug', s.now + 700);
  if (c.k === 'saw') publish(s);
  return true;
}
const truthOf = (s, a, c) => (c.k === 'accuse' ? (s.actors[c.t]?.side === 'lurker' ? 1 : 0) : c.k === 'defend' ? (s.actors[c.t]?.side === 'lurker' ? 0 : 1) : c.k === 'role' ? (a.kits.includes(c.y) ? 1 : 0) : -1);
function publish(s) {
  s.meet.alibis = { ...s.meet.draft };
  s.meet.strings = contradictions(s.meet.alibis, s.meet.log);
}
const voters = (s) => living(s);
export function stepMeeting(s, ctx) {
  const r = s.round, m = s.meet, over = r.until && s.now >= r.until;
  if (r.phase === 'slam' && over) {
    const last = m.kind === 'last';
    // Last Breath has no statement round: what somebody says on the floor appears at once.
    if (last) publish(s);
    setPhase(s, last ? 'floor' : 'alibi', last ? MEET.lastMs : MEET.alibiMs);
  } else if (r.phase === 'alibi' && (over || voters(s).every((a) => m.draft[a.i]))) {
    publish(s);
    setPhase(s, 'floor', MEET.floorMs[s.lobby.opts.floor] ?? MEET.floorMs.normal);
  } else if (r.phase === 'floor') {
    const all = voters(s), done = all.filter((a) => a.vote !== null).length;
    if (m.spot && m.spot.until <= s.now) m.spot = null;
    if (done >= all.length) r.until = Math.min(r.until, s.now + MEET.closeMs);
    else if (done >= all.length * MEET.quickShare) r.until = Math.min(r.until, s.now + MEET.quickMs);
    if (over) count(s);
  } else if (r.phase === 'reveal' && over) {
    const out = s.actors[m.result.out];
    if (out) eject(s, out);
    setPhase(s, 'exit', out ? MEET.exitMs : MEET.stayMs);
    ctx.save();
  } else if (r.phase === 'exit' && over) afterMeeting(s);
}
function count(s) {
  const m = s.meet, sum = {}, votes = {};
  for (const a of voters(s)) {
    const t = a.vote ?? (m.kind === 'last' ? null : -1);
    votes[a.i] = a.vote ?? -2;
    if (t === null || a.vote === null) continue;
    sum[t] = (sum[t] ?? 0) + 1;
    note(s, 'vote', a.i, { o: t });
  }
  const rows = Object.entries(sum).filter(([t]) => Number(t) >= 0).sort((x, y) => y[1] - x[1]), top = rows[0];
  const tie = rows.length > 1 && rows[1][1] === top[1], skip = m.kind === 'last' ? 0 : (sum[-1] ?? 0);
  if (m.kind === 'last' && tie && !m.runoff) {
    m.runoff = rows.filter((x) => x[1] === top[1]).map((x) => Number(x[0]));
    m.voted = [];
    for (const a of voters(s)) a.vote = null;
    return setPhase(s, 'floor', MEET.runoffMs);
  }
  const out = top && !tie && top[1] > skip ? Number(top[0]) : -1, who = s.actors[out], show = m.kind === 'last' ? 'role' : s.lobby.opts.reveal;
  m.result = { out, tie, side: who && show !== 'none' ? who.side : null, kit: who && show === 'role' ? who.kits[0] : null, votes: s.lobby.opts.names || m.kind === 'last' ? votes : Object.fromEntries(Object.entries(votes).map(([, t], k) => [100 + k, t])), words: -1 };
  for (const a of everyone(s)) if (!a.alive && a.bet > -2) note(s, 'bet', a.i, { o: a.bet, v: a.bet === out ? 1 : 0 });
  setPhase(s, 'reveal', MEET.revealMs);
}
function eject(s, a) {
  Object.assign(a, { alive: false, out: true, deadAt: s.now });
  note(s, 'out', a.i);
  if (a.side === 'drifter' && a.kits.includes('clownfish')) {
    a.clowned = true;
    s.night.nose = everyone(s).filter((o) => o.vote === a.i && o !== a).map((o) => keyOf(o));
    s.round.left = Math.max(0, s.round.left - KITS.clownfish.n.tideLoss * 1000);
  }
  // A partner is gone: the other one gets angry. Shorter wait, fresh kits, once.
  if (a.side === 'lurker') for (const o of team(s, 'lurker')) (o.killAt = s.now + 1000), (o.revenge = true), (o.kitAt = [0, 0]);
}
function afterMeeting(s) {
  const m = s.meet, r = s.round, out = s.actors[m.result.out], pause = s.now - m.began;
  s.meet = null;
  for (const a of living(s)) {
    if (a.swell) (a.swell.at += pause), (a.swell.pop += pause);
    a.shield = -1;
    a.killAt = Math.max(a.killAt, s.now + s.table.after * 1000 * (a.revenge ? 0.6 : 1) * (cardOf(s)?.n.wait ?? 1));
    a.revenge = false;
  }
  if (!team(s, 'lurker').length) return finish(s, 'crew', m.kind === 'last' ? 'breath' : 'out');
  if (m.kind === 'last') return out?.side === 'lurker' ? finish(s, 'crew', 'breath') : finish(s, 'lurker', 'breath');
  // The rest of a tide goes on with the same jobs, a new tide deals new ones.
  if (m.tideOver) for (const a of living(s)) dealJobs(s, a);
  if (checkEnd(s, true)) return;
  if (!m.tideOver) {
    r.left = Math.max(r.left, TIDE.minAfterMeeting * 1000);
    return startTide(s, false);
  }
  const next = m.kind !== 'tide';
  if (r.tide >= 3) return startMeeting(s, 'last', -1, -1);
  r.tide++;
  r.left = tideMs(s, r.tide);
  if (next && flood(s)) {
    s.then = 'tide';
    setPhase(s, 'flood', MEET.floodMs);
  } else startTide(s, false, true);
}
export function floodOver(s) {
  if (s.then === 'tide') {
    s.then = null;
    for (const a of living(s)) dealJobs(s, a);
    startTide(s, false, true);
  } else startMeeting(s, 'tide', -1, -1);
}

// ---- ends ------------------------------------------------------------------------------------------------------

/** After every death, exit or charge. leaving: the meeting is over, a run may begin. @returns {boolean} true when the round has left free play */
export function checkEnd(s, leaving = false) {
  if (s.round.phase === 'run' || s.round.phase === 'masks' || s.round.phase === 'win') return false;
  const bad = team(s, 'lurker').length, rest = living(s).length - bad;
  if (!bad) return finish(s, 'crew', 'out'), true;
  if (!team(s, 'crew').length) return finish(s, 'lurker', 'dead'), true;
  if (isMeeting(s.round.phase) && !leaving) return false;
  if (s.work.units >= s.work.goal) return startRun(s, 'launch'), true;
  if (bad >= rest) return startRun(s, 'swim'), true;
  return false;
}
export function startRun(s, kind) {
  const deck = deckOf(s), plan = openPlan(s), n = RUN[kind], crew = team(s, 'crew').length;
  let exits = [{ ...deck.sub, room: deck.roomAt(deck.sub.x, deck.sub.y), open: true, aboard: [] }];
  if (kind === 'swim') exits = rngOf(s).shuffle(deck.pods.filter((p) => plan.roomDry(p.room))).slice(0, team(s, 'lurker').length).map((p) => ({ x: p.x, y: p.y, room: p.room, open: false, aboard: [] }));
  s.run = { kind, opens: s.now + RUN.introMs + n.opens * 1000, exits, need: kind === 'launch' ? Math.ceil(crew / 2) : 1, crew };
  Object.assign(s, { alarm: null, meet: null });
  s.lab.shut = [];
  for (const a of living(s)) {
    Object.assign(a, { work: null, duo: null, spot: null, eye: 0, mask: null, swell: null, dashes: a.side === 'lurker' ? 0 : 1 });
    if (a.hatch >= 0) (a.hatch = -1), (a.hatchWait = s.now + 1000);
    if (a.side === 'lurker') a.killAt = s.now + RUN.introMs + n.cooldown * 1000;
  }
  s.work.shown = kind === 'launch' ? 100 : s.work.shown;
  setPhase(s, 'masks', RUN.introMs);
}
export function stepRun(s) {
  const run = s.run, n = RUN[run.kind];
  if (s.round.phase === 'masks') return s.now >= s.round.until ? setPhase(s, 'run', n.length * 1000 + n.opens * 1000) : undefined;
  if (s.now >= run.opens) for (const e of run.exits) e.open = true;
  const aboard = run.exits.flatMap((e) => e.aboard).filter((i) => s.actors[i].side === 'crew').length;
  if (aboard >= run.need) return finish(s, 'crew', run.kind);
  const left = team(s, 'crew').filter((a) => a.aboard < 0).length;
  if (aboard + left < run.need) return finish(s, 'lurker', 'caught');
  if (s.now >= s.round.until) finish(s, 'lurker', 'sunk');
}
export { board };

export function finish(s, win, how) {
  s.win = { side: win, how };
  s.alarm = null;
  for (const a of living(s)) Object.assign(a, { work: null, duo: null, spot: null, hatch: -1, eye: 0, holding: false }), setPose(a, a.side === win ? 'dance' : 'idle', s.now + RESULTS.winMs + 1000), setMood(a, a.side === win ? 'laughing' : 'crying', s.now + RESULTS.winMs + 1000);
  setPhase(s, 'win', RESULTS.winMs);
}
const TITLES = {
  crew: { launch: 'CREW ESCAPED', swim: 'LAST SWIM MADE IT', breath: 'CAUGHT AT THE LAST BREATH', out: 'EVERY LURKER IS OUT' },
  lurker: { sunk: 'THE LAB IS THEIRS', caught: 'NOBODY GOT OUT', breath: 'WRONG AXOLOTL', alarm: 'THE LAB IMPLODED', dead: 'NOBODY LEFT' },
};
/** The public result of a round. The only moment when secrets become public. */
export function tally(s) {
  const deck = deckOf(s), cast = everyone(s), names = { name: (i) => (s.actors[i] ? '{' + i + '}' : 'Nobody'), room: (r) => deck.rooms[r]?.name ?? 'a hall', kit: (id) => KITS[id]?.name ?? id };
  const log = { seconds: seconds(s), cast: Array.from({ length: SEATS }, (_, i) => ({ i, side: s.actors[i]?.side ?? '', kit: s.actors[i]?.kits[0] ?? '', dead: s.actors[i]?.deadAt > 0 ? Math.round((s.actors[i].deadAt - s.log.start) / 1000) : -1, out: !!s.actors[i]?.out, aboard: (s.actors[i]?.aboard ?? -1) >= 0 })), rooms: s.log.rooms, rows: s.log.rows, win: s.win.side, how: s.win.how };
  const sum = pearls(log);
  const rows = cast.map((a) => ({ i: a.i, seat: a.seat, name: a.name, color: a.color, side: a.side, kit: a.kits[0], alive: a.alive, aboard: a.aboard >= 0, won: a.side === s.win.side || !!a.clowned, pearls: sum[a.i] ?? 0 }));
  for (const row of rows) {
    if (!row.seat) continue;
    const b = (s.night.board[row.seat] ??= { name: row.name, pearls: 0, wins: 0 });
    Object.assign(b, { name: row.name, pearls: b.pearls + row.pearls, wins: b.wins + (row.won ? 1 : 0) });
  }
  s.night.crown = Object.entries(s.night.board).sort((x, y) => y[1].pearls - x[1].pearls)[0]?.[0] ?? null;
  s.night.offer = s.lobby.opts.cards ? rngOf(s).shuffle(Object.values(CARDS).filter((c) => c.built && c.id !== s.round.card).map((c) => c.id)).slice(0, 3) : [];
  s.night.votes = {};
  return { win: s.win.side, how: s.win.how, title: TITLES[s.win.side]?.[s.win.how] ?? 'ROUND OVER', rows, tape: tape(log, names), awards: awards(log, names), minutes: Math.round(log.seconds / 6) / 10 };
}
export { lobby, HATCH };
