// The authority as options for createNet (shared/net.js): the same code for solo, host and the next host.
import { encode, decode, Motion, Snapshot, ACTIONS, NET, stamp, NOBODY } from '../core/protocol.js';
import { modeOf } from '../core/body.js';
import { readWorld, packWorld, shareWorld } from '../core/worldpack.js';
import { LOCALS, SEAT_COLORS, STATS, readLook, writeLook, EMOTES, BUBBLES, SPLASHERS, levelOf } from '../core/content.js';
import { isLocal } from '../core/ids.js';
import { createMaster, newSeat } from './master.js';
import { createDirector, newFest } from './director.js';
import { reduce, islandShot, release, rename } from './sandbox.js';

const round = (v, k = 100) => Math.round(v * k) / k;

/** @param {{defs:Record<string, any>, saved?:() => any}} o saved: raw game.snapshot.data, for saves older than net.js */
export function createSim({ defs, saved = () => null }) {
  let s, master, director, ctx, saveSoon = false;

  /* --------------------------------------------------------------- state */

  function attach(state, context) {
    s = state;
    ctx = context;
    master = createMaster(s, { defs, freeShot });
    director = createDirector(s, master, defs, { save: () => (saveSoon = true), fill, empty });
    return s;
  }
  const fresh = (world) => ({ v: 2, now: 0, world, seats: {}, fest: newFest(), ev: null });
  const freeSlot = () => {
    const used = new Set(Object.values(s.seats).map((q) => q.i));
    for (let i = 0; i < 8; i++) if (!used.has(i)) return i;
    return -1;
  };
  const ids = () => Object.keys(s.seats);
  const lookup = (id) => s.seats[id]?.body;

  /** Fill the field with Locals up to the option of the host. */
  function fill() {
    const want = Math.min(8, s.fest.opts.locals || 0), used = new Set(Object.values(s.seats).map((q) => q.local));
    for (let k = 0; k < LOCALS.length && ids().length < want; k++) if (!used.has(k)) ctx.addBot(LOCALS[k].name);
  }
  function empty() {
    for (const q of Object.values(s.seats)) if (q.local >= 0) ctx.removeBot(q.id);
  }

  function join(state, seat) {
    if (s.seats[seat.id]) return;
    if (seat.isBot) {
      const k = Math.max(0, LOCALS.findIndex((l) => l.name === seat.name));
      const heir = s.heir;
      s.heir = null;
      const i = heir ? heir.i : freeSlot();
      if (i < 0) return;
      // A Local who takes over keeps the slot, the side and the score of whoever left.
      const q = heir ? { ...heir, id: seat.id, name: LOCALS[k].name, local: k, here: true, m: null } : newSeat(i, seat.id, LOCALS[k].name, k);
      q.look = LOCALS[k].look;
      q.st.warp = null;
      s.seats[seat.id] = q;
      master.forget(i);
      return;
    }
    const name = String(seat.name).slice(0, 12);
    let q;
    const slot = freeSlot(), bots = master.seats().filter((o) => o.local >= 0);
    // In the middle of an event a newcomer becomes the Local with the lowest score. The same when the island is full.
    if (bots.length && (slot < 0 || (s.ev && s.fest.phase === 'play'))) {
      const old = bots.sort((a, b) => a.st.score - b.st.score)[0];
      delete s.seats[old.id];
      ctx.removeBot(old.id);
      q = { ...old, id: seat.id, name, local: -1, m: null, look: '0000000' };
      s.seats[seat.id] = q;
      master.warp(q, q.body.x, q.body.z, q.body.yaw, q.body.y);
    } else {
      q = newSeat(Math.max(0, slot), seat.id, name);
      s.seats[seat.id] = q;
      const doc = s.ev?.doc;
      if (doc && !doc.who.includes(q.i)) {
        doc.who.push(q.i);
        s.ev.rev++;
        defs[doc.id].join?.(master.g, q);
      }
      master.warp(q, -2 + ((q.i * 1.7) % 5) - 2, 17 + (q.i % 3), 0);
    }
    if (s.world && ids().length === 1 && s.owner && s.owner !== seat.id) s.world = rename(s.world, s.owner, seat.id);
    s.owner = seat.id;
    master.fx('join', q.i);
    saveSoon = true;
  }
  function leave(state, seat) {
    const q = s.seats[seat.id];
    if (!q) return;
    const doc = s.ev?.doc, busy = doc?.who.includes(q.i);
    if (!seat.isBot && busy) {
      delete s.seats[seat.id];
      s.heir = q;
      const used = new Set(Object.values(s.seats).map((o) => o.local)), k = LOCALS.findIndex((_, n) => !used.has(n));
      ctx.addBot(LOCALS[Math.max(0, k)].name);
      master.fx('leave', q.i, q.i);
    } else {
      delete s.seats[seat.id];
      if (!seat.isBot) master.fx('leave', q.i, NOBODY);
    }
    s.world = release(s.world, ids(), lookup);
    saveSoon = true;
  }

  /* --------------------------------------------------------------- island */

  const SEEN = { gem: 1, light: 1, chest: 1, note: 1, ring: 1, feed: 1, stamp: 1, trick: 1, pop: 1, catch: 1, add: 1, remove: 1, guide: 1, return: 1 };
  /** A body in the words of the old rules: nobody holds a pistol on a dragon. */
  const oldPose = (p) => ({ ...p, speed: p.speed ?? 0, ...(p.dragon >= 0 ? { armed: false, vehicle: -1 } : {}) });
  const element = (q, hit) => ctx.broadcast('element', { ...hit, from: q.i, start: hit.start.map((v) => round(v)), end: hit.end.map((v) => round(v)) });
  function worldAction(q, d) {
    if (s.ev && master.playing(q)) throw Error('Not during an event');
    const m = typeof d?.m === 'string' ? decode(Motion, d.m) : null;
    // The pose of the press may be a little newer than the newest frame. Believe it when it is close.
    if (m && Math.hypot(m.x - q.body.x, m.y - q.body.y, m.z - q.body.z) < (m.car ? 12 : m.dragon != null ? 16 : 4)) master.accept(q, m);
    const p = q.body;
    const r = reduce(s.world, d?.cmd, oldPose(p), { id: q.id, ids: ids(), lookup, now: Math.round(s.now), host: q.id === ctx.seats.find((x) => x.isHost)?.id });
    if (!r) throw Error('Not possible here');
    if (r.world) s.world = r.world;
    if (SEEN[d.cmd.kind]) master.fx('world', d.cmd.kind, q.i, round(p.x, 10), round(p.y, 10), round(p.z, 10));
    if (r.hit) element(q, r.hit);
    return 1;
  }
  /** Water on the island. Ducking works between two people who both hold a pistol, or against the crown. Builders stay dry. */
  function freeShot(q, aim) {
    if (q.body.dragon >= 0) {
      // Breath of the old game: wakes shrines, lights and clears trees, hurts dragons. One per second, everybody sees it.
      if (s.now - (q.breathAt ?? -1e9) < 980) return;
      q.breathAt = s.now;
      const r = reduce(s.world, { kind: 'breath', angle: q.body.aim, tilt: q.body.pitch }, oldPose(q.body), { id: q.id, ids: ids(), lookup, now: Math.round(s.now), host: false });
      if (r?.world) s.world = r.world;
      if (r?.hit) element(q, r.hit);
      return;
    }
    const r = islandShot(s.world, { ...q.body, armed: true, vehicle: -1 }, aim, q.id, ids(), lookup);
    if (!r) return;
    if (r.world) s.world = r.world;
    const v = typeof r.hit.target === 'string' ? s.seats[r.hit.target] : null;
    if (!v) return;
    master.push(v, aim[0] * 3, 0, aim[2] * 3, q.i);
    if (v.body.armed || v.st.crown) master.splash(v, q.i, 1);
    else master.fx('hit', q.i, v.i, 0);
  }

  const actions = {
    world: worldAction,
    look(q, d) {
      q.look = writeLook(readLook(d?.look).at);
      q.level = levelOf(Number(d?.xp) || 0).level;
      q.seen = Math.max(0, Math.min(999, d?.seen | 0));
    },
    gun(q, d) {
      if (!SPLASHERS[d?.gun] || (s.ev && s.fest.phase === 'play')) throw Error('Not now');
      q.st.gun = d.gun;
      q.st.tank = SPLASHERS[d.gun].tank;
    },
    ready: (q, d) => void (q.ready = !!d?.on),
    emote(q, d) {
      if (!EMOTES[d?.emote]) throw Error('Unknown');
      q.stats.emotes++;
      master.fx('emote', q.i, d.emote);
    },
    bubble(q, d) {
      if (!BUBBLES[d?.line]) throw Error('Unknown');
      master.fx('bubble', q.i, d.line);
    },
    event(q, d) {
      if (!s.ev || !master.playing(q)) throw Error('No event');
      return defs[s.ev.doc.id].action?.(master.g, q.i, d) ?? null;
    },
  };

  /* ------------------------------------------------------------ net options */

  function motionOf(q) {
    const p = q.body;
    return {
      t: q.local < 0 && q.when ? stamp(q.when) : stamp(s.now), ack: q.m?.ack ?? 0, mode: modeOf(p), x: p.x, y: p.y, z: p.z, yaw: p.yaw, aim: p.aim, pitch: p.pitch,
      vx: p.vx ?? 0, vy: p.vy, vz: p.vz ?? 0, grounded: p.grounded, fire: p.fire && q.st.tank > 0, armed: p.armed, boost: p.boost > 0, cast: p.cast, emote: p.emote,
      car: p.vehicle >= 0 ? { id: p.vehicle, steer: p.steer, slip: p.slip, brake: p.brake, throttle: 0 } : null, dragon: p.dragon >= 0 ? p.dragon : null,
    };
  }

  return {
    tick: NET.tick, snapshotHz: NET.snapshotHz, inputHz: NET.inputHz, checkpointMs: NET.checkpointMs, soloCheckpoint: true,

    init(c) {
      return attach(fresh(readWorld(saved())), c);
    },
    restore(app, c, last) {
      const state = fresh(readWorld(app?.w ?? { ...last?.shared?.isle, blocks: last?.shared?.blocks }));
      attach(state, c);
      const rows = new Map((app?.p ?? []).map((r) => [r[0], r]));
      for (const seat of c.seats) {
        const row = rows.get(seat.id), k = seat.isBot ? LOCALS.findIndex((l) => l.name === seat.name) : -1;
        const q = newSeat(row ? row[1] : Math.max(0, freeSlot()), seat.id, String(seat.name).slice(0, 12), seat.isBot ? Math.max(0, k) : -1);
        if (row) {
          [, , q.look, q.glow, q.level] = row;
          (row[5] ?? []).forEach((n, i) => (q.stats[STATS[i]] = n));
        }
        s.seats[seat.id] = q;
      }
      if (app?.f) {
        const { left, ...f } = app.f;
        Object.assign(s.fest, f);
        s.now = c.time;
        // The sim package continues a running event from app.e. Until then the day goes on with the next event.
        if (['call', 'play', 'home', 'pick', 'inter'].includes(s.fest.phase)) Object.assign(s.fest, { phase: 'home', t0: c.time, t1: c.time + 3000, fly: null, last: null });
        else s.fest.t1 = left ? c.time + left : 0;
      }
      s.owner = app?.o;
      return s;
    },
    checkpoint() {
      const { fly, land, sent, call, ...f } = s.fest;
      return {
        v: 2, w: packWorld(s.world), o: s.owner,
        f: { ...f, left: f.t1 ? Math.max(0, Math.round(f.t1 - s.now)) : 0 },
        p: Object.values(s.seats).map((q) => [q.id, q.i, q.look, q.glow, q.level ?? 1, STATS.map((k) => Math.round(q.stats[k]))]),
      };
    },
    input(state, seat, raw) {
      const q = s.seats[seat.id], m = typeof raw === 'string' ? decode(Motion, raw) : null;
      if (q && m) master.accept(q, m);
      return undefined;
    },
    action(state, seat, name, data) {
      const q = s.seats[seat.id];
      if (!q || !Object.hasOwn(ACTIONS, name)) throw Error('Unknown');
      if (actions[name]) return actions[name](q, data) ?? null;
      if (director.actions[name]) return director.actions[name](q, data, seat.isHost || ctx.solo) ?? null;
      throw Error('Not ready yet');
    },
    join, leave,
    presence(state, seat, connected) {
      const q = s.seats[seat.id];
      if (!q) return;
      q.here = connected;
      if (!connected) {
        q.m = null;
        q.body.fire = false;
      }
    },
    step(state, dt, c) {
      // The host's own frame arrives like everybody else's, only without a trip.
      s.now = c.time;
      director.step(dt);
      master.step(dt);
      for (const row of master.flush()) c.broadcast('fx', row);
      if (saveSoon) {
        saveSoon = false;
        c.save();
      }
    },
    snapshot() {
      const text = encode(Snapshot, {
        seats: master.seats().map((q) => ({ i: q.i, m: motionOf(q), s: { ...q.st, tank: Math.min(31, q.st.tank) } })),
        ents: s.ev?.ents ?? [], nums: s.ev?.nums ?? [],
      });
      master.sent();
      return text;
    },
    shared() {
      const { land, sent, ...fest } = s.fest;
      if (fest.mode === 'island' && fest.phase === 'free') fest.hour = s.world.night ? 'night' : 'morning';
      return {
        ...shareWorld(s.world),
        fest,
        event: s.ev?.doc,
        people: Object.fromEntries(master.seats().map((q) => [q.i, { id: q.id, name: q.name, look: q.look, glow: q.glow, team: q.st.team, local: q.local, ready: !!q.ready, level: q.level ?? 1, wins: q.wins ?? 0, ...(q.here ? {} : { away: true }) }])),
      };
    },
    /** For tests and the harness, never for clients. */
    get debug() {
      return { s, master, director };
    },
    isLocal, SEAT_COLORS,
  };
}
