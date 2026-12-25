// The game as shared/net.js wants it: lobby + world + modes + bots on the host. Runs the same for solo and for a room.
import { createLobby } from '../../../../shared/lobby.js';
import { hash } from '../../../../shared/rng.js';
import { CFG, FLAG } from '../config.js';
import { HERO } from '../data/heroes.js';
import { HATS, HAT_INDEX } from '../data/hats.js';
import { getMap } from '../data/maps.js';
import { LOBBY, MODES, fieldSize, mapFor } from '../data/modes.js';
import { modeOf } from '../modes/index.js';
import { summary } from '../modes/results.js';
import { think } from '../bots/index.js';
import { decodePose, decodeSnapshot, encodeSnapshot, MOVER_KINDS } from '../protocol.js';
import { act, addArcher, baseMods, claimPose, createWorld, flagsOf, handTo, spawn, spawnPoint, stepWorld, strip, takeOver } from '../sim/world.js';
import { emit, r2 } from '../sim/combat.js';

export const lobby = createLobby(LOBBY);
const COUNTS = ['defeats', 'downs', 'banked', 'robbed', 'saved', 'heads', 'popped', 'lost', 'tallest', 'shots', 'hits', 'taken', 'longHead', 'lostNearHome', 'rolledOff', 'falls', 'airDefeats', 'tomatoes'];

const seatOf = (w, id) => w?.archers.find((a) => a.seat === id && !a.free);
const people = (ctx) => ctx.seats.filter((s) => !s.isBot).length;

/** Lobby options with a mode that exists, so that mode, map and field size always fit together. */
const chosen = (s) => ({ ...s.lobby.opts, mode: modeOf(s.lobby.opts.mode).id });

/** A new world for the warm-up or a match. mode.start() places stands and spawns everybody. */
function build(s, ctx, id, extra = {}) {
  const def = modeOf(id), opts = { ...chosen(s), ...extra }, before = s.w;
  const size = id === 'warmup' ? fieldSize(opts, people(ctx)) : ctx.seats.length;
  s.n = (s.n + 1) % 32;
  s.map = extra.map ?? mapFor(opts, size);
  const w = createWorld({ map: s.map, mode: def, seed: hash(s.seed, s.n), time: ctx.time, rules: def.rules, online: !ctx.solo });
  s.w = w;
  s.turn = 0;
  for (const seat of ctx.seats) {
    const a = enter(s, seat, ctx);
    a.ep = seatOf(before, seat.id)?.ep ?? 0; // positions sent in the old world must not count in the new one
  }
  def.start(w, opts, s.last);
  ctx.save();
  return w;
}
function enter(s, seat, ctx) {
  const row = s.lobby.seats[seat.id] ?? {}, wear = s.wear[seat.id] ?? {}, w = s.w;
  const old = w.archers.find((a) => a.free);
  const a = addArcher(w, {
    seat: seat.id, name: seat.isBot ? HERO[row.pick]?.name ?? seat.name : seat.name, team: w.rules.teams ? (row.team ?? 0) : null, hero: row.pick ?? 'fox',
    hat: wear.hat, look: wear.look ?? 0, person: !seat.isBot, trusted: seat.isBot || seat.isHost || ctx.solo, level: levelOf(s, row),
  });
  a.wear = wear;
  if (old) {
    // Take the empty place, slots must stay small and stable.
    w.archers.pop();
    a.slot = old.slot;
    a.ep = old.ep;
    w.archers[old.slot] = a;
  }
  return a;
}
const levelOf = (s) => (s.lobby.opts.level > 0 ? s.lobby.opts.level : 2);

/** Somebody arrives while a match is running: he takes over a bot on the side with fewer people. */
function dropIn(s, seat, ctx) {
  const w = s.w, count = (team) => w.archers.filter((a) => a.person && a.team === team).length;
  const bots = w.archers.filter((a) => !a.person && !a.free && !a.out);
  const mine = bots.find((a) => seat.owner && a.owner === seat.owner);
  const a = mine ?? bots.sort((p, q) => count(p.team) - count(q.team) || q.hats.length - p.hats.length)[0];
  if (!a) return void (w.archers.length < 8 && spawnNew(s, seat, ctx));
  const old = a.seat;
  handTo(w, a, { seat: seat.id, name: seat.name, trusted: seat.isHost || ctx.solo });
  a.since = w.time + 10000; // his page still has to load
  a.wear = s.wear[seat.id] ?? {};
  Object.assign(s.lobby.seats[seat.id] ?? {}, { team: a.team, pick: a.hero });
  emit(w, 'join', { i: a.slot, who: seat.name, how: 'takeover' });
  if (a.alive) spawn(w, a, w.mode.spawnPoint?.(w, a) ?? spawnPoint(w, a), { safe: 2 });
  if (old && ctx.seat(old)?.isBot) ctx.removeBot(old);
}
function spawnNew(s, seat, ctx) {
  const a = enter(s, seat, ctx);
  emit(s.w, 'join', { i: a.slot, who: seat.name, how: 'new' });
  if (s.w.mode.lateJoin?.(s.w, a) === 'wait') {
    a.out = true; // sits on the wall with tomatoes until the next round
    return emit(s.w, 'sit', { i: a.slot, on: 1 });
  }
  spawn(s.w, a, s.w.mode.spawnPoint?.(s.w, a) ?? spawnPoint(s.w, a));
}
/** The bot plays on while a person is away, and gives the archer back. */
function setAway(w, a, away) {
  if (!a?.person || a.away === away) return;
  a.away = away;
  if (away) takeOver(w, a);
  else handTo(w, a, { seat: a.seat, name: a.name, trusted: a.host });
}

/** @returns {import('../../../../shared/net.js').NetOptions} */
/** @param {{seed?:number}} [options] seed: anything that differs from room to room */
export function createRules({ seed = 1 } = {}) {
  return {
    tick: CFG.TICK, snapshotHz: CFG.SNAPSHOT_HZ, inputHz: CFG.INPUT_HZ, checkpointMs: 2000,
    init(ctx) {
      const s = { lobby: lobby.init(ctx), w: null, n: 0, turn: 0, seed, map: 'sunCourt', wear: {}, kind: 'warmup', last: null };
      build(s, ctx, 'warmup');
      return s;
    },
    join(s, seat, ctx) {
      lobby.join(s.lobby, seat, ctx);
      if (!s.w) return;
      if (s.lobby.phase === 'play' || s.lobby.phase === 'results') return void (seat.isBot || dropIn(s, seat, ctx));
      spawnNew(s, seat, ctx);
    },
    leave(s, seat, ctx) {
      const a = seatOf(s.w, seat.id);
      lobby.leave(s.lobby, seat, ctx);
      delete s.wear[seat.id];
      if (!a) return;
      emit(s.w, 'left', { i: a.slot, who: a.name });
      if (s.kind !== 'warmup' && a.person) {
        a.person = false;
        a.seat = null;
        a.owner = seat.owner;
        a.name += ' · bot';
        takeOver(s.w, a);
      } else {
        strip(s.w, a);
        Object.assign(a, { free: true, out: true, alive: false, seat: null, person: false });
      }
    },
    presence(s, seat, connected) {
      setAway(s.w, seatOf(s.w, seat.id), !connected);
    },
    input(s, seat, raw, ctx) {
      const p = decodePose(raw, ctx.time), a = p && seatOf(s.w, seat.id);
      if (!a) return undefined;
      a.host = seat.isHost || ctx.solo;
      if (p.t === a.lastT) return 1; // a sleeping page: net.js repeats its last message, that is no sign of life
      a.lastT = p.t;
      a.heard = s.w.time; // counts for everybody, also for somebody who is defeated or sits on the wall
      setAway(s.w, a, !!p.idle);
      if (!a.away) claimPose(s.w, a, p);
      return 1;
    },
    action(s, seat, name, data, ctx) {
      const w = s.w, a = seatOf(w, seat.id);
      if (lobby.owns(name)) {
        const result = lobby.action(s.lobby, seat, name, data, ctx);
        if (name === 'pick' && a && s.kind === 'warmup') a.hero = data.pick;
        return result;
      }
      if (name === 'wear') {
        const clean = { hat: HAT_INDEX[data?.hat] !== undefined && data.hat !== 'golden' ? data.hat : 'feather', look: [0, 1, 2].includes(data?.look) ? data.look : 0, trail: String(data?.trail ?? '').slice(0, 12), tip: String(data?.tip ?? '').slice(0, 12), level: Math.max(1, Math.min(30, Math.round(data?.level) || 1)) };
        s.wear[seat.id] = clean;
        if (a) {
          a.wear = clean;
          a.look = clean.look;
          a.hat = clean.hat;
          const own = a.hats.find((h) => h.o === a.slot);
          if (own && s.kind === 'warmup') own.k = HAT_INDEX[clean.hat];
        }
        return null;
      }
      if (name === 'hero') {
        if (!HERO[data?.hero]) throw Error('Unknown hero');
        if (s.lobby.seats[seat.id]) s.lobby.seats[seat.id].pick = data.hero;
        if (a) s.kind === 'warmup' || !a.alive ? (a.hero = data.hero) : (a.nextHero = data.hero);
        return null;
      }
      if (name === 'emote') return a && emit(w, 'emote', { i: a.slot, k: String(data?.k ?? '').slice(0, 12) }), null;
      if (a && !a.away) act(w, a, name, data);
      return null;
    },
    step(s, dt, ctx) {
      const change = lobby.step(s.lobby, ctx), opts = chosen(s);
      if (change === 'play') {
        s.kind = modeOf(opts.mode).id;
        build(s, ctx, s.kind);
      } else if (change === 'lobby' && s.kind !== 'warmup') {
        s.kind = 'warmup';
        build(s, ctx, 'warmup');
      } else if (s.kind === 'warmup' && s.lobby.phase === 'lobby' && s.map !== mapFor(opts, fieldSize(opts, people(ctx)))) build(s, ctx, 'warmup');
      const w = s.w;
      w.time = ctx.time;
      // A silent page (hidden tab, locked phone) hands over to the bot. The next position it sends takes the archer back.
      for (const a of w.archers) if (a.person && !a.away && w.time - Math.max(a.heard ?? 0, w.began, a.since ?? 0) > 3000) setAway(w, a, true);
      stepWorld(w, dt, s.lobby.phase === 'results' ? null : think);
      for (const [name, data] of w.events.splice(0)) ctx.broadcast(name, data);
      // A mode went on to its next round or event (sim/world.js freshField): a new world number tells every page to forget the old field.
      if (w.turn !== s.turn) {
        s.turn = w.turn;
        s.n = (s.n + 1) % 32;
        s.map = w.map.id;
        ctx.save();
      }
      if (w.result && s.lobby.phase === 'play') {
        const facts = summary(w);
        s.last = { win: facts.win, teams: w.rules.teams, debt: facts.debt }; // the warm-up dresses people with it
        lobby.finish(s.lobby, facts, ctx);
      }
    },
    snapshot: (s) => encodeSnapshot(toSnapshot(s)),
    shared: (s, ctx) => toShared(s, ctx),
    checkpoint: (s) => ({ lobby: s.lobby, n: s.n, seed: s.seed, map: s.map, kind: s.kind, wear: s.wear, last: s.last, w: saveWorld(s.w) }),
    restore(saved, ctx, last) {
      const s = { lobby: lobby.restore(saved?.lobby, last.shared?.lobby, ctx), w: null, n: saved?.n ?? 0, turn: 0, seed: saved?.seed ?? hash(ctx.time), map: 'sunCourt', wear: saved?.wear ?? {}, kind: 'warmup', last: saved?.last ?? null };
      if (saved?.w && saved.kind !== 'warmup' && s.lobby.phase === 'play') loadWorld(s, saved, ctx, last);
      else build(s, ctx, 'warmup');
      return s;
    },
  };
}

// ---- what everybody sees -------------------------------------------------------------------------------------------

export function toSnapshot(s) {
  const w = s.w;
  return {
    map: w.map.index, n: s.n,
    archers: w.archers.filter((a) => !a.free).map((a) => ({ i: a.slot, x: a.x, y: a.y, z: a.z, yaw: a.yaw, pitch: a.pitch, hp: a.hp, draw: a.drawing, act: a.act, actTime: a.actTime, fl: flagsOf(w, a), ep: a.ep, ult: a.ult, cool: a.lent ? 0 : Math.max(0, (a.coolAt - w.time) / 1000), hats: a.hats })),
    loose: w.loose.slice(-48).map((h) => ({ id: h.id % 1024, k: h.k, o: h.o, x: h.x, y: h.y, z: h.z, f: h.from, s: w.time < h.land ? 0 : h.until - w.time < CFG.HAT.BLINK * 1000 ? 2 : 1 })),
    movers: w.movers.slice(0, 28).map((m) => ({ id: m.id, k: MOVER_KINDS.indexOf(m.k), by: m.by ?? 15, x: m.x, y: m.y, z: m.z, yaw: m.yaw ?? 0, hp: m.hp === undefined ? 15 : Math.round((15 * m.hp) / (m.hpMax ?? m.hp ?? 1)), n: m.n ?? 0 })),
  };
}
export function toShared(s, ctx) {
  const w = s.w, base = baseMods(), mods = {};
  for (const k in base) if (w.mods[k] !== base[k] && k !== 'boomBlast') mods[k] = w.mods[k];
  return {
    lobby: lobby.view(s.lobby),
    cast: w.archers.filter((a) => !a.free).map((a) => ({ i: a.slot, id: a.seat, name: a.person ? (ctx.seat(a.seat)?.name ?? a.name) : a.name, team: a.team, hero: a.hero, look: a.look, hat: HAT_INDEX[a.hat], wear: a.wear, bot: a.person ? 0 : 1, ...(a.lent && { lent: a.lent }) })),
    match: { n: s.n, mode: w.mode.id, map: w.map.id, cut: w.cut, mods, rules: { teams: w.rules.teams, hp: w.rules.hp, plain: w.rules.plain, sameBow: w.rules.sameBow, maxHats: w.rules.maxHats, damage: w.rules.damage }, began: Math.round(w.began), s: w.mode.status?.(w) ?? {} },
    zones: w.zones.map(({ tick, ...z }) => z),
    stands: w.stands.map((d) => ({ team: d.team, x: d.x, z: d.z, open: d.open, hats: d.hats.map((h) => [h.k, h.o]) })),
    pickups: w.pickups.map((p) => ({ id: p.id, k: p.k, x: p.x, z: p.z, on: p.on ? 1 : 0, back: Math.round(p.back ?? 0) })),
    board: w.archers.map((a) => (a.free ? null : [a.c.defeats, a.c.downs, a.c.banked, a.c.robbed, a.c.saved, a.c.heads])),
  };
}

// ---- checkpoint ----------------------------------------------------------------------------------------------------

export function saveWorld(w) {
  return {
    map: w.map.id, cut: w.cut, t: Math.round(w.time), began: Math.round(w.began), m: w.mode.save?.(w) ?? w.m, made: w.made, lost: w.lost, nh: w.nextHat,
    stands: w.stands.map((d) => [d.team, d.x, d.z, d.hats.map((h) => [h.k, h.o])]),
    a: w.archers.map((a) => (a.free ? 0 : [a.seat, a.name, a.team, a.hero, a.hat, a.look, a.person ? 1 : 0, a.level, Math.round(a.hp), Math.round(a.ult), r2(a.x), r2(a.y), r2(a.z), a.alive ? 1 : 0, a.hats.map((h) => [h.k, h.o]), COUNTS.map((k) => Math.round(a.c[k])), a.out ? 1 : 0, a.owner ?? 0])),
  };
}
/** A new host goes on with the saved match. The newest snapshot this page saw is fresher than the checkpoint, so positions and towers come from there. */
export function loadWorld(s, saved, ctx, last) {
  const c = saved.w, def = modeOf(saved.kind), w = createWorld({ map: c.map, mode: def, seed: hash(saved.seed, saved.n, 'again'), time: ctx.time, rules: def.rules, online: !ctx.solo });
  const seen = typeof last?.snapshot === 'string' ? decodeSnapshot(last.snapshot) : null, fresh = seen && seen.n === saved.n ? seen : null;
  s.w = w;
  s.kind = saved.kind;
  s.map = c.map;
  w.cut = last?.shared?.match?.n === saved.n ? last.shared.match.cut : c.cut;
  w.began = c.began;
  const hat = ([k, o]) => ({ id: w.nextHat++, k, o });
  c.a.forEach((row, slot) => {
    const [seat, name, team, hero, own, look, person, level, hp, ult, x, y, z, alive, hats, counts, out, owner] = row || [];
    const now = fresh?.archers.find((r) => r.i === slot), here = seat && ctx.seat(seat);
    const a = addArcher(w, { seat, name, team, hero, hat: own, look, person: !!person, trusted: !person || !!here?.isHost, level });
    if (!row) return void Object.assign(a, { free: true, out: true });
    Object.assign(a, { x: now?.x ?? x, y: Math.max(0, now?.y ?? y), z: now?.z ?? z, hp: now?.hp || hp, ult: now?.ult ?? ult, alive: now ? !!(now.fl & FLAG.ALIVE) : !!alive, out: !!out, owner: owner || undefined, ep: ((now?.ep ?? 0) + 1) & 7, host: !!here?.isHost, wear: s.wear[seat] ?? {} });
    a.hats = (now?.hats.map((h) => [h.k, h.o]) ?? hats).map(hat);
    COUNTS.forEach((k, i) => (a.c[k] = counts[i] ?? 0));
    a.respawnAt = w.time + 2000;
    a.safeUntil = w.time + 3000;
    if (a.body) Object.assign(a.body, { x: a.x, y: a.y, z: a.z });
    if (person && !here) (a.person = false), (a.seat = null), takeOver(w, a);
  });
  const stands = last?.shared?.match?.n === saved.n && last.shared.stands ? last.shared.stands.map((d) => [d.team, d.x, d.z, d.hats]) : c.stands;
  w.stands = stands.map(([team, x, z, hats]) => ({ team, x, z, open: false, hats: hats.map(hat) }));
  w.made = w.archers.reduce((n, a) => n + a.hats.length, 0) + w.stands.reduce((n, d) => n + d.hats.length, 0);
  const { stands: _, ...m } = c.m;
  w.m = m;
  def.load?.(w, c.m);
}
export { getMap, HATS, MODES };
