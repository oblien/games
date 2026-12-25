// One client: net.js, the simulation (when this page is the host), the peers, your body, and the Frame all views read.
// No DOM and no three.js in here, so whole rooms of these run in Node tests.
import { createNet } from '../../../../shared/net.js';
import { createInterpolator } from '../../../../shared/interp.js';
import { encode, decode, Motion, Snapshot, KINDS, NET, NOBODY } from '../core/protocol.js';
import { BREATH, SEAT_COLORS, TEAMS, SPLASHERS } from '../core/content.js';
import { createWorldReader } from '../core/worldpack.js';
import { createField } from '../core/field.js';
import { arcOf } from '../core/arc.js';
import { jet } from '../core/ray.js';
import { footing, empty } from '../rules/island.js';
import { createSim } from '../sim/index.js';
import { newStatus } from '../sim/master.js';
import { createPeers } from './peers.js';
import { createSelf, HANDS } from './self.js';

/**
 * @param {any} game ONVO context
 * @param {{defs:Record<string, any>, on?:{fx?:(name:string, args:any[]) => void, element?:(hit:any) => void, phase?:(p:string) => void, people?:() => void, world?:(w:any, before:any) => void}}} o
 */
export function createSession(game, { defs, on = {} }) {
  const sim = createSim({ defs, saved: () => (game.snapshot.data?.net === 1 ? null : game.snapshot.data) });
  const peers = createPeers(), self = createSelf(), readWorld = createWorldReader(), makeField = createField();
  const things = createInterpolator({ yaw: 'angle', value: 'linear' }, { extrapolate: 80, snap: 8 });
  const status = new Map(), actors = new Map(), slots = new Map(), named = new Map(), derived = [];
  const slotOf = (id) => slots.get(id) ?? -1;
  let world = empty(), decks = null;

  const net = createNet(game, {
    ...sim,
    onSnapshot(text, info) {
      const d = decode(Snapshot, text);
      if (!d) return;
      if (info.reset) {
        things.reset();
        peers.clear();
      }
      const now = net.time();
      for (const { i, m, s } of d.seats) {
        status.set(i, s);
        if (i !== frame.slot) peers.push(i, m, now);
      }
      things.push(info.time, d.ents.map((e) => [e.id, e]));
      frame.nums = d.nums;
    },
    onShared(shared, changed) {
      if (changed.includes('blocks') || changed.includes('isle')) {
        const before = world;
        world = readWorld(shared);
        on.world?.(world, before);
      }
      if (changed.includes('people')) {
        slots.clear();
        for (const [i, row] of Object.entries(shared.people)) slots.set(row.id, +i);
        for (const i of [...status.keys()]) if (!shared.people[i]) (status.delete(i), actors.delete(i), peers.drop(i));
        on.people?.();
      }
    },
    onEvent(name, data) {
      if (name === 'fx' && Array.isArray(data)) on.fx?.(data[0], data.slice(1));
      else if (name === 'element') on.element?.(data);
    },
    onPhase: (p) => on.phase?.(p),
    onPlayers: () => {},
  });

  /** @type {import('../core/types.js').Frame & {slot:number, st:any}} */
  const frame = { dt: 0, clock: 0, now: 0, me: null, actors: [], ents: [], shots: [], nums: [], world, field: world, fest: null, event: null, def: null, people: {}, hud: {}, view: { x: 0, y: 5, z: 24, yaw: 0, pitch: -0.2, fov: 55 }, spot: null, phase: 'joining', ping: 0, slot: -1, st: null };
  const actor = (i) => actors.get(i);
  const lookup = (id) => {
    const a = actors.get(slotOf(id));
    return a ? { ...a, vehicle: a.car && a.mode === 'car' ? a.car.id : -1, dragon: a.dragon, flying: a.mode === 'fly' || a.mode === 'dragon', speed: a.car?.speed ?? 0, steer: a.car?.steer ?? 0, armed: a.armed } : null;
  };

  function show(i, person, m, dt) {
    let a = actors.get(i);
    if (!a) actors.set(i, (a = { i, seen: false, walk: 0 }));
    const st = status.get(i) ?? newStatus(), me = i === frame.slot;
    Object.assign(a, { id: person.id, name: person.name, color: st.team ? TEAMS[st.team].color : SEAT_COLORS[i % 8], hue: SEAT_COLORS[i % 8], me, local: person.local >= 0, away: !!person.away, look: person.look, glow: person.glow, team: st.team, level: person.level, st });
    if (!m) return a;
    a.seen = true;
    for (const k of ['x', 'y', 'z', 'yaw', 'aim', 'pitch', 'vx', 'vy', 'vz', 'mode', 'grounded', 'armed', 'boost', 'cast', 'emote', 'walk', 'bank']) a[k] = m[k];
    a.fire = m.fire && st.tank > 0 && !(st.lock & 1);
    a.dragon = m.mode === 'dragon' ? (m.dragon ?? 0) : -1;
    a.speed = Math.hypot(a.vx, a.vz);
    a.car = m.car ? { ...m.car, speed: a.speed * (Math.sin(m.car.slip) * a.vx - Math.cos(m.car.slip) * a.vz < 0 ? -1 : 1), spin: st.lock & 8 ? 1 : 0 } : null;
    const arc = !me && arcOf(frame.fest?.fly, i, frame.now);
    if (arc) Object.assign(a, { x: arc.x, y: arc.y, z: arc.z, yaw: arc.yaw, mode: 'arc', grounded: false });
    a.ground = footing(frame.field, a.x, a.z, a.y);
    return a;
  }

  const session = {
    net, sim, self, peers, frame, actor, slotOf, lookup,
    get world() { return world; },
    /** Name of a slot as plain text. */
    name: (i) => (i === NOBODY ? '' : (frame.people[i]?.name ?? 'Somebody')),
    act: (name, data) => net.act(name, data),
    /** A legacy island command with the pose it was made from. */
    command: (cmd) => net.act('world', { cmd, m: encode(Motion, self.motion(net.time())) }),

    /**
     * Advance this client by one rendered frame.
     * @param {number} dt seconds
     * @param {import('../core/types.js').Intent} want
     * @returns {import('../core/types.js').Frame}
     */
    update(dt, want) {
      const { shared } = net;
      Object.assign(frame, { dt, clock: frame.clock + dt, now: net.time(), world, fest: shared.fest ?? null, event: shared.event ?? null, people: shared.people ?? {}, phase: net.phase, ping: net.rtt });
      frame.def = frame.event ? (defs[frame.event.id] ?? null) : null;
      frame.slot = net.me ? slotOf(net.me.id) : -1;
      decks = frame.def?.decks?.(frame.event, frame.now) ?? null;
      frame.field = makeField(world, frame.event, decks);
      frame.st = status.get(frame.slot) ?? null;
      const live = frame.phase === 'solo' || frame.phase === 'live' || frame.phase === 'host-away';
      if (live && frame.st)
        self.step(want, {
          st: frame.st, fest: frame.fest, event: frame.event, field: frame.field, world, slot: frame.slot, id: net.me?.id, now: frame.now, dt, actor, lookup, slotOf,
          traffic: self.body.vehicle >= 0 ? frame.actors.filter((a) => !a.me && a.car && a.mode === 'car') : null,
        });
      if (frame.slot >= 0) net.sendInput(encode(Motion, self.motion(frame.now)));

      frame.actors.length = 0;
      for (const [key, person] of Object.entries(frame.people)) {
        const i = +key;
        const m = i === frame.slot ? { ...self.motion(frame.now), walk: self.body.walk, bank: self.body.bank } : peers.sample(i, frame.now, dt);
        frame.actors.push(show(i, person, m, dt));
      }
      frame.me = actors.get(frame.slot) ?? null;
      // Whoever is carried sits exactly on the hands that carry, on every screen.
      for (const a of frame.actors) {
        const h = a.st.holder !== NOBODY && actors.get(a.st.holder);
        if (h) Object.assign(a, { x: h.x, y: h.y + HANDS, z: h.z, yaw: h.yaw, grounded: false });
      }
      const order = frame.actors.filter((a) => a.glow > 0 && !a.local).sort((a, b) => b.glow - a.glow);
      for (const a of frame.actors) a.rank = order.indexOf(a) + 1;

      // Water needs no messages: whoever holds the button sprays in the rhythm of the splasher, the same on every screen.
      frame.shots.length = 0;
      for (const a of frame.actors)
        if (a.fire && frame.clock - (a.shotAt ?? -9) >= (a.mode === 'dragon' ? BREATH.every : SPLASHERS[a.st.gun].every)) {
          a.shotAt = frame.clock;
          frame.shots.push(jet(a, frame.actors, frame.field, frame.fest?.twist));
        }
      frame.ents.length = 0;
      for (const e of things.sample(frame.now - NET.viewDelay).values()) {
        // The interpolator reuses its rows and keeps the number of the kind. Views get their own row with the name.
        let row = named.get(e.id);
        if (!row) named.set(e.id, (row = {}));
        frame.ents.push(Object.assign(row, e, { kind: KINDS[e.kind] }));
      }
      if (frame.def?.scene) {
        derived.length = 0;
        frame.def.scene(frame.event, frame.now, derived);
        for (const e of derived) frame.ents.push(typeof e.kind === 'number' ? { ...e, kind: KINDS[e.kind] } : e);
      }
      frame.hud = frame.def?.hud && frame.me && frame.fest?.phase === 'play' ? hudOf() : {};
      return frame;
    },
    dispose: () => net.dispose(),
    handlers: {
      ...net.handlers,
      signal(from, msg) {
        // Everybody hears the frames of all guests. Use them before the host's copy arrives.
        if (msg?.t === 'i' && typeof msg.d === 'string') {
          const i = slotOf(from), m = i >= 0 && i !== frame.slot ? decode(Motion, msg.d) : null;
          if (m && !status.get(i)?.warp) peers.push(i, m, net.time());
        }
        net.handlers.signal?.(from, msg);
      },
    },
  };
  function hudOf() {
    const doc = frame.event, view = {
      me: frame.me, actors: frame.actors.filter((a) => doc.who.includes(a.i)), ents: frame.ents, nums: frame.nums, doc, fest: frame.fest, now: frame.now,
      time: (frame.now - doc.t0) / 1000, left: Math.max(0, doc.t1 - frame.now) / 1000, golden: !!doc.golden && frame.now >= doc.golden, actor, name: session.name,
    };
    const h = frame.def.hud(view);
    return { seconds: view.left, golden: view.golden, ...h };
  }
  return session;
}
