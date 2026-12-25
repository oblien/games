// CORE. Joins the simulation to shared/net.js: lobby, seats, late joiners, sleepwalkers, rematch, host change.
import { createLobby } from '../../../../shared/lobby.js';
import { hash } from '../../../../shared/rng.js';
import { BODY, HOUSES } from '../data/rules.js';
import { OPTIONS, houseCount, houseSize } from '../data/modes.js';
import { HATS, VILLAGERS, VILLAGER_IDS } from '../data/villagers.js';
import { NEUTRAL, packSnapshot, PRESSES, readInput, SAY } from '../protocol.js';
import { newBody, newFlock, newMatch, reviveMatch, saveMatch, share } from '../sim/state.js';
import { advance, bind, startMatch, step } from '../sim/sim.js';
import { modeAction, resultsOf } from '../sim/modes/index.js';
import { release, spill } from '../sim/acts.js';

export const lobby = createLobby({
  options: OPTIONS,
  // opts.n is kept up to date by step(): it depends on how many people are here.
  teams: (opts) => (opts.mode === 'village' ? null : HOUSES.slice(0, opts.n ?? 3).map((h) => ({ name: h.name, color: h.color }))),
  picks: VILLAGERS.map((v) => ({ id: v.id, name: v.name, blurb: v.talent })),
  minPlayers: 1, maxPlayers: 6, bots: { allowed: false }, countdownMs: 3500, resultsMs: 30000, afterResults: 'lobby',
});

/** @returns options for createNet without the callbacks of the view */
export function createRules() {
  /** Handle of the running match, rebuilt after init and restore */
  let g = null;
  const people = (ctx) => ctx.seats.filter((s) => !s.isBot && s.connected).length;
  const attach = (s, ctx) => (g = bind(s.m, { emit: (name, data) => ctx.broadcast(name, data), time: ctx.time }));
  const mine = (seat) => g.m.bodies.find((b) => b.seat === seat.id);

  /** The lobby is a place too: everybody walks on the threshing floor between the sheep. */
  function yard(s, ctx) {
    s.m = newMatch({ map: s.lobby.opts.map, seed: hash('yard', Math.round(ctx.time)), kind: 'yard', year: s.year, houses: s.lobby.opts.n ?? 3 });
    s.m.animals = newFlock(3).slice(0, 9).concat(newFlock(3).slice(-2));
    attach(s, ctx);
    for (const a of s.m.animals) {
      const w = g.rng() * 6.28, d = g.rng.range(6.5, 11);
      release(g, a, Math.sin(w) * d, -1 + Math.cos(w) * d * 0.45, 'graze', g.rng.range(200, 3000));
    }
    for (const seat of ctx.seats) enter(s, seat, ctx);
  }
  /** A villager for this seat: the one kept for it, a cousin to take over, or a new one */
  function enter(s, seat, ctx) {
    const row = s.lobby.seats[seat.id] ?? {}, v = Math.max(0, VILLAGER_IDS.indexOf(row.pick)), m = g.m;
    if (mine(seat)) return;
    if (m.kind !== 'yard') {
      const humans = (h) => m.bodies.filter((b) => b.seat && b.house === h).length;
      const cousin = m.bodies.filter((b) => !b.seat && !b.temp).sort((a, b) => humans(a.house) - humans(b.house))[0];
      if (cousin) return void Object.assign(cousin, { seat: seat.id, name: seat.name, level: null, mind: null, job: 0, seen: ctx.time, nap: false });
      const sizes = Array.from({ length: m.houses }, (_, h) => m.bodies.filter((b) => b.house === h).length), house = sizes.indexOf(Math.min(...sizes));
      const home = Math.max(0, m.homes.findIndex((h) => h.house === house)), p = g.ground.doorstep(home, sizes[house]);
      m.bodies.push(newBody({ id: freeId(m), seat: seat.id, name: seat.name, house, home, v, ...p, seen: ctx.time }));
      return;
    }
    const p = g.ground.ring(seat.index, 6);
    m.bodies.push(newBody({ id: freeId(m), seat: seat.id, name: seat.name, house: row.team ?? 0, v, ...p, seen: ctx.time }));
  }
  const freeId = (m) => Array.from({ length: 12 }, (_, i) => i).find((i) => !m.bodies.some((b) => b.id === i)) ?? 11;

  function begin(s, ctx) {
    const { opts, seats } = s.lobby, here = ctx.seats.filter((x) => !x.isBot), houses = houseCount(opts, here.length), size = houseSize(opts, here.length, houses);
    const seed = hash('katun', s.lobby.round, Math.round(ctx.time));
    s.m = newMatch({ mode: opts.mode, map: opts.map, seed, rng: seed, year: s.year, gen: s.gen, houses });
    s.m.houseList.forEach((h, i) => (h.wins = s.wins[i] ?? 0));
    attach(s, ctx);
    startMatch(g, {
      people: here.map((seat) => ({ seat: seat.id, name: seat.name, house: houses === 1 ? 0 : (seats[seat.id]?.team ?? 0) % houses, v: Math.max(0, VILLAGER_IDS.indexOf(seats[seat.id]?.pick)), hat: s.hats[seat.id] ?? 0 })),
      size, level: opts.cousins, opts,
    });
  }

  const rules = {
    neutral: NEUTRAL,
    init(ctx) {
      const s = { lobby: lobby.init(ctx), m: null, year: 1876, gen: 1, wins: [0, 0, 0], hats: {} };
      yard(s, ctx);
      return s;
    },
    checkpoint: (s) => ({ lobby: s.lobby, year: s.year, gen: s.gen, wins: s.wins, hats: s.hats, match: saveMatch(s.m) }),
    restore(saved, ctx, last) {
      const s = { ...this.init(ctx), ...(saved ? { year: saved.year, gen: saved.gen, wins: saved.wins, hats: saved.hats ?? {} } : {}) };
      s.lobby = lobby.restore(saved?.lobby, last?.shared?.lobby, ctx);
      const { lobby: _, ...seen } = last?.shared ?? {}, m = reviveMatch(saved?.match, seen, last?.snapshot);
      if (m) s.m = m;
      attach(s, ctx);
      return s;
    },
    join(s, seat, ctx) {
      lobby.join(s.lobby, seat, ctx);
      enter(s, seat, ctx);
    },
    leave(s, seat, ctx) {
      lobby.leave(s.lobby, seat, ctx);
      delete s.hats[seat.id];
      const b = mine(seat);
      if (!b) return;
      if (g.m.kind === 'yard') {
        spill(g, b);
        g.m.bodies.splice(g.m.bodies.indexOf(b), 1);
      } else Object.assign(b, { seat: null, level: s.lobby.opts.cousins, nap: false, mind: null });
    },
    presence(s, seat, connected, ctx) {
      const b = mine(seat);
      if (b && connected) b.seen = ctx.time;
      else if (b) b.seen = Math.min(b.seen, ctx.time - BODY.idleMs + BODY.ghostMs);
    },
    input: (s, seat, raw) => readInput(raw),
    action(s, seat, name, data, ctx) {
      if (lobby.owns(name)) {
        const out = lobby.action(s.lobby, seat, name, data, ctx);
        if (name === 'option' && s.lobby.phase === 'lobby' && s.lobby.opts.map !== s.m.map) yard(s, ctx);
        if (name === 'pick' && mine(seat) && g.m.kind === 'yard') mine(seat).v = Math.max(0, VILLAGER_IDS.indexOf(data.pick));
        if (name === 'team' && mine(seat) && g.m.kind === 'yard') mine(seat).house = data.team;
        return out;
      }
      const b = mine(seat);
      if (!b) throw Error('Not here yet');
      b.seen = ctx.time;
      if (PRESSES.includes(name)) return void g.press(b, name, data);
      if (name === 'say') return void (SAY[data?.id] && ctx.broadcast('say', { b: b.id, id: data.id }));
      if (name === 'wear') return void (HATS[data?.hat] && ((b.hat = data.hat), (s.hats[seat.id] = data.hat)));
      if (name === 'wake') return;
      return modeAction(g, b, name, data);
    },
    step(s, dt, ctx) {
      const L = s.lobby;
      if (L.phase === 'lobby') {
        const n = houseCount(L.opts, people(ctx));
        if (L.opts.n !== n) {
          L.opts.n = n;
          for (const row of Object.values(L.seats)) if ((row.team ?? 0) >= n) row.team = null;
          for (const row of Object.values(L.seats)) row.team ??= Array.from({ length: n }, (_, t) => [Object.values(L.seats).filter((r) => r.team === t).length, t]).sort((a, b) => a[0] - b[0])[0][1];
        }
      }
      const change = lobby.step(L, ctx);
      if (change === 'play') begin(s, ctx);
      if (change === 'lobby') yard(s, ctx);
      for (const b of g.m.bodies) {
        if (!b.seat) continue;
        const i = ctx.input(b.seat) ?? NEUTRAL;
        if (i.x || i.z || i.hold) b.seen = ctx.time;
        b.nap = g.m.kind !== 'yard' && ctx.time - b.seen > BODY.idleMs;
        if (!b.nap) b.input = i;
      }
      step(g, dt, ctx.time);
      if (g.over && L.phase === 'play') {
        const results = resultsOf(g);
        s.year++;
        if (results.winner >= 0) g.m.houseList[results.winner].wins = s.wins[results.winner] = (s.wins[results.winner] ?? 0) + 1;
        lobby.finish(L, results, ctx);
      }
    },
    snapshot: (s) => packSnapshot(s.m),
    shared: (s) => ({ lobby: lobby.view(s.lobby), ...share(s.m) }),
    /** Tests and window.__qa: the handle of the running match (host only) */
    get game() {
      return g;
    },
    skip: () => advance(g),
  };
  return rules;
}
