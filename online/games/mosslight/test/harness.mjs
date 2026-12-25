// Whole rooms in Node: real net.js, real simulation, real client sessions, no browser. Virtual time.
//   const party = openParty({ people: 3 }); await party.run(20); party.host.act('ring', { event: 'hotduck' }); ...
import { fakeRoom } from '../../../testkit/fake-room.mjs';
import { createSession } from '../src/play/session.js';
import { DEFS } from '../src/events/index.js';
import { createSim } from '../src/sim/index.js';
import { stepBody, modsOf } from '../src/core/body.js';
import { NOBODY } from '../src/core/protocol.js';

/** net.js prints an exception of an action and answers the player. In a test it must fail the test. */
const thrown = [];
const print = console.error;
console.error = (...a) => {
  thrown.push(...a.filter((e) => e instanceof Error));
  print(...a);
};

export function openParty({ people = 2, latency = 40, jitter = 15, loss = 0, solo = false, data = null, defs = DEFS, fps = 30, seed = 1, capacity = 8 } = {}) {
  const room = fakeRoom({ seats: people, latency, jitter, loss, solo, data, seed, capacity });
  const party = { room, players: [], fx: [], clock: 0, frames: 0 };
  function sit(game, k) {
    const p = { game, k, fx: [], want: { x: 0, z: 0 }, drive: null, frame: null };
    p.session = createSession(game, { defs, on: { fx: (name, args) => p.fx.push([Math.round(party.clock), name, ...args]) } });
    p.act = (name, data) => p.session.act(name, data).catch((e) => (p.refused = e.message));
    room.attach(game, p.session.handlers);
    party.players[k] = p;
    return p;
  }
  room.games.forEach(sit);
  party.host = party.players[0];
  party.sit = (game) => sit(game, party.players.length);
  /** Run virtual seconds. Every player's `drive(p, dt)` may return an Intent. */
  party.run = async (seconds, each) => {
    for (let n = Math.round(seconds * fps); n > 0; n--) {
      for (const p of party.players) {
        if (!p || p.gone) continue;
        const want = p.drive?.(p, 1 / fps) ?? { ...p.want };
        p.frame = p.session.update(1 / fps, want);
      }
      party.clock += 1000 / fps;
      party.frames++;
      await room.advance(1000 / fps);
      if (each?.(party)) return true;
    }
    return false;
  };
  party.until = (test, seconds = 60) => party.run(seconds, test);
  /** Call it at the end of every test. */
  party.clean = () => {
    const bad = [...thrown.splice(0), ...room.errors.map((e) => e.error)];
    if (bad.length) throw bad[0];
    const { warnings } = party.host.session.net.stats;
    if (warnings.length) throw Error(warnings.join('; '));
    if (room.counters.tooLarge) throw Error('a frame was too large');
  };
  party.sim = () => party.host.session.sim.debug;
  party.close = () => party.players.forEach((p) => p?.session.dispose());
  return party;
}

/** A person made of the same helpers as a Local: for tests that need somebody who plays. */
export function pilot(p) {
  const { frame, session } = p;
  if (!frame?.me) return { x: 0, z: 0 };
  const me = frame.me, t = frame.clock + p.k * 1.7;
  const foe = frame.actors.filter((a) => !a.me && a.seen && !a.st.out).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0];
  const site = frame.event && frame.def ? centre(frame) : { x: -2, z: 15 };
  const a = Math.sin(t * 0.7) * 3 + p.k, to = { x: site.x + Math.sin(a) * 5, z: site.z - Math.cos(a) * 5 };
  const dx = to.x - me.x, dz = to.z - me.z, l = Math.hypot(dx, dz) || 1, want = { x: l > 0.5 ? dx / l : 0, z: l > 0.5 ? dz / l : 0 };
  if (foe) {
    const fx = foe.x - me.x, fz = foe.z - me.z;
    Object.assign(want, { aim: Math.atan2(fx, -fz), pitch: Math.atan2(foe.y - me.y - 0.2, Math.hypot(fx, fz) || 1), fire: Math.hypot(fx, fz) < 20 && !(session.frame.st.lock & 1), armed: true });
    want.grab = frame.clock % 0.5 < 1 / 60 && foe.st.form === 'duck' && Math.hypot(fx, fz) < 2;
  }
  return want;
}
const centre = (frame) => {
  const s = frame.event.starts;
  return s?.length ? { x: s.reduce((n, p) => n + p.x, 0) / s.length, z: s.reduce((n, p) => n + p.z, 0) / s.length } : { x: -2, z: 15 };
};

/**
 * Only the host's simulation, no network and no clients: the fastest way to balance an event or to play many days.
 *   const b = bare({ locals: 7 }); b.act('ring', { event: 'hotduck' }); b.run(200, () => b.fest.phase === 'free'); b.last
 * People (hex ids) stand still unless you set b.think = (seat, g) => Intent for them: they then move like Locals, with the same rules.
 */
export function bare({ people = 1, locals = 6, defs = DEFS, seed = 1 } = {}) {
  const sim = createSim({ defs }), seats = [], fx = [];
  let bots = 0, state = null;
  const b = {
    sim, fx, seats, think: null, broken: null,
    get state() { return state; },
    get fest() { return state.fest; },
    get last() { return state.fest.last; },
    get master() { return sim.debug.master; },
    seat: (i) => sim.debug.master.at(i),
    act: (name, data = {}, k = 0) => sim.action(state, seats[k], name, data, ctx),
    /** Virtual seconds. Stops when each() returns true. */
    run(seconds, each) {
      for (let n = Math.round(seconds * 30); n > 0; n--) {
        ctx.time += 1000 / 30;
        if (b.think)
          for (const q of Object.values(state.seats)) {
            if (q.local >= 0 || q.st.holder !== NOBODY || state.fest.fly) continue;
            const want = b.think(q, b.master.g) ?? { x: 0, z: 0 };
            stepBody(q.body, want, modsOf(q.st, state.fest.twist, state.ev?.doc.rules), 1 / 30, b.master.land());
            Object.assign(q.body, { fire: !!want.fire, armed: !!want.armed, ...(want.aim === undefined ? {} : { aim: want.aim, pitch: want.pitch ?? 0 }) });
          }
        sim.step(state, 1 / 30, ctx);
        if (each?.()) return true;
      }
      return false;
    },
  };
  const ctx = {
    time: seed * 1013, solo: people < 2, seats, // events draw their seed from the clock: another seed, another round
    addBot(name) {
      const seat = { id: 'bot-' + ++bots, name, isBot: true, isHost: false, connected: true };
      seats.push(seat);
      sim.join(state, seat, ctx);
      return seat;
    },
    removeBot(id) {
      const k = seats.findIndex((s) => s.id === id);
      if (k >= 0) sim.leave(state, seats.splice(k, 1)[0], ctx);
    },
    broadcast: (name, data) => fx.push([name, data]),
    notify() {}, save() {},
  };
  state = sim.init(ctx);
  for (let i = 0; i < people; i++) {
    const seat = { id: (i + 1).toString(16).padStart(20, '0'), name: 'Guest ' + (i + 1), isBot: false, isHost: i === 0, connected: true, owner: 'owner-' + i };
    seats.push(seat);
    sim.join(state, seat, ctx);
  }
  state.fest.opts.locals = locals;
  return b;
}
