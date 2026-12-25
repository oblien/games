// The side of the host: lobby, people who come and go, bots, the running match. Everything here runs only in the browser that owns the room (or alone in solo).
// Slots are bodies in the match, seats are people or bots in the room. S.slots[slot].seat connects them.
import { createRng, hash } from '../../../../shared/rng.js';
import { think, TEMPO } from '../bots/brain.js';
import { ARENA_IDS } from '../data/arenas.js';
import { HAT_IDS } from '../data/awards.js';
import { TWISTS } from '../data/boons.js';
import { BOT_MANNERS, BOT_NAMES } from '../data/bots.js';
import { CLASS_IDS } from '../data/classes.js';
import { TEAMS } from '../data/palette.js';
import { MAX_UNITS } from '../data/rules.js';
import { isFfa } from '../lobby.js';
import { LINES, NEUTRAL, packEvent, packSnapshot, readInput, readPress } from '../protocol.js';
import { createSim } from '../sim/index.js';

/** ms without a sign of life until a bot looks after the body */
const ASLEEP = 20000;
const no = (reason) => {
  throw Error(reason);
};
const freshNight = () => ({ score: [0, 0], matches: 0, wins: {}, mvp: null });

/** @param {ReturnType<import('../../../../shared/lobby.js').createLobby>} lobby */
export function createHost(lobby) {
  let ctx = null;
  const emit = (name, fields) => ctx?.broadcast('e', packEvent(name, fields));
  const sim = createSim({ emit });

  const fresh = () => ({ night: freshNight(), hats: {}, S: null, alive: {}, minds: [], turn: 0, said: {}, streak: 0, filling: false });
  /** Our own names for bots, everywhere a bot can be born. */
  const withNames = (real) => Object.create(real, { addBot: { value: (name) => real.addBot(name ?? botName(real)) } });
  function botName(c) {
    const taken = new Set(c.seats.map((s) => s.name)), free = BOT_NAMES.filter((n) => !taken.has(n));
    return free[hash(Math.round(c.time), c.seats.length) % Math.max(1, free.length)] ?? undefined;
  }
  const slotOf = (s, seat) => s.S?.slots.find((u) => u.seat === seat.id) ?? null;
  const playing = (s) => s.lobby.phase === 'play' && !!s.S;

  /** A class the team does not have yet, so bots never come as five mages. */
  function classFor(s, seat, team) {
    const rows = Object.entries(s.lobby.seats).filter(([id]) => id !== seat.id).map(([, r]) => r), used = (id, side) => rows.filter((r) => r.pick === id && (side == null || r.team === side)).length;
    const rng = createRng(hash(seat.id, Math.round(ctx.time)));
    return [...CLASS_IDS].map((id) => [id, used(id, team) * 4 + used(id, null) + rng() * 0.9]).sort((a, b) => a[1] - b[1])[0][0];
  }

  // ---------------------------------------------------------------- the match

  function begin(s) {
    const L = s.lobby, o = L.opts, ffa = isFfa(o), c = withNames(ctx);
    let seats = ctx.seats;
    const teamOf = (seat) => (L.seats[seat.id]?.team === 1 ? 1 : 0);
    // Nobody fights alone, not even with bots switched off.
    if (ffa ? seats.length < 2 : ![0, 1].every((t) => seats.some((x) => teamOf(x) === t))) {
      const bot = c.addBot(), empty = [0, 1].find((t) => !seats.some((x) => teamOf(x) === t)) ?? 1;
      if (L.seats[bot.id]) Object.assign(L.seats[bot.id], { team: ffa ? null : empty, filled: true });
      seats = ctx.seats;
    }
    // Bots choose last, so they complete the team.
    for (const seat of seats) if (seat.isBot && L.seats[seat.id]?.filled) L.seats[seat.id].pick = classFor(s, seat, ffa ? null : teamOf(seat));
    const seed = hash(Math.round(ctx.time), seats.length, s.night.matches), rng = createRng(seed);
    const twist = o.twist === 'random' ? rng.pick(TWISTS.slice(1)).id : (o.twist ?? 'none');
    const crew = seats.slice(0, MAX_UNITS).map((seat) => ({ seat: seat.id, isBot: seat.isBot, cls: L.seats[seat.id]?.pick ?? 'warrior', team: teamOf(seat), hat: s.hats[seat.id] ?? 'none' }));
    s.S = {};
    s.minds = [];
    for (const seat of seats) s.alive[seat.id] = ctx.time;
    sim.start(s.S, {
      n: s.night.matches + 1, mode: o.mode === 'arena' || o.mode === 'rush' ? o.mode : 'ring', ffa, twist, seed, crew, arena: ARENA_IDS.includes(o.arena) ? o.arena : ARENA_IDS[s.night.matches % ARENA_IDS.length],
    }, ctx.time);
    ctx.save();
  }

  function finish(s) {
    const { S, night } = s, r = sim.results(S), m = S.m, seat = (slot) => S.slots[slot]?.seat, name = (slot) => ctx.seat(seat(slot))?.name ?? 'Somebody';
    const rows = r.rows.map(({ slot, won, ...row }) => ({ id: seat(slot), ...row })).sort((a, b) => b.fame - a.fame || b.damage - a.damage);
    const team = r.winner == null ? null : TEAMS[r.winner % 2];
    const score = m.mode === 'arena' ? m.score : m.points, high = Math.max(...score), low = m.ffa ? [...score].sort((a, b) => b - a)[1] : Math.min(...score);
    night.matches++;
    if (!m.ffa && r.winner != null) night.score[r.winner]++;
    for (const slot of r.winners) night.wins[seat(slot)] = (night.wins[seat(slot)] ?? 0) + 1;
    for (const id of Object.keys(night.wins)) if (!ctx.seat(id)) delete night.wins[id];
    night.mvp = rows[0] ? { id: rows[0].id, fame: rows[0].fame } : null;
    // Silent help for people who keep losing against bots.
    const people = S.slots.filter((u) => !u.isBot);
    s.streak = people.length && !people.some((u) => r.winners.includes(u.i)) ? s.streak + 1 : 0;
    lobby.finish(s.lobby, {
      title: r.winner == null ? 'Nobody wins. Everybody fell' : m.ffa ? name(r.winner) + ' is king' : team.name + ' wins ' + high + '-' + low,
      subtitle: m.ffa ? high + ' points in the ring' : night.matches > 1 ? 'Tonight ' + TEAMS[0].short + ' ' + night.score[0] + ' : ' + night.score[1] + ' ' + TEAMS[1].short : m.mode === 'arena' ? 'First to ' + m.goal + ' rounds' : 'King of the Ring',
      winners: r.winners.map(seat), mvp: rows[0]?.id ?? null, rows,
      awards: r.awards.map((a) => ({ id: a.id, player: seat(a.player), n: a.n, ...(a.with != null ? { with: seat(a.with) } : {}) })),
    }, ctx);
  }

  // ---------------------------------------------------------------- who moves which body

  function bot(s, u) {
    const now = ctx.time, mind = (s.minds[u.i] ??= { at: 0, input: NEUTRAL }), level = s.lobby.opts.bots === 'off' ? 'gladiator' : s.lobby.opts.bots;
    if (now >= mind.at) {
      mind.at = now + 1000 / TEMPO(level) + (u.i % 3) * 7;
      const rng = createRng({ state: s.S.rng ^ (u.i * 7919 + s.S.turn) }), foes = people(s, 1 - u.team);
      const lost = foes.length && !people(s, u.team).length ? (s.S.m.score[u.team] ?? 0) + s.streak : 0;
      const t = think(s.S, u.i, now, rng, { level, slow: lost >= 2 ? Math.min(BOT_MANNERS.lossMax, lost * BOT_MANNERS.lossSlowdown) : 0 });
      s.S.rng = (s.S.rng + 0x9e3779b9 + u.i) >>> 0;
      mind.input = t.input;
      if (t.press) sim.press(s.S, u.i, t.press, now);
      if (t.say) emit('say', { by: u.i, line: t.say });
    }
    return mind.input;
  }
  const people = (s, team) => s.S.slots.filter((u) => !u.isBot && !u.away && u.team === team);
  function drive(s, slot) {
    const u = s.S.slots[slot], seat = ctx.seat(u.seat);
    if (!seat || seat.isBot) return bot(s, u);
    const gone = !seat.connected || (s.S.m.phase === 'fight' && ctx.time - (s.alive[seat.id] ?? 0) > ASLEEP);
    if (gone !== !!u.away) {
      // Asleep or offline: a bot keeps the body warm until the next key.
      u.away = gone;
      s.S.turn++;
      emit('fill', { to: slot, how: gone ? 'bot' : 'person' });
    }
    return gone ? bot(s, u) : ctx.input(seat);
  }
  const awake = (s, seat) => (s.alive[seat.id] = ctx.time);

  // ---------------------------------------------------------------- people come and go in the middle of a match

  function enter(s, seat) {
    const { S } = s, L = s.lobby, row = L.seats[seat.id], hat = s.hats[seat.id] ?? 'none';
    awake(s, seat);
    if (slotOf(s, seat)) return;
    // A bot gives its body away: on the side with fewer people, a living one first.
    const crowd = (team) => (S.m.ffa ? 0 : S.slots.filter((u) => !u.isBot && u.team === team).length);
    const u = S.slots.filter((x) => x.isBot).sort((a, b) => crowd(a.team) - crowd(b.team) || (b.hp > 0) - (a.hp > 0) || b.hp / b.hpMax - a.hp / a.hpMax)[0];
    if (u) {
      const old = u.seat;
      sim.replace(S, u.i, seat.id, false, hat);
      Object.assign(row, { pick: u.cls, team: S.m.ffa ? null : u.team });
      s.minds[u.i] = null;
      emit('fill', { to: u.i, how: 'person' });
      if (ctx.seat(old)?.isBot) ctx.removeBot(old);
      return;
    }
    const team = S.m.ffa ? 0 : [0, 1].sort((a, b) => S.slots.filter((x) => x.team === a).length - S.slots.filter((x) => x.team === b).length)[0];
    if (!S.m.ffa) row.team = team;
    const slot = sim.add(S, { seat: seat.id, isBot: false, cls: row.pick, team, hat });
    if (slot != null) emit('fill', { to: slot, how: 'person' });
  }
  function exit(s, seat, row) {
    const u = slotOf(s, seat);
    delete s.alive[seat.id];
    if (!u) return;
    s.filling = true;
    const next = withNames(ctx).addBot();
    s.filling = false;
    s.lobby.seats[next.id] = { ...(row ?? {}), team: s.S.m.ffa ? null : u.team, pick: u.cls, ready: true, filled: true };
    sim.replace(s.S, u.i, next.id, true);
    u.away = false;
    s.minds[u.i] = null;
    emit('fill', { to: u.i, how: 'bot' });
  }
  /** Between two rounds somebody may help the other side. A bot comes back in exchange. */
  function swap(s, seat) {
    const { S } = s, u = slotOf(s, seat);
    if (!playing(s) || !u || S.m.ffa || !['end', 'draft'].includes(S.m.phase)) no('Only between rounds');
    const mine = S.slots.filter((x) => !x.isBot && x.team === u.team).length, theirs = S.slots.filter((x) => !x.isBot && x.team !== u.team).length;
    if (mine - theirs < 2) no('The sides are even');
    const b = S.slots.find((x) => x.isBot && x.team !== u.team), old = u.team;
    u.team = 1 - old;
    if (b) (b.team = old), s.lobby.seats[b.seat] && (s.lobby.seats[b.seat].team = old);
    s.lobby.seats[seat.id].team = u.team;
    S.turn++;
    return true;
  }

  const rules = {
    neutral: NEUTRAL,
    init(c) {
      ctx = c;
      return { ...fresh(), lobby: lobby.init(c) };
    },
    /** Public and small: a reloaded host starts the running round again from it. */
    checkpoint: (s) => ({ v: 1, lobby: { ...s.lobby, gone: {} }, night: s.night, hats: s.hats, streak: s.streak, game: s.S && s.lobby.phase === 'play' ? sim.save(s.S) : null }),
    /** Everything, for the next host: the fight goes on in the same second. */
    handover: (s) => ({ v: 1, lobby: { ...s.lobby, gone: {} }, night: s.night, hats: s.hats, streak: s.streak, game: s.S && s.lobby.phase === 'play' ? sim.hand(s.S) : null }),
    restore(saved, c, last) {
      ctx = c;
      const s = { ...fresh(), lobby: lobby.restore(saved?.lobby, last.shared?.lobby, c), night: saved?.night ?? last.shared?.night ?? freshNight(), hats: saved?.hats ?? last.shared?.hats ?? {}, streak: saved?.streak ?? 0 };
      if (s.lobby.phase === 'play') {
        try {
          if (saved?.game) s.S = sim.load(saved.game, c.time);
        } catch (error) {
          console.error(error);
        }
        // No usable match: everybody back to the lobby, nothing hangs.
        if (!s.S) s.lobby.phase = 'lobby';
        else for (const u of s.S.slots) if (u.seat) s.alive[u.seat] = c.time;
      }
      return s;
    },
    join(s, seat, c) {
      ctx = c;
      const row = lobby.join(s.lobby, seat, c);
      if (seat.isBot) row.pick = classFor(s, seat, row.team);
      if (playing(s) && !s.filling && !seat.isBot) enter(s, seat);
    },
    leave(s, seat, c) {
      ctx = c;
      const row = s.lobby.seats[seat.id];
      lobby.leave(s.lobby, seat, c);
      if (playing(s)) exit(s, seat, row);
    },
    input(s, seat, raw) {
      const next = readInput(raw);
      if (!next) return undefined;
      // Auto strike on a phone is no sign of life, moving is.
      const old = (s.seen ??= {})[seat.id];
      if (next.x || next.z || next.flex || (old && old.strike !== next.strike)) awake(s, seat);
      s.seen[seat.id] = next;
      return next;
    },
    action(s, seat, name, data, c) {
      ctx = c;
      if (name === 'b') {
        const p = readPress(data), u = p && playing(s) && slotOf(s, seat);
        if (!u) return null;
        awake(s, seat);
        return sim.press(s.S, u.i, p, c.time);
      }
      if (lobby.owns(name)) {
        if (name === 'addBot' || name === 'removeBot') return lobby.action(s.lobby, seat, name, data, withNames(c));
        return lobby.action(s.lobby, seat, name, data, c);
      }
      if (name === 'boon') {
        const u = playing(s) && slotOf(s, seat);
        awake(s, seat);
        if (!u || !sim.pick(s.S, u.i, String(data?.id))) no('That card is not on the table');
        return data.id;
      }
      if (name === 'say') {
        if (!LINES.some((l) => l.id === data?.line)) no('Unknown line');
        if (c.time - (s.said[seat.id] ?? -9999) < 700) return null;
        s.said[seat.id] = c.time;
        const by = playing(s) ? slotOf(s, seat)?.i : c.seats.findIndex((x) => x.id === seat.id);
        if (by != null && by >= 0) emit('say', { by, line: data.line });
        return null;
      }
      if (name === 'swap') return swap(s, seat);
      if (name === 'hat') {
        if (!HAT_IDS.includes(data?.hat)) no('Unknown hat');
        s.hats[seat.id] = data.hat;
        const u = slotOf(s, seat);
        if (u) u.hat = data.hat;
        return null;
      }
      if (name === 'qa' && typeof window !== 'undefined' && window.__QA__) return qa(s, String(data?.fn), data?.args ?? []);
      return no('Not possible now');
    },
    step(s, dt, c) {
      ctx = c;
      const change = lobby.step(s.lobby, withNames(c));
      if (change === 'play') begin(s);
      else if (change === 'lobby' || change === 'countdown') s.S = null;
      if (!playing(s)) return;
      const end = sim.step(s.S, (slot) => drive(s, slot), dt, c.time);
      if (s.S.turn !== s.turn) (s.turn = s.S.turn), c.save();
      if (end === 'over') finish(s);
    },
    snapshot: (s, c) => (s.S && s.lobby.phase === 'play' ? packSnapshot(sim.view(s.S, c.time)) : ''),
    shared: (s) => ({ lobby: lobby.view(s.lobby), night: s.night, hats: s.hats, ...(s.S ? sim.shared(s.S) : {}) }),
  };

  /** Shortcuts for tests with a real room. Only with window.__QA__. */
  function qa(s, fn, args) {
    const { S } = s, u = S?.slots[args[0]];
    if (fn === 'state') return S ? { phase: S.m.phase, round: S.m.round, score: S.m.score, points: S.m.points, slots: S.slots.map((x) => ({ slot: x.i, seat: x.seat, bot: x.isBot, cls: x.cls, team: x.team, form: x.form, hp: Math.round(x.hp), hype: Math.round(x.hype), x: +x.body.x.toFixed(2), z: +x.body.z.toFixed(2), mark: x.mark?.id ?? null, cast: x.cast?.what ?? null, boons: x.boons })) } : { phase: s.lobby.phase };
    if (!S) return null;
    if (fn === 'skip') {
      if (S.m.phase === 'fight') for (const x of S.slots) if (x.team === 1 && !S.m.ffa) x.hp > 0 && sim.rules.hurt(S, 0, x.i, 99999, 'combo', 'heavy');
      if (S.m.endsAt) S.m.endsAt = Math.round(S.now);
      if (S.draft) S.draft.endsAt = Math.round(S.now);
      return true;
    }
    if (!u) return null;
    if (fn === 'hp') u.hp = Math.max(1, u.hpMax * args[1]);
    if (fn === 'hype') u.hype = args[1];
    if (fn === 'place') (Object.assign(u.body, { x: args[1], z: args[2], vx: 0, vz: 0, drive: null }), (u.jumped = S.now));
    if (fn === 'kill') sim.rules.hurt(S, null, u.i, 99999, 'combo', 'heavy');
    if (fn === 'cast') return sim.press(S, u.i, { button: args[1], seen: S.now, target: args[2] ?? null, yaw: u.body.yaw, x: 0, z: 0 }, S.now);
    return true;
  }
  return { rules, sim, qa };
}
