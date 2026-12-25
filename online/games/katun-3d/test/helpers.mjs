// Shared by all tests.
import { ITEM_KINDS, LOAD_KINDS, MAX_BODIES, MAX_ITEMS } from '../src/data/rules.js';
import { ANIMAL_MODES, BODY_MODES } from '../src/protocol.js';
import { lamb, newAnimal, newBeast, newBody, newFlock, newItem, newMatch, newMown, reviveMatch, saveMatch } from '../src/sim/state.js';
import { advance, bind, step } from '../src/sim/sim.js';
import { seasonMs } from '../src/data/seasons.js';

/** The fullest moment a match can have. */
export function crowdedMatch() {
  const m = newMatch({ kind: 'season', season: 2, t0: 1000, t1: 76000, mods: ['bura'] });
  for (let i = 0; i < MAX_BODIES; i++) m.bodies.push(newBody({ id: i, seat: i < 6 ? 'seat-' + 'x'.repeat(20) + i : null, name: 'Aleksandra ' + i, house: i % 3, home: i % 3, v: i % 6, x: i * 5 - 28, z: i * 4 - 20, yaw: i, mode: BODY_MODES[i], load: LOAD_KINDS[i % LOAD_KINDS.length], n: 3, stats: { shoves: 12, hay: 20, stars: 88, falls: 4 } }));
  m.animals = [...newFlock(3), ...[0, 1, 2, 3, 4, 5].map(lamb)].map((a, i) => ({ ...a, x: i * 2 - 26, z: i - 12, yaw: i, collar: i % 4, mode: ANIMAL_MODES[i % 16], by: i % 5 ? null : i % 12 }));
  for (let i = 0; i < 8; i++) m.beasts.push(newBeast({ id: i, x: i * 3, z: i }));
  for (let i = 0; i < MAX_ITEMS; i++) m.items.push(newItem({ id: i + 1, kind: ITEM_KINDS[i % 9], x: i - 24, z: 20 - i, yaw: i }));
  m.mown = newMown().map((_, i) => (i * 7919) % 3 === 0);
  for (const h of m.homes) Object.assign(h, { built: ['dairy', 'shed', 'wall'], site: { id: 'barn', wood: 3, stone: 2, blows: 4 }, holes: [{ x: 1.25, z: 2.5, until: 99999 }], stack: 14, larder: 5 });
  m.nodes = { cut: [1, 2, 3, 4, 5, 6, 7], broken: [1, 2, 3, 4] };
  m.caravan = { from: 1, to: 2, wishes: [{ kind: 'hay', n: 2, left: 1, by: -1 }, { kind: 'ewe', n: 1, left: 1, by: -1 }] };
  m.plan = Array.from({ length: 14 }, () => ({ kind: 'season', season: 1, ms: 60000 }));
  return m;
}

/** Everything a browser client does, without drawing: network, prediction, view. For tests with fakeRoom.
 * const a = await player(room, room.games[0]); a.stick(1, 0); await a.run(1000); a.view.me.x */
export async function player(room, game) {
  const { createNet } = await import('../../../shared/net.js');
  const { createRules } = await import('../src/net/rules.js');
  const { createClient } = await import('../src/net/client.js');
  const rules = createRules(), events = [];
  let net = null;
  const client = createClient(() => net), move = { x: 0, z: 0, hold: 0 };
  net = createNet(game, { ...rules, onSnapshot: client.onSnapshot, onShared: client.onShared, onEvent: (name, data) => events.push([name, data]) });
  room.attach(game, net.handlers);
  return {
    net, client, rules, events, view: client.view,
    stick(x, z, hold = 0) {
      Object.assign(move, { x, z, hold });
    },
    /** One rendered frame */
    frame(dt = 1 / 60) {
      if (!net.me) return;
      client.control(move.x, move.z, move.hold);
      client.frame(dt);
    },
    /** The own villager on the host. Pass the host player. */
    onHost: (host) => host.rules.game.m.bodies.find((b) => b.seat === net.me?.id),
  };
}
/** Run frames for all players while the room's clock runs */
export async function run(room, players, ms) {
  for (let t = 0; t < ms; t += 16) {
    await room.advance(16);
    for (const p of players) p.frame(0.016);
  }
}
/** Press start and wait for the first season */
export async function intoSeason(room, players) {
  const go = players[0].net.act('start');
  await run(room, players, 9500);
  await go;
}

// ---- a stage for the rules ----------------------------------------------------------------------------------------
const MS = 1000 / 30;
/**
 * A season without cousins, without flock and without surprises: only what the test puts there.
 * const s = arena({ season: 1, t: 5000 }); const b = s.man({ x: 0, z: 0 }); s.tap(b, 'use'); s.run(500); s.events
 * flock: keep the normal animals. cues: let the timetable happen (caravan, bear, wolves ...).
 */
export function arena({ season = 0, t = 3000, map = 'kuci', houses = 3, mods = [], flock = false, cues = false, mode = 'rivals', seed = 7, counted = null } = {}) {
  const events = [], m = newMatch({ map, mode, houses, seed, rng: seed, mods, season, counted });
  m.homes.forEach((h, p) => (h.house = houses === 1 ? 0 : p < houses ? p : -1));
  const g = bind(m, { time: 100000, emit: (name, data) => events.push([name, data]) });
  let clock = 100000, seats = 0;
  if (flock) m.animals = newFlock(houses);
  m.plan = [{ kind: 'season', season, ms: seasonMs(season, mods) }, { kind: 'count', season, ms: 5000 }, { kind: 'season', season: (season + 1) % 4, ms: 60000 }];
  advance(g);
  m.t0 -= t;
  m.t1 -= t;
  g.cues = cues ? g.cues.filter((c) => c.at >= t) : [];
  events.length = 0;
  const s = {
    g, m, events,
    /** A person. Seats keep the cousin brain away. */
    man(o = {}) {
      const b = newBody({ id: m.bodies.length, seat: 'p' + seats++, name: 'P' + seats, house: 0, home: Math.max(0, m.homes.findIndex((h) => h.house === (o.house ?? 0))), v: 4, seen: clock, bigAt: 0, ...o });
      m.bodies.push(b);
      return b;
    },
    sheep(o = {}) {
      const a = newAnimal({ id: m.animals.length, kind: 'ewe', until: clock + 60000, ...o });
      m.animals.push(a);
      return a;
    },
    /** Run so many ms. each is called before every step. */
    run(ms, each) {
      for (let left = ms; left > 1; left -= MS) {
        each?.(clock);
        step(g, 1 / 30, (clock += MS));
      }
      return s;
    },
    /** Until something is true. Throws when it does not happen. */
    until(done, limit = 20000, each) {
      const from = clock;
      while (!done()) {
        if (clock - from > limit) throw Error('Did not happen within ' + limit + ' ms: ' + done);
        each?.(clock);
        step(g, 1 / 30, (clock += MS));
      }
      return clock - from;
    },
    /** Tap a button and let one step pass */
    tap(b, verb, data) {
      g.press(b, verb, data);
      return s.run(MS);
    },
    stick(b, x = 0, z = 0, hold = 0) {
      b.input = { x, z, hold };
      return s;
    },
    /** Events of one name since the start, or since clear() */
    of: (name) => events.filter((e) => e[0] === name).map((e) => e[1]),
    clear() {
      events.length = 0;
      return s;
    },
    get now() {
      return clock;
    },
    /** The whole match goes through a checkpoint, as if a new host took over. Handles and rows are new. */
    revive() {
      const saved = JSON.parse(JSON.stringify(saveMatch(m))), back = reviveMatch(saved, null, null), other = bind(back, { time: clock, emit: (name, data) => events.push([name, data]) });
      return { g: other, m: back, saved, run: (ms) => { for (let left = ms; left > 1; left -= MS) step(other, 1 / 30, (clock += MS)); } };
    },
  };
  return s;
}
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/** What a person does with the stick to bring sheep home: get behind the one that is furthest from the gate, walk at her. Call it before every step. */
export function shepherd(s, b, herd, p, run = 1) {
  const { gate } = s.g.ground.map.homes[p], out = herd.filter((a) => a.fold !== p && !['carried', 'lost'].includes(a.mode));
  if (!out.length) return s.stick(b, 0, 0);
  const q = out.reduce((w, a) => (dist(a, gate) > dist(w, gate) ? a : w)), d = dist(q, gate) || 1, ux = (gate.x - q.x) / d, uz = (gate.z - q.z) / d;
  const along = (b.x - q.x) * ux + (b.z - q.z) * uz, side = (b.x - q.x) * -uz + (b.z - q.z) * ux;
  let x = q.x + ux * 0.5, z = q.z + uz * 0.5;
  if (along > -0.8) {
    const w = Math.abs(side) < 2.3 ? Math.sign(side || 1) * 2.8 : side, back = along > 0.5 && Math.abs(side) < 2.3 ? -along : 2;
    x = q.x - ux * back - uz * w;
    z = q.z - uz * back + ux * w;
  }
  const e = Math.hypot(x - b.x, z - b.z) || 1;
  return s.stick(b, ((x - b.x) / e) * run, ((z - b.z) / e) * run);
}
