// The practice ground of the events: a whole event without a network, about thirty times faster than life. Node only.
//   const a = arena({ event: 'splashwar', bodies: 6 }); a.play(); a.rows
// It is `bare()` of the harness plus what a real client does with its own body: cars and dragons, shoves, warps, grab and prank presses.
// `policy(q, g, def)` returns the Intent of a person. Left out: the person plays with the brain of a Local, so eight equal players meet.
import { createSim } from '../../src/sim/index.js';
import { DEFS } from '../../src/events/index.js';
import { decode, Snapshot, NOBODY } from '../../src/core/protocol.js';
import { stepBody, stepCar, stepDragon, modsOf, shove } from '../../src/core/body.js';
import { onDragon } from '../../src/rules/dragon-lands.js';
import { dash } from '../../src/rules/sky.js';

export const brain = (q, g, def) => (g.time >= 0 && def.think ? def.think(g, q) : { x: 0, z: 0 });
export const statue = () => ({ x: 0, z: 0 });
/** Runs in circles, looks around, never shoots. */
export const circler = (q, g) => ({ x: Math.sin(g.now / 900), z: -Math.cos(g.now / 900), gas: 1, wheel: 1, up: Math.sin(g.now / 1500) > 0.6 ? 1 : 0 });
/** Runs in circles with the button held down. */
export const sprinkler = (q, g) => ({ ...circler(q, g), fire: true, armed: true, aim: g.now / 700, pitch: 0 });

/** @param {{event:string, bodies?:number, people?:number, seed?:number, policy?:any, defs?:any, mood?:string, twist?:string|null, mode?:string, teams?:any}} o */
export function arena({ event, bodies = 6, people = 1, seed = 1, policy = brain, defs = DEFS, mood = 'cheerful', twist = null, mode = 'island' }) {
  const sim = createSim({ defs }), seats = [], fx = [], warnings = [];
  const def = defs[event], policies = Array.isArray(policy) ? policy : Array(8).fill(policy);
  let bots = 0, state = null;
  const a = { sim, fx, seats, warnings, def, first: {}, scores: {}, biggest: 0, biggestDoc: 0, result: null, seconds: 0, samples: [], view: null };
  const ctx = {
    time: seed * 7919 + 1000, solo: people < 2, seats,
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
    broadcast(name, data) {
      fx.push([ctx.time, name, data]);
      if (name === 'fx' && data[0] === 'score' && a.first[data[1]] === undefined && state.ev) a.first[data[1]] = (ctx.time - state.ev.doc.t0) / 1000;
    },
    notify() {}, save() {},
  };
  state = sim.init(ctx);
  Object.assign(a, { state, ctx, master: sim.debug.master, g: sim.debug.master.g });
  Object.defineProperty(a, 'ev', { get: () => state.ev });
  for (let i = 0; i < people; i++) {
    const seat = { id: (i + 1).toString(16).padStart(20, '0'), name: 'Guest ' + (i + 1), isBot: false, isHost: i === 0, connected: true, owner: 'owner-' + i };
    seats.push(seat);
    sim.join(state, seat, ctx);
  }
  state.fest.opts.locals = bodies;
  state.fest.opts.mood = mood;
  state.mood = mood;
  if (mode !== 'island') state.fest.opts.mode = mode;

  const persons = () => Object.values(state.seats).filter((q) => q.local < 0);
  /** What the page of a person does in one frame. */
  function drive(q, dt) {
    const { g } = a.master, p = q.body, { st } = q;
    q.m ??= { grab: 0, prank: 0 };
    if (q.seen.grab < 0) q.seen = { grab: 0, prank: 0 };
    if (st.warp) st.warp = null;
    if (st.push && st.push.n !== q.pushSeen) shove(p, st.push);
    q.pushSeen = st.push?.n ?? q.pushSeen;
    if (state.fest.fly || st.holder !== NOBODY || !state.ev) return;
    const mind = g.mind(q.i);
    mind.begin(dt);
    const want = policies[q.i]?.(q, g, def) ?? { x: 0, z: 0 }, x = p.x, z = p.z;
    const mods = modsOf(st, state.fest.twist, state.ev?.doc.rules), field = a.master.land();
    if (want.dash) dash(p);
    if (p.vehicle >= 0) stepCar(p, want, mods, dt, field, Object.values(state.seats).filter((o) => o !== q && o.body.vehicle >= 0).map((o) => o.body));
    else if (onDragon(p)) stepDragon(p, want, mods, dt, field);
    else stepBody(p, want, mods, dt, field);
    p.vx = (p.x - x) / dt;
    p.vz = (p.z - z) / dt;
    if (want.aim !== undefined) p.aim = want.aim;
    if (want.yaw !== undefined && p.vehicle < 0 && !onDragon(p)) p.yaw = want.yaw;
    p.pitch = want.pitch ?? 0;
    p.fire = !!want.fire;
    p.armed = p.fire || !!want.armed;
    if (want.grab) q.m.grab = (q.m.grab + 1) & 7;
    if (want.prank) q.m.prank = (q.m.prank + 1) & 7;
    (q.trail ??= []).push({ t: ctx.time, x: p.x, y: p.y, z: p.z, vy: p.vy, grounded: p.grounded });
    if (q.trail.length > 34) q.trail.shift();
  }
  a.tick = (dt = 1 / 30) => {
    ctx.time += dt * 1000;
    if (state.fest.twist !== twist) state.fest.twist = twist;
    for (const q of persons()) drive(q, dt);
    sim.step(state, dt, ctx);
    if (state.ev) {
      a.seconds += dt;
      if (Math.round(ctx.time / 33.3) % 9 === 0) {
        const text = sim.snapshot();
        a.biggest = Math.max(a.biggest, text.length);
        if (!decode(Snapshot, text)) throw Error('snapshot does not decode');
        a.biggestDoc = Math.max(a.biggestDoc, JSON.stringify(state.ev.doc).length);
        a.biggestE = Math.max(a.biggestE ?? 0, JSON.stringify(def.keep ? def.keep(a.g) : state.ev.e).length);
      }
      for (const q of Object.values(state.seats)) a.scores[q.i] = q.st.score;
    }
  };
  /** Virtual seconds. Stops when each() returns true. */
  a.run = (seconds, each) => {
    const warn = console.warn;
    console.warn = (...w) => warnings.push(w.join(' '));
    try {
      for (let n = Math.round(seconds * 30); n > 0; n--) {
        a.tick();
        if (each?.(a)) return true;
      }
      return false;
    } finally {
      console.warn = warn;
    }
  };
  /** From the bell to GO. */
  a.start = () => {
    a.tick(); // the simulation has no clock before its first step
    sim.action(state, seats[0], 'ring', { event }, ctx);
    if (!a.run(20, () => state.fest.phase === 'play')) throw Error('the event does not start');
    return a;
  };
  /** The whole event. */
  a.play = (each) => {
    if (!state.ev) a.start();
    const { close } = a.master;
    if (!a.run(200, () => (each?.(a), state.fest.phase !== 'play'))) throw Error('the event does not end');
    a.last = state.fest.last;
    a.rows = a.last.rows;
    return a;
  };
  a.count = (name, test = () => true) => fx.filter(([, n, d]) => n === 'fx' && d[0] === name && test(d.slice(1))).length;
  /** hud() as a client of this slot would see it. */
  a.hud = (i) => {
    const text = sim.snapshot(), d = decode(Snapshot, text), doc = JSON.parse(JSON.stringify(state.ev.doc)), now = ctx.time, ents = d.ents.map((e) => ({ ...e, kind: a.master.KINDS[e.kind] }));
    if (def.scene) {
      const more = [];
      def.scene(doc, now, more);
      ents.push(...more);
    }
    const actors = d.seats.filter((s) => doc.who.includes(s.i)).map((s) => ({ i: s.i, me: s.i === i, name: 'P' + s.i, color: '#fff', seen: true, local: false, x: s.m.x, y: s.m.y, z: s.m.z, yaw: s.m.yaw, vx: s.m.vx, vy: s.m.vy, vz: s.m.vz, speed: Math.hypot(s.m.vx, s.m.vz), mode: s.m.mode, grounded: s.m.grounded, team: s.s.team, st: s.s }));
    return def.hud({ me: actors.find((x) => x.me), actors, ents, nums: d.nums, doc, fest: state.fest, now, time: (now - doc.t0) / 1000, left: Math.max(0, doc.t1 - now) / 1000, golden: !!doc.golden && now >= doc.golden, actor: (k) => actors.find((x) => x.i === k), name: (k) => 'P' + k });
  };
  return a;
}
