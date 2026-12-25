// The host's half of the netcode: lobby, seats and slots, worlds, snapshots, shared state, lawn frames.
// createRules() returns the options for createNet() of shared/net.js. No DOM, so all of it runs in fake-room tests.
import { createLobby } from '../../../../shared/lobby.js';
import { hash } from '../../../../shared/rng.js';
import { SLOTS, TICK, FEUD, RUMBLE, LOST_AFTER, IDLE_AFTER, RESUME, JOIN, PICK_AT } from '../tune.js';
import { COLORS, LAWN, BOTS, OPTIONS, GARDENERS, MOWERS, ITEMS, PICKS, BALE_GRASS, indexOf } from '../content.js';
import { VERSION, MOVERS, MAX_MOVERS, CHECKPOINT_LIMIT, encodeSnapshot, readPose, packEvent, cleanLook, encodeLoose } from '../protocol.js';
import { ARENAS, GARDENS, sizeFor, homesFor, distAt } from '../sim/arenas.js';
import { encodeCells, encodeLawn, paintHomes } from '../sim/lawn.js';
import { RULES } from '../sim/rules/index.js';
import { TEAMS } from '../sim/rules/feud.js';
import { results } from '../sim/awards.js';
import { useItem } from '../sim/items.js';
import * as sim from '../sim/world.js';
import { saveMatch, loadMatch } from './save.js';

export const lobby = createLobby({
  options: OPTIONS, colors: COLORS, teams: (o) => (o.mode === 'feud' ? TEAMS.map(({ name, color }) => ({ name, color })) : null),
  minPlayers: 1, maxPlayers: SLOTS, bots: { allowed: false }, countdownMs: sim.COUNTDOWN * 1000, resultsMs: 16000, afterResults: 'play', readyStarts: true,
});
// Milliseconds between lawn frames. A free room refuses event packets that arrive in bunches (burst of 2), which happens with any
// jittery uplink. So: one packet carries everything fast, and we slow down as long as packets are refused.
const FRAME = { fast: 125, slow: 320 };

/**
 * State of the authority. Slots 0..7 are places in a world. A seat (person) sits in a slot, bots fill the others.
 * @typedef {{lobby:object, slots:(object|null)[], looks:Record<string,number[]>, world:import('../sim/world.js').World, worlds:number,
 *   next:{arenas:string[], votes:Record<string,number>}, phase:string, sentAt:number, skill:number, spent:Record<string,object>}} HostState
 *   skill: 0 to 2, where the Auto bots are right now. A slot also keeps `owner` (who sat there, to give it back) and `on` (who
 *   the revenge is aimed at)
 */
const HANDOVER_LIMIT = 6900;
/** Requests per second and burst. Everything above is refused. */
const TALK = { rate: 10, burst: 24 };
export function createRules(hooks = {}) {
  return {
    tick: TICK,
    snapshotHz: 15,
    inputHz: 15,
    checkpointMs: 4000,
    privateReplies: true,
    neutral: null,

    init(ctx) {
      const s = blank(lobby.init(ctx));
      openLobby(s, ctx);
      return s;
    },
    join(s, seat, ctx) {
      lobby.join(s.lobby, seat, ctx);
      s.looks[seat.id] ??= [0, 0, 0, 0, 0, 0, 0];
      sitDown(s, seat, ctx);
    },
    leave(s, seat, ctx) {
      lobby.leave(s.lobby, seat, ctx);
      delete s.looks[seat.id];
      delete s.next.votes[seat.id];
      delete s.spent[seat.id];
      standUp(s, seat, ctx);
    },
    presence(s, seat, connected) {
      const m = mowerOf(s, seat.id);
      if (m) autopilot(s.world, m, !connected);
    },
    input(s, seat, raw) {
      const pose = readPose(raw), m = mowerOf(s, seat.id);
      if (!pose || !m) return undefined;
      m.silent = 0;
      if (m.auto && (pose.sx || pose.sz)) autopilot(s.world, m, false);
      sim.report(s.world, m, pose);
      return pose;
    },
    action(s, seat, name, data, ctx) {
      const w = s.world, m = mowerOf(s, seat.id);
      if (!seat.isBot && !allowed(s, seat, name, ctx)) throw Error('Too fast');
      if (m && !m.auto) m.idle = 0;
      if (name === 'boost') return m && !m.auto && void sim.boost(w, m, typeof data === 'number' ? data : undefined);
      if (name === 'item') return m && !m.auto && void useItem(w, m);
      if (name === 'honk') return m && void sim.honk(w, m);
      if (name === 'emote') return m && void sim.emit(w, 'emote', { slot: m.slot, id: whole(data?.id, 0, 7) });
      // Spectators cheer for the one they watch.
      if (name === 'tip') {
        const star = w.mowers[whole(data?.slot, 0, SLOTS - 1)];
        if (m || !star) throw Error('Not possible now');
        return void sim.emit(w, 'emote', { slot: star.slot, id: 7 });
      }
      if (name === 'card') {
        if (!m) throw Error('Not possible now');
        return void sim.choose(w, m, data?.n === 1 ? 1 : 0);
      }
      if (name === 'full') return { world: w.id, n: w.n, lawn: encodeLawn(w.lawn, { bits: 4, limit: 6200 }), more: { p: packsOf(w), l: encodeLoose(w.loose) } };
      if (name === 'look') return void setLook(s, seat, cleanLook(data?.look), ctx);
      if (name === 'vote') {
        if (s.lobby.phase === 'countdown' || (data?.arena !== 0 && data?.arena !== 1)) throw Error('Not possible now');
        return void (s.next.votes[seat.id] = data.arena);
      }
      if (name === 'toLobby') {
        if (!seat.isHost && !ctx.solo) throw Error('Only the host can do that');
        if (s.lobby.phase === 'lobby' || (s.lobby.phase !== 'results' && !ctx.solo)) throw Error('Not now');
        Object.assign(s.lobby, { phase: 'lobby', results: null, votes: {} });
        for (const row of Object.values(s.lobby.seats)) row.ready = false;
        return null;
      }
      if (lobby.owns(name)) {
        const reply = lobby.action(s.lobby, seat, name, data, ctx);
        if (s.lobby.phase === 'lobby') arrange(s, ctx);
        return reply;
      }
      const reply = m && sim.call(w, 'action', m, name, data);
      if (reply === undefined || reply === null || reply === false) throw Error('Not possible now');
      return reply;
    },
    step(s, dt, ctx) {
      lobby.step(s.lobby, ctx);
      // lobby.js changes its phase in several places, so compare instead of trusting its return value.
      const phase = s.lobby.phase;
      if (phase !== s.phase) {
        if (phase === 'lobby') openLobby(s, ctx);
        if (phase === 'countdown') openMatch(s, ctx);
        s.phase = phase;
      }
      for (const m of s.world.mowers)
        if (m && !m.auto) {
          m.idle += dt;
          m.silent = (m.silent ?? 0) + dt; // input() sets it back
          const away = m.silent > LOST_AFTER && !ctx.solo;
          if (s.world.mode !== 'lobby' && s.world.t > 0 && !s.world.pause && (m.idle > IDLE_AFTER || away)) autopilot(s.world, m, true);
        }
      sim.stepWorld(s.world, dt);
      if (s.world.over?.next && phase === 'play') {
        const { mode, arena, len } = s.world, carry = s.world.rules.next(s.world, dt);
        if (carry) {
          arrange(s, ctx); // whoever waited gets a mower now
          const n = s.slots.filter(Boolean).length;
          open(s, ctx, { mode, arena: arena.id, size: mode === 'feud' ? sizeFor(mode, n) : arena.size, len, carry });
          ctx.save();
        }
      } else if (s.world.over && phase === 'play') {
        sim.emit(s.world, 'whistle', { x: 0 });
        flush(s, ctx);
        const end = results(s.world, s.world.over);
        lobby.finish(s.lobby, end, ctx);
        afterwards(s, end);
        s.phase = 'results';
      }
      if (ctx.time - s.sentAt >= s.every) {
        const refused = hooks.refused?.() ?? 0;
        s.every = refused > s.refused ? Math.min(FRAME.slow, s.every * 1.4) : Math.max(FRAME.fast, s.every - 4);
        s.refused = refused;
        flush(s, ctx);
      }
      hooks.step?.(s, ctx);
    },
    snapshot: (s) => snapshotOf(s.world),
    shared: (s) => sharedOf(s),
    checkpoint: (s) => saveMatch(s, CHECKPOINT_LIMIT),
    handover: (s) => saveMatch(s, HANDOVER_LIMIT),
    /** A new host, or the old one after a reload. saved: our checkpoint, last: what this page saw as a guest. */
    restore(saved, ctx, last) {
      const seen = last?.shared ?? {}, fits = saved?.v === VERSION;
      const s = blank(lobby.restore(fits ? saved.lobby : null, seen.lobby, ctx));
      s.worlds = Math.max(fits ? saved.n ?? 0 : 0, seen.world?.id ?? 0);
      if (fits) Object.assign(s, { looks: saved.looks ?? {}, skill: saved.skill ?? 1, next: saved.next ?? s.next });
      const rows = fits ? saved.slots ?? [] : [];
      s.slots = Array.from({ length: SLOTS }, (_, i) => {
        const [seat, color, team, look, bot, revenge, on, lawn, owner] = rows[i] ?? [];
        if (!rows[i]) return null;
        const name = seat ? ctx.seat(seat)?.name ?? 'Player' : BOTS.find((b) => b.id === bot)?.name ?? 'Bot';
        return { seat: seat || null, name, color, team, look: cleanLook(look), bot: seat ? '' : bot || BOTS[0].id, revenge, on: on || undefined, lawn, owner: owner || null };
      });
      const L = s.lobby, running = L.phase === 'play' || L.phase === 'results';
      const w = running && fits ? loadMatch(saved, { id: s.worlds + 1, slots: s.slots, opts: options(s), t0: (t) => Math.round(ctx.time + RESUME * 1000 - t * 1000) }) : null;
      if (w) {
        s.worlds = w.id;
        s.world = w;
        s.phase = L.phase;
        if (L.phase === 'play') resume(s, ctx);
        else (w.over = { winners: L.results?.winners ?? [], team: L.results?.team ?? -1, title: L.results?.title ?? '' }), (w.t0 = Math.round(ctx.time - w.t * 1000));
        ctx.save();
        return s;
      }
      // Between two matches, or the match can not be rebuilt.
      if (L.phase === 'countdown') L.startsAt = Math.round(ctx.time + sim.COUNTDOWN * 1000);
      else if (running) Object.assign(L, { phase: 'lobby', results: null, votes: {} });
      s.phase = 'lobby'; // a countdown is noticed by the first step
      openLobby(s, ctx);
      return s;
    },
  };
}
const blank = (L) => ({ lobby: L, slots: Array(SLOTS).fill(null), looks: {}, world: null, worlds: 0, next: { arenas: ['acre', 'moat'], votes: {} }, phase: 'lobby', sentAt: 0, every: FRAME.fast, refused: 0, skill: 1, spent: {} });
/** What the world gets from the lobby. Auto bots drive as well as s.skill says. */
const options = (s) => ({ ...s.lobby.opts, skill: s.lobby.opts.skill === 'auto' ? s.skill : s.lobby.opts.skill });
const whole = (v, min, max) => Math.min(max, Math.max(min, Math.round(Number(v)) || 0));
/** A budget per person. The whole lawn is expensive, so that one is limited harder. */
function allowed(s, seat, name, ctx) {
  const b = (s.spent[seat.id] ??= { n: TALK.burst, at: ctx.time, full: -1e9 });
  b.n = Math.min(TALK.burst, b.n + ((ctx.time - b.at) / 1000) * TALK.rate);
  b.at = ctx.time;
  if (name === 'full') {
    if (ctx.time - b.full < 600) return false;
    b.full = ctx.time;
  }
  return b.n >= 1 && (b.n--, true);
}

// ---- seats, slots, bots ---------------------------------------------------------------------------------------------------

const mowerOf = (s, seatId) => s.world.mowers.find((m) => m?.seat === seatId) ?? null;

function person(s, seat) {
  const row = s.lobby.seats[seat.id];
  return { seat: seat.id, name: seat.name, color: Math.max(0, COLORS.indexOf(row?.color)), team: row?.team ?? 0, look: s.looks[seat.id] ?? cleanLook(), bot: '', revenge: -1, owner: seat.owner ?? null };
}
function robot(s, taken) {
  const used = new Set(s.slots.map((q) => q?.bot)), b = BOTS.find((q) => !used.has(q.id)) ?? BOTS[0];
  const color = LAWN.findIndex((_, i) => !taken.has(i));
  return { seat: null, name: b.name, color: Math.max(0, color), team: 0, look: [indexOf(GARDENERS, b.who), indexOf(MOWERS, b.mower), 0, 0, 0, 0, 0], bot: b.id, revenge: -1 };
}
/** Who drives in the lobby and in the next match: people keep their slot, bots fill up to the option. */
function arrange(s, ctx) {
  const people = ctx.seats.filter((q) => !q.isBot), before = s.slots;
  const slots = Array(SLOTS).fill(null);
  for (const seat of people) {
    let slot = before.findIndex((q) => q?.seat === seat.id);
    if (slot < 0 || slots[slot]) slot = slots.findIndex((q, i) => !q && !people.some((o) => before[i]?.seat === o.id));
    if (slot >= 0) slots[slot] = { ...person(s, seat), ...(before[slot]?.seat === seat.id ? { revenge: before[slot].revenge, on: before[slot].on } : {}) };
  }
  const { mode, bots } = s.lobby.opts, feud = mode === 'feud';
  let wanted = Math.max(people.length, Math.min(SLOTS, bots));
  if (feud) wanted = Math.min(SLOTS, Math.max(2, 2 * Math.max(...[0, 1].map((t) => slots.filter((q) => q?.team === t && q.seat).length)), bots === 0 ? 0 : people.length <= 2 ? 2 : bots));
  if (mode === 'garden') wanted = Math.min(SLOTS, Math.max(people.length, Math.min(bots, 4)));
  s.slots = slots;
  const taken = new Set(slots.filter(Boolean).map((q) => q.color));
  for (let i = 0; i < SLOTS && slots.filter(Boolean).length < wanted; i++) {
    if (slots[i]) continue;
    const old = before[i]?.bot && !taken.has(before[i].color) ? before[i] : null;
    slots[i] = old && !slots.some((q) => q?.bot === old.bot) ? { ...old } : robot(s, taken);
    taken.add(slots[i].color);
    if (feud) slots[i].team = slots.filter((q, k) => q && k !== i && q.team === 0).length <= slots.filter((q, k) => q && k !== i && q.team === 1).length ? 0 : 1;
  }
  for (const q of slots) {
    if (!q) continue;
    q.lawn = feud ? TEAMS[q.team].lawn : q.color;
    q.team = feud ? q.team : 0;
    // Revenge is about a person, not about a place.
    if (!q.on || identity(slots[q.revenge]) !== q.on) (q.revenge = -1), (q.on = undefined);
  }
  if (s.world?.mode === 'lobby') populate(s);
}
const identity = (q) => q && (q.seat || q.bot);
/** The lobby lawn follows the slots without a restart. */
function populate(s) {
  const w = s.world;
  s.slots.forEach((info, i) => {
    const m = w.mowers[i];
    if (!info) return void (m && ((w.mowers[i] = null), sim.emit(w, 'seat', { slot: i, how: 2 })));
    if (m && m.seat === info.seat && m.bot === info.bot) {
      Object.assign(m, { name: info.name, look: info.look, type: info.look[1] });
      if (m.color !== info.color) recolor(w, m, info.color);
      return;
    }
    const a = (i / SLOTS) * Math.PI * 2, fresh = sim.addMower(w, i, { ...info, revenge: -1 }, { x: Math.cos(a) * 11, z: Math.sin(a) * 8, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)) });
    fresh.epoch = ((m?.epoch ?? 0) + 1) % 16;
    fresh.stat.lobby = true;
    sim.emit(w, 'seat', { slot: i, how: 0 });
  });
}
function recolor(w, m, color) {
  const value = color + 1;
  for (let i = 0; i < w.lawn.N; i++) if (w.lawn.own[i] === m.value) w.lawn.set(i, value, w.t);
  Object.assign(m, { color, value });
}
/**
 * Somebody joins. In a running match: their own mower from before, else a bot's (Feud: in the team with fewer people, otherwise
 * the one with the least lawn), else a free place. In the last seconds they watch and play the next round.
 */
function sitDown(s, seat, ctx) {
  const w = s.world;
  if (w.mode === 'lobby') return arrange(s, ctx);
  if (mowerOf(s, seat.id) || w.over || (w.mode !== 'garden' && w.len - w.t < JOIN.late)) return;
  const all = sim.live(w), bots = all.filter((m) => !m.seat), feud = w.mode === 'feud', people = [0, 1].map((t) => all.filter((m) => m.seat && m.team === t).length);
  let team = feud ? (people[0] === people[1] ? s.lobby.seats[seat.id]?.team ?? 0 : people[0] < people[1] ? 0 : 1) : 0;
  const mine = seat.owner && bots.find((m) => m.owner === seat.owner);
  if (feud && !bots.some((m) => m.team === team) && people[0] === people[1] && bots.length) team = 1 - team;
  const bot = mine || bots.filter((m) => !feud || m.team === team).sort((a, b) => w.lawn.count[a.value] - w.lawn.count[b.value] || a.stat.cut - b.stat.cut)[0];
  const info = person(s, seat);
  if (bot) {
    // Colour, land, hay, upgrades and the type of mower stay. The gardener is theirs.
    const look = [info.look[0], bot.look[1], ...info.look.slice(2)];
    Object.assign(bot, { seat: seat.id, name: info.name, bot: '', look, since: w.t, owner: info.owner, revenge: -1 });
    s.slots[bot.slot] = { ...s.slots[bot.slot], ...info, color: bot.color, team: bot.team, look };
    if (!seat.connected) return;
    autopilot(w, bot, false);
    return void sim.emit(w, 'seat', { slot: bot.slot, how: 1 });
  }
  if (!squeezeIn(s, info, team)) return;
  // One against one: both sides get a second mower.
  if (feud && all.length % 2 === 0) squeezeIn(s, robot(s, new Set(sim.live(w).map((m) => m.color))), 1 - team);
}
/** A new mower in a running match: a free porch, a painted circle, some hay and as many upgrades as the median player. */
function squeezeIn(s, info, team) {
  const w = s.world, slot = w.mowers.findIndex((m) => !m), all = sim.live(w);
  if (slot < 0) return false;
  if (w.mode === 'feud') Object.assign(info, { team, lawn: TEAMS[team].lawn });
  else {
    const used = new Set(all.map((m) => m.value - 1)), free = (c) => !used.has(c);
    info.color = free(info.color) ? info.color : Math.max(0, LAWN.findIndex((_, c) => free(c)));
    Object.assign(info, { team: 0, lawn: info.color });
  }
  const home = porch(w, info, slot), m = sim.addMower(w, slot, info, home);
  s.slots[slot] = { ...info };
  w.few = sim.live(w).length <= 3 && w.mode !== 'garden';
  if (w.mode !== 'garden') {
    w.homes.push({ ...home, value: m.value, slot });
    paintHomes(w.lawn, [{ ...home, value: m.value }], JOIN.radius, w.t);
    for (let i = 0; i < JOIN.bales; i++) sim.addBale(w, m, BALE_GRASS);
    // All but one of the median player's upgrades at once, the last one is theirs to choose.
    const picks = all.map((o) => o.taken).sort((a, b) => a - b)[Math.floor(all.length / 2)] ?? 0;
    if (picks) m.coins = PICK_AT[picks - 1];
    while (m.taken < picks - 1) {
      const open = PICKS.map((p, i) => i).filter((i) => m.level[i] < PICKS[i].max);
      m.level[w.rng.pick(open)]++;
      m.taken++;
    }
  }
  sim.hold(m, 0.05);
  sim.emit(w, 'seat', { slot, how: 0 });
  return true;
}
function porch(w, info, slot) {
  if (w.mode !== 'rumble') {
    // In the garden and in a feud: beside the others of the team.
    const team = Array.from({ length: SLOTS }, (_, i) => ({ team: info.team, i })), all = homesFor(w.arena, team);
    return all.slice().sort((a, b) => room(w, b) - room(w, a))[0] ?? all[slot];
  }
  const X = w.arena.w / 2, Z = w.arena.h / 2;
  let best = null;
  for (let k = 0; k < 24; k++)
    for (let part = 0.94; part > 0.4; part -= 0.06) {
      const t = (k / 24) * Math.PI * 2, p = { x: Math.round(Math.cos(t) * X * part * 100) / 100, z: Math.round(Math.sin(t) * Z * part * 100) / 100 };
      if (distAt(w.arena, p.x, p.z) < 3.2 || X - Math.abs(p.x) < 3.2 || Z - Math.abs(p.z) < 3.2) continue;
      if (!best || room(w, p) > room(w, best)) best = { ...p, yaw: Math.atan2(-p.x, -p.z) };
      break;
    }
  return best ?? { x: 0, z: 0, yaw: 0 };
}
/** Metres to the nearest mower or porch. */
const room = (w, p) => Math.min(...sim.live(w).map((m) => Math.hypot(m.x - p.x, m.z - p.z)), ...w.homes.map((h) => Math.hypot(h.x - p.x, h.z - p.z)), 99);
/** Somebody left for good: a bot goes on with the same colour, land and hay. If they come back, they get it back. */
function standUp(s, seat, ctx) {
  const w = s.world;
  if (w.mode === 'lobby') return arrange(s, ctx);
  const m = mowerOf(s, seat.id);
  if (!m) return;
  const b = BOTS.find((q) => !w.mowers.some((o) => o?.bot === q.id)) ?? BOTS[0], look = [indexOf(GARDENERS, b.who), m.look[1], 0, 0, 0, 0, 0];
  Object.assign(m, { seat: null, bot: b.id, name: b.name, look, brain: {}, owner: m.owner ?? s.slots[m.slot]?.owner ?? null });
  Object.assign(s.slots[m.slot], { seat: null, bot: b.id, name: b.name, look, owner: m.owner });
  if (m.auto) sim.hold(m, 0);
  autopilot(w, m, true);
  sim.emit(w, 'seat', { slot: m.slot, how: 2 });
}
/** The host drives while a player is away. Giving back works like the end of a stun, see hold() in world.js. */
function autopilot(w, m, on) {
  if (m.auto === on) return;
  m.auto = on;
  m.idle = m.silent = 0;
  m.brain = {};
  Object.assign(m, { dash: 0, arc: 0, throwing: 0 });
  sim.hold(m, on ? 0 : 0.05);
  if (w.mode !== 'lobby' && m.seat) sim.emit(w, 'auto', { slot: m.slot, on });
}
/** After a match: who wants revenge on whom, and how good the bots have to be next time. */
function afterwards(s, end) {
  const w = s.world;
  if (w.mode === 'garden') return;
  for (const m of sim.live(w)) {
    const q = s.slots[m.slot], row = end.rows.find((r) => r.slot === m.slot), thief = row && row.robbed >= 0 && m.stat.by[row.robbed] >= 3 ? row.robbed : -1;
    if (q) (q.revenge = thief), (q.on = thief >= 0 ? identity(w.mowers[thief]) : undefined);
  }
  // Auto: the bots should end up with about 85% of what people get.
  const score = (list) => list.reduce((sum, m) => sum + (w.mode === 'rumble' ? w.lawn.count[m.value] : m.stat.cut), 0) / list.length;
  const people = sim.live(w).filter((m) => m.seat && !m.auto), bots = sim.live(w).filter((m) => m.bot);
  if (!people.length || !bots.length) return;
  const part = score(bots) / Math.max(1, score(people));
  if (part > 0.97) s.skill = Math.max(0, s.skill - 0.5);
  if (part < 0.73) s.skill = Math.min(2, s.skill + 0.5);
}
function setLook(s, seat, look, ctx) {
  s.looks[seat.id] = look;
  if (s.world.mode === 'lobby') arrange(s, ctx);
}
/** Stop everybody for 3, 2, 1. The clock on all pages goes back by the same time, so nobody loses a second. */
export function resume(s, ctx) {
  const w = s?.world;
  if (!w || w.mode === 'lobby' || w.over || w.t < 0) return;
  w.pause = RESUME;
  w.t0 = Math.round(ctx.time + RESUME * 1000 - w.t * 1000);
  w.resume = Math.round(ctx.time + RESUME * 1000);
  for (const m of w.mowers) if (m) sim.hold(m, RESUME);
}

// ---- worlds -------------------------------------------------------------------------------------------------------------------

function open(s, ctx, spec) {
  s.worlds++;
  s.world = sim.createWorld({ id: s.worlds, seed: hash('rainbow-mower', s.worlds, Math.round(ctx.time)), slots: s.slots, opts: options(s), rules: RULES[spec.mode], ...spec });
  s.world.t0 = Math.round(ctx.time - s.world.t * 1000);
  s.sentAt = ctx.time;
}
function openLobby(s, ctx) {
  open(s, ctx, { mode: 'lobby', arena: 'acre', size: 'porch', t: 0, len: 0 });
  arrange(s, ctx);
}
function openMatch(s, ctx) {
  arrange(s, ctx);
  const { mode, arena, length } = s.lobby.opts, n = s.slots.filter(Boolean).length;
  const votes = [0, 0];
  for (const v of Object.values(s.next.votes)) votes[v]++;
  const chosen = arena === 'vote' ? s.next.arenas[votes[1] > votes[0] ? 1 : 0] : arena;
  const id = mode === 'garden' ? Object.keys(GARDENS)[s.lobby.round % 4] : chosen;
  open(s, ctx, { mode, arena: id, size: sizeFor(mode, n), len: mode === 'feud' ? FEUD.length : Number(length) || RUMBLE.length, t: (ctx.time - s.lobby.startsAt) / 1000 });
  const rest = Object.keys(ARENAS).filter((k) => k !== chosen), i = hash(s.worlds, ctx.time) % rest.length;
  s.next = { arenas: [rest[i], rest[(i + 1 + (hash(s.worlds) % (rest.length - 1))) % rest.length]], votes: {} };
}

// ---- what travels -----------------------------------------------------------------------------------------------------------------

function flush(s, ctx) {
  const w = s.world, changed = w.lawn.take();
  s.sentAt = ctx.time;
  const more = {}, p = packsOf(w), l = encodeLoose(w.loose);
  if (p.join() !== w.sentPacks) (more.p = p), (w.sentPacks = p.join());
  if (l !== (w.sentLoose ?? '')) more.l = w.sentLoose = l;
  if (!changed.length && !w.out.length && !('p' in more) && !('l' in more)) return;
  const events = w.out.map(packEvent), row = [w.id, ++w.n, changed.length ? encodeCells(w.lawn, changed) : '', events];
  w.out = [];
  if (Object.keys(more).length) row.push(more);
  ctx.broadcast('f', row);
}
/** Colours of every tower, one hexadecimal digit per bale. Sent when a tower grows or is robbed, not while it is being sold. */
const packsOf = (w) => w.mowers.map((m) => m?.tower ?? '');
/** 32-bit check of the whole lawn, the same on every page when nothing got lost. */
export function checksum(lawn) {
  let h = 7;
  for (let i = 0; i < lawn.N; i++) h = (Math.imul(h, 31) + lawn.own[i]) | 0;
  return h >>> 0;
}
export function snapshotOf(w) {
  return encodeSnapshot({
    world: w.id % 64, n: w.n % 65536, pause: w.pause,
    mowers: w.mowers.filter(Boolean).map((m) => ({
      slot: m.slot, x: m.x, z: m.z, y: m.y, yaw: m.yaw, v: m.v, width: m.width, bales: m.pack.length, clip: m.clip * 15, combo: m.combo * 63,
      cool: m.charges >= sim.chargesMax(m) ? 31 : Math.min(30, (1 - m.cool / sim.coolTime(m)) * 31), charges: m.charges, item: m.item,
      offerA: m.offer ? m.offer[0] + 1 : 0, offerB: m.offer ? m.offer[1] + 1 : 0, offerT: Math.ceil(m.offerT), rope: m.rope ?? 0, epoch: m.epoch, flags: m.flags, coins: m.coins,
    })),
    // Too many things at once: old molehills are the first ones nobody sees.
    movers: [...w.movers].sort((a, b) => (a.kind === 'molehill') - (b.kind === 'molehill')).slice(0, MAX_MOVERS).map((o) => ({ ...o, kind: MOVERS.indexOf(o.kind), by: (o.by ?? -1) + 1 })),
  });
}
/** Keys and shapes: see Shared in protocol.js */
export function sharedOf(s) {
  const w = s.world;
  return {
    lobby: lobby.view(s.lobby),
    world: { id: w.id, mode: w.mode, arena: w.arena.id, size: w.arena.size, t0: w.t0, len: w.len, homes: w.homes.map((h) => [h.x, h.z, h.value]), few: w.few, resume: w.resume ?? 0 },
    slots: s.slots.map((q, i) => {
      const m = w.mowers[i];
      return q && { seat: m?.seat ?? q.seat, name: m?.name ?? q.name, color: m?.color ?? q.color, team: q.team, look: m?.look ?? q.look, bot: m?.bot ?? q.bot, level: m?.level ?? [0, 0, 0, 0, 0], cards: m?.cards ?? [], revenge: m ? m.revenge : q.revenge };
    }),
    bubbles: w.bubbles.map((v) => v.toString(16)).join(''),
    gold: w.gold,
    props: w.arena.props.map((p) => (p.solid ? 1 : 0)).join(''),
    next: s.next,
    mode: w.rules.shared?.(w) ?? null,
  };
}
export { ITEMS };
