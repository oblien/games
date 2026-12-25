// Host side: glues the parts to shared/net.js. Every entry point first calls g.enter, then the parts decide.
import { createLobby } from '../../../../shared/lobby.js';
import { CAPACITY, KINDS, OPTIONS, TIMES } from './tables.js';
import { clamp, wrap } from './math.js';
import { MOVER } from './space.js';
import { moveBody } from './motor.js';
import { FLAG, ROLES, checkAction, packSnapshot, unpackInput } from './wire.js';
import { NO_TITLE, botLooks, cleanLooks, createGame, isLive, isYard, tauntOf } from './game.js';
import { TOOLS, VERBS } from './verbs.js';
import { createFlow } from './flow.js';
import { createBots } from './bots.js';
import * as saves from './saves.js';

const SPEED = 1.25;
/** Actions a player sends with net.press. Anything unexpected in here is a bug and must not disappear quietly */
const bugs = [TypeError, ReferenceError, RangeError];

/** @param {{worlds:Record<string, import('./types.js').World>, playable:string[], defaultWorld:string}} o */
export function createRules({ worlds, playable, defaultWorld }) {
  const known = OPTIONS.find((q) => q.key === 'world').values;
  const options = OPTIONS.map((q) => {
    if (q.key !== 'world') return q;
    const values = playable.map((id) => known.find((v) => v.value === id) ?? { value: id, label: worlds[id].title });
    return { ...q, values: playable.length > 1 ? [...values, known.find((v) => v.value === 'surprise')] : values, default: defaultWorld };
  });
  const lobby = createLobby({ options, minPlayers: 1, maxPlayers: CAPACITY, bots: { fill: (opts, humans) => flow.seatsWanted(opts, humans), max: 11 }, countdownMs: 3000, resultsMs: 25000 });
  const g = createGame({ worlds, playable, defaultWorld }), flow = createFlow(g, lobby), bots = createBots(g, flow);
  Object.assign(g, { verbs: TOOLS, flow, bots, lobby });

  // ---- where everybody is --------------------------------------------------------------------------------------------
  /** Nobody walks around during the role card, the Reveal and the points */
  const frozen = (r, cat) => r.phase === 'role' || r.phase === 'reveal' || r.phase === 'score' || (cat.role === 'patrol' && r.phase === 'hide') || cat.role === 'watch' || (cat.soakedUntil > g.time && g.time - (cat.soakedFrom ?? 0) > 500);

  function drive(cat, seat, dt) {
    const r = g.r, b = cat.body, off = !seat?.connected && !seat?.isBot;
    if (off && cat.role === 'patrol' && g.time - cat.away > TIMES.botAfter * 1000) cat.driven = true;
    if (off && cat.role === 'hider' && g.time - cat.away > TIMES.reserve * 1000) [cat.driven, cat.statue] = [true, true];
    if (!seat?.isBot && !off) {
      const p = g.ctx.input(seat);
      if (p && p !== cat.last) take(cat, p);
      // A Patrol cat that fell asleep on its keyboard must not stop the hunt.
      if (cat.role === 'patrol' && isLive(r) && !cat.driven && g.time - Math.max(cat.awake, r.since) > TIMES.idle * 1000) cat.driven = true;
    }
    if (cat.role === 'ghost' ? !cat.driven : !cat.driven || cat.lost) {
      // The cat fell off while its player is away or slow: gravity still works.
      return;
    }
    if (frozen(r, cat) || cat.locked) {
      if (!g.calm && !frozen(r, cat)) bots.think(cat, dt);
      return;
    }
    const cmd = g.calm ? { x: 0, z: 0 } : bots.think(cat, dt);
    if (cat.role === 'ghost') return;
    const from = [b.x, b.y, b.z], res = moveBody(b, cmd ?? { x: 0, z: 0 }, dt, g.space, g.tuning(cat));
    if (g.shut(b.x, b.z)) [b.x, b.z, b.vx, b.vz] = [from[0], from[2], 0, 0];
    if (res.fell && cat.role === 'hider') cat.dry = Math.max(0.1, cat.dry - 0.1);
    if (cat.kind < 0 && cat.role !== 'patrol' && Math.hypot(b.vx, b.vz) > 0.3) b.yaw = Math.atan2(-b.vx, -b.vz);
    if (cat.role === 'patrol') b.yaw = cat.lookYaw;
    const speed = Math.hypot(b.vx, b.vz);
    cat.flags = (b.ground ? FLAG.ground : 0) | (speed > 0.3 ? FLAG.moving : 0) | (cmd?.run && speed > 0.3 ? FLAG.run : 0) | (b.flap ? FLAG.glide : 0) | (g.time - cat.lastShot < 600 ? FLAG.aim : 0);
    cat.posedAt = g.time;
  }
  /** A player reports where he is. Believe it when he can be there. */
  function take(cat, p) {
    const r = g.r, b = cat.body;
    cat.last = p;
    if (p.flags & FLAG.awake) cat.awake = g.time;
    if (cat.driven && !cat.bot) {
      if (!(p.flags & FLAG.awake)) return;
      // Back on the keyboard: take over exactly where the bot has walked to.
      cat.driven = false;
      cat.mind = null;
      return g.warp(cat, b.x, b.y, b.z, cat.lookYaw, 1);
    }
    cat.lookYaw = p.lookYaw;
    cat.lookPitch = p.lookPitch;
    if (p.warp !== cat.warp[0] || frozen(r, cat)) return;
    cat.flags = p.flags;
    cat.seen = p.seen;
    if (cat.role === 'ghost') {
      const [x0, z0, x1, z1] = g.layout.bounds;
      Object.assign(b, { x: clamp(p.x, x0 - 2, x1 + 2), y: clamp(p.y, -2, 10), z: clamp(p.z, z0 - 2, z1 + 2), yaw: wrap(p.yaw) });
      return;
    }
    if (cat.locked) return;
    const top = g.top(cat) * SPEED, dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz), trusted = cat.trust > g.time;
    cat.room = Math.min(top * 1.1 + 0.6 + (g.time < cat.boltUntil ? 1.2 : 0), cat.room + ((g.time - cat.roomAt) / 1000) * top);
    cat.roomAt = g.time;
    // Off the edge and back on the last safe spot
    const [sx, sy, sz] = cat.safe, rescued = b.y < sy - 0.8 && Math.hypot(p.x - sx, p.z - sz) < 2 && Math.abs(p.y - sy) < 1.2;
    if (rescued) {
      if (isLive(r) && cat.role === 'hider') cat.dry = Math.max(0.1, cat.dry - 0.1);
    } else if (!trusted && ((d > cat.room && d > 0.05) || g.shut(p.x, p.z) || (d > 0.02 && !g.clear(b, p)) || p.y > (g.space.floor(p.x, p.z, b.y + 3)?.y ?? b.y) + 5.5)) {
      stats.corrections++;
      stats.last = { seat: cat.seat, d, room: cat.room, from: [b.x, b.y, b.z], to: [p.x, p.y, p.z], shut: g.shut(p.x, p.z), clear: g.clear(b, p) };
      if (b.y < sy - 0.8) return g.warp(cat, sx, sy, sz);
      return g.warp(cat, b.x, b.y, b.z);
    }
    if (!rescued) cat.room -= d;
    if (trusted) cat.trust = 0;
    const turned = Math.abs(wrap(p.yaw - b.yaw)) > 0.02;
    Object.assign(b, { x: p.x, y: p.y, z: p.z, yaw: wrap(p.yaw), ground: !!(p.flags & FLAG.ground), flap: !!(p.flags & FLAG.glide), vx: 0, vz: 0 });
    if (turned) cat.turnedAt = g.time;
    cat.posedAt = g.time;
    if (b.ground && g.space.floor(p.x, p.z, p.y + 0.1)?.y > p.y - 0.1) cat.safe = [p.x, p.y, p.z];
  }
  const stats = { corrections: 0, last: null };

  /** What the furniture is doing, and riders on it */
  function furniture() {
    const r = g.r;
    for (const cat of r.cats.values()) {
      const m = r.movers.get(cat.mover);
      if (!m || m.carrier >= 0) continue;
      g.sync(cat);
      const f = cat.flags;
      m.act = cat.locked ? 'still' : !(f & FLAG.ground) ? 'air' : f & FLAG.moving ? (f & FLAG.run || g.time < cat.boltUntil ? 'run' : 'walk') : g.time - (cat.turnedAt ?? -1e9) < 160 ? 'turn' : 'still';
    }
    for (const m of r.movers.values()) {
      if (m.carrier < 0) continue;
      const base = r.movers.get(m.carrier), cat = m.owner >= 0 ? g.cat(m.owner) : null;
      if (!base) {
        m.carrier = -1;
        continue;
      }
      const c = Math.cos(base.yaw), s = Math.sin(base.yaw), [ox, oy, oz, turn] = m.off, x = base.x + ox * c + oz * s, z = base.z + oz * c - ox * s, y = base.y + oy, yaw = wrap(base.yaw + turn);
      m.act = base.locked ? 'still' : 'carried';
      if (Math.abs(x - m.x) + Math.abs(y - m.y) + Math.abs(z - m.z) + Math.abs(yaw - m.yaw) < 0.002) continue;
      Object.assign(m, { x, y, z, yaw });
      g.space.put(MOVER + m.id, m.kind, x, y, z, yaw);
      if (cat) Object.assign(cat.body, { x, y, z, yaw });
    }
  }
  function remember() {
    const rows = [];
    for (const m of g.r.movers.values()) rows.push([MOVER + m.id, { x: m.x, y: m.y, z: m.z, yaw: m.yaw, kind: m.kind }]);
    for (const c of g.r.cats.values()) if (c.mover < 0 && !c.out) rows.push([c.seat, { x: c.body.x, y: c.body.y, z: c.body.z }]);
    g.history.record(g.time, rows);
  }
  /** Furniture that stands in a doorway without being locked gets pushed out of the way */
  function doorways() {
    if (g.ctx.tick % 12) return;
    for (const cat of g.of('hider')) {
      if (cat.mover < 0 || cat.locked || cat.out || cat.flags & FLAG.moving) {
        cat.inDoor = 0;
        continue;
      }
      const b = cat.body, k = KINDS[cat.kind], door = g.space.doors.find((d) => Math.abs(d.y - b.y) < 1 && Math.abs(b.x - d.x) < d.w / 2 + 0.3 && Math.abs(b.z - d.z) < d.d / 2 + 0.3);
      cat.inDoor = door ? (cat.inDoor ?? 0) + 1 : 0;
      if (cat.inDoor < 4) continue;
      const spot = g.freeSpot(b.x, b.z, b.y, { r: clamp((k.w + k.d) / 4, 0.15, 0.45), h: Math.min(1, k.h), from: 0.9, reach: 2.4 });
      g.warp(cat, spot.x, spot.y, spot.z);
      cat.inDoor = 0;
    }
  }

  const POSE = (cat) => {
    const f = cat.flags, b = cat.body;
    if (g.time < cat.soakedUntil) return 'soaked';
    if (g.time < cat.act[1]) return cat.act[0];
    if (cat.role !== 'ghost') {
      if (f & FLAG.glide) return 'glide';
      if (!(f & FLAG.ground)) return b.y > (cat.lastY ?? b.y) - 0.01 ? 'jump' : 'fall';
    }
    if (f & FLAG.moving) return f & FLAG.run ? 'run' : 'walk';
    if (cat.role === 'patrol' && cat.reloadAt) return 'reload';
    if (f & (FLAG.aim | FLAG.zoom)) return 'aim';
    return cat.role === 'yard' && g.time - cat.awake > 9000 ? 'sit' : 'idle';
  };

  function action(s, seat, name, data, ctx) {
    g.enter(s, ctx);
    if (lobby.owns(name)) {
      // "Again in the Village": the vote for a rematch may bring another world with it.
      if (name === 'rematch' && data?.world && (seat.isHost || ctx.solo) && options[0].values.some((v) => v.value === data.world)) s.lobby.opts.world = data.world;
      return lobby.action(s.lobby, seat, name, data, ctx);
    }
    if (!checkAction(name, data)) throw Error('Not possible');
    const cat = g.cat(seat.index), d = data ?? {};
    if (cat) cat.awake = g.time;
    if (name === 'skip') {
      if (['reveal', 'score'].includes(g.r.phase) && !g.r.skips.includes(seat.index)) g.r.skips.push(seat.index);
      return null;
    }
    if (name === 'looks') {
      s.looks[seat.index] = cleanLooks(d.looks);
      return null;
    }
    if (!cat || cat.lost) return null;
    if (cat.driven && !cat.bot) {
      // Somebody pressed a button: he is back.
      cat.driven = false;
      cat.mind = null;
      g.warp(cat, cat.body.x, cat.body.y, cat.body.z, cat.lookYaw);
    }
    try {
      VERBS[name](g, cat, d);
    } catch (e) {
      if (bugs.some((B) => e instanceof B)) console.error(e);
      throw e;
    }
    return null;
  }

  return {
    privateReplies: true,
    tick: 30,
    init(ctx) {
      const s = { lobby: lobby.init(ctx), count: 1, warps: 0, match: null, round: null, looks: {}, gear: {}, gone: {}, last: null, busy: false };
      g.rng.state = 1 + Math.floor(ctx.time);
      g.enter(s, ctx);
      flow.yard('lobby');
      return qa(s);
    },
    restore(saved, ctx, last) {
      const s = saves.restore(g, lobby, saved, ctx, last);
      g.enter(s, ctx);
      if (!s.round) flow.yard('lobby');
      for (const seat of ctx.seats) if (!g.cat(seat.index) && isYard(g.r)) flow.join(seat);
      return qa(s);
    },
    recover(s, seat, view, ctx) {
      g.enter(s, ctx);
      saves.recover(g, s, g.cat(seat.index), view);
    },
    checkpoint: (s) => saves.checkpoint(g, s),
    handover: (s) => saves.handover(g, s),
    join(s, seat, ctx) {
      lobby.join(s.lobby, seat, ctx);
      s.looks[seat.index] = seat.isBot ? botLooks(seat.index, s.count) : (s.looks[seat.index] ?? botLooks(seat.index, 0));
      if (!seat.isBot) delete s.gear[seat.index];
      g.enter(s, ctx);
      flow.join(seat);
    },
    leave(s, seat, ctx) {
      lobby.leave(s.lobby, seat, ctx);
      g.enter(s, ctx);
      flow.leave(seat);
      if (!s.busy && !ctx.seats.some((x) => x.index === seat.index)) delete s.looks[seat.index];
    },
    presence(s, seat, connected, ctx) {
      g.enter(s, ctx);
      flow.presence(seat, connected);
    },
    input: (s, seat, raw) => unpackInput(raw),
    action,
    step(s, dt, ctx) {
      g.enter(s, ctx);
      g.dt = dt;
      if (s.claims) saves.settleClaims(g, s);
      bots.begin();
      for (const cat of g.r.cats.values()) {
        cat.lastY = cat.shownY;
        cat.shownY = cat.body.y;
        drive(cat, g.byIndex.get(cat.seat), dt);
      }
      furniture();
      doorways();
      flow.step(dt);
      remember();
      g.flush(ctx.solo);
    },
    snapshot(s) {
      const r = s.round, now = g.time, actors = [], vitals = [];
      for (const c of r.cats.values()) {
        if (vitals.length < 15 && c.role !== 'watch') vitals.push({ seat: c.seat, dry: c.role === 'ghost' ? 0 : c.dry, nerve: (c.nerve % 20) / 20 });
        const ghost = c.role === 'ghost', hidden = c.mover >= 0 || c.lost || c.role === 'watch' || (c.role === 'patrol' && (r.phase === 'hide')) || c.unseen > now || (ghost && now < c.at.ghost) || (c.out && !ghost);
        if (hidden) continue;
        const b = c.body;
        actors.push({ seat: c.seat, form: c.role === 'patrol' ? 'patrol' : ghost ? 'ghost' : c.role === 'yard' ? 'yard' : 'cat', x: b.x, y: b.y, z: b.z, yaw: b.yaw, pitch: c.lookPitch, pose: POSE(c), blaster: c.blaster, tank: c.tank, wet: now < c.soakedUntil || now - c.lastBack < 3000 || now - c.lastHit < 3000 });
      }
      const movers = [];
      for (const m of r.movers.values()) movers.push({ id: m.id, kind: m.kind, color: m.color, x: m.x, y: m.y, z: m.z, yaw: m.yaw, act: m.act, wet: now < m.wetUntil });
      movers.sort((a, b) => a.id - b.id);
      return packSnapshot({ actors, movers, vitals });
    },
    shared(s) {
      const r = s.round, m = s.match, yard = isYard(r), secret = r.phase === 'hide' || isLive(r), seats = {};
      for (const seat of g.seats) {
        const c = r.cats.get(seat.index), role = flow.roleOf(seat.index), shown = c && !(secret && role !== 'patrol') ? Math.round(c.gain) : 0, done = ['reveal', 'score'].includes(r.phase) || r.phase === 'podium';
        seats[seat.index] = [ROLES.indexOf(role), (m?.totals[seat.index] ?? 0) + (done ? 0 : shown), shown, c && !c.out ? 1 : 0, s.looks[seat.index]?.[7] ?? NO_TITLE];
      }
      const L = lobby.view(s.lobby);
      return {
        match: {
          world: r.world, mode: r.mode, seed: r.seed, open: r.open.map(Number), phase: r.phase, endsAt: yard ? (L.phase === 'countdown' ? L.startsAt : L.phase === 'results' ? L.endsAt : 0) : r.endsAt, total: yard ? (L.phase === 'countdown' ? 3 : 0) : r.total,
          round: m?.round ?? 0, rounds: m?.rounds ?? 0, plan: r.plan, golden: r.golden, tail: r.tail ? { seat: r.tail.seat, bell: r.tail.bell } : null, event: r.event ? { id: r.event.id, until: r.event.until } : null,
          dry: yard ? 0 : g.dryHiders().length, of: r.of, stopped: r.over ? r.stopped : -1, winner: r.winner, shift: m?.shift ?? 0,
        },
        seats, looks: s.looks, moved: Object.fromEntries([...r.moved].map(([id, p]) => [id, p ? [p.x, p.y, p.z, p.yaw] : 0])),
        items: r.items.map((i) => [i.id, i.kind, i.x, i.y, i.z, i.until, i.seat]), reveal: ['reveal', 'score'].includes(r.phase) ? r.reveal : null, result: r.phase === 'score' || r.phase === 'podium' ? r.result : null, lobby: L,
      };
    },
    privateView(s, seat) {
      const r = s.round, c = r.cats.get(seat.index);
      if (!c) return { role: 'watch', warp: [0, 0, 1, 0, 0, 0], mover: -1, kind: -1, color: 0, locked: 0, crew: {} };
      const friends = c.role !== 'patrol' && !c.lost, m = r.movers.get(c.mover), busy = c.role !== 'ghost' && g.time - c.lastShot < 700 && !c.reloadAt;
      // The tank only travels when the trigger rests, otherwise every droplet would cost a message.
      if (!busy) c.shownTank = c.tank;
      return {
        role: c.role === 'hider' && c.out ? 'ghost' : c.role, warp: c.warp, mover: c.mover, kind: c.kind, color: c.color, locked: c.locked ? 1 : 0, blaster: c.blaster, gadget: c.gadget, perk: c.perk,
        soakedUntil: c.soakedUntil, tank: c.shownTank ?? c.tank, reloadAt: c.reloadAt, hits: Math.max(0, Math.round(c.lastHit)), boltUntil: Math.round(c.boltUntil), driven: c.driven && !c.bot ? 1 : 0, ride: m?.carrier >= 0 && m.act === 'carried' ? 1 : 0,
        at: Object.fromEntries(Object.entries(c.at).map(([k, t]) => [k, Math.max(0, Math.round(t))])), left: { ...c.left }, taunt: tauntOf(g, c.seat), fast: r.tail?.seat === c.seat ? 1 : 0, mods: c.mods,
        crew: friends ? Object.fromEntries([...r.movers.values()].filter((o) => o.owner >= 0).map((o) => [o.id, o.owner])) : {},
      };
    },
    /** Not part of net.js: for tests and tools */
    game: g, stats,
  };
  /** Hooks for core/qa.js, invisible for JSON */
  function qa(s) {
    Object.defineProperty(s, 'game', { value: g, enumerable: false, configurable: true });
    return s;
  }
}
