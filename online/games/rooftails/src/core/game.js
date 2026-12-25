// The match as the host sees it: state, who is where, what everybody may know. Verbs, flow, bots and saving build on this file.
// Pure simulation: no DOM, no three.js, no Math.random, no Date.
import { createRng, hash } from '../../../../shared/rng.js';
import { createHistory } from '../../../../shared/interp.js';
import { clamp, cm } from './math.js';
import { BLASTERS, CATS, GHOST, HIDER, KINDS, LOOK_KEYS, LOOK_LISTS, MAX_MOVERS, PATROL, PERKS, TAIL, TAUNTS, TIMES, offered } from './tables.js';
import { MOVER } from './space.js';
import { createBody, tuning } from './motor.js';
import { createNav } from './nav.js';
import { furnished } from './furnish.js';
import { FLAG } from './wire.js';

export const isYard = (r) => r.phase === 'lobby' || r.phase === 'podium';
export const isLive = (r) => r.phase === 'hunt' || r.phase === 'tail';
/** Counters of one round. The match adds them up, awards and the results read them (AWARDS key) */
export const STATS = ['escapes', 'catches', 'backfires', 'nearTime', 'hatTime', 'hauntHits', 'tauntNerve', 'swaps', 'longestLock', 'misses', 'fitSum', 'fitN', 'hops', 'swats', 'soaked', 'firstCaught', 'setTime', 'assists'];
export const newStats = () => Object.fromEntries(STATS.map((k) => [k, 0]));
export const at3 = (o, up = 0) => [cm(o.x), cm(o.y + up), cm(o.z)];

/** @param {number} seat @param {string} role */
export function createCat(seat, role, { x = 0, y = 0, z = 0, yaw = 0, bot = false, time = 0, gear = {} } = {}) {
  return {
    seat, role, bot, body: createBody(x, y, z, yaw), lookYaw: yaw, lookPitch: -0.1, flags: FLAG.ground, seen: 0, last: null,
    dry: 1, nerve: 0, refills: 0, mover: -1, kind: -1, color: 0, locked: false,
    blaster: gear.blaster ?? 0, gadget: gear.gadget ?? 0, perk: gear.perk ?? 0,
    left: { become: HIDER.become.charges, decoy: HIDER.decoy.count, gadget: 0, energy: GHOST.energy, energyAt: 0 },
    at: { bolt: 0, burst: 0, hairball: 0, stomp: 0, gadget: 0, taunt: 0, become: 0, auto: 0, swat: 0, say: 0, ghost: 0 },
    warp: [0, x, y, z, yaw, 1], safe: [x, y, z], room: 3, roomAt: time, posedAt: time,
    soakedUntil: 0, jamUntil: 0, slowUntil: 0, immuneUntil: 0, boltUntil: 0,
    tank: BLASTERS[gear.blaster ?? 0].tank, reloadAt: 0, credit: 2, creditAt: time, lastShot: -1e9, lastBack: -1e9,
    lastHit: -1e9, lastWater: -1e9, unseen: 0, soaks: [], lastTaunt: [-1, -1e9], act: ['', 0], whistles: [], mods: {},
    stats: newStats(), gain: 0, out: false, lock: null, story: null, awake: time, away: 0, driven: bot, mind: null, nearSince: 0,
  };
}

/** @param {{worlds:Record<string, any>, playable:string[], defaultWorld:string}} o */
export function createGame({ worlds, playable, defaultWorld }) {
  const navs = new Map();
  let clutter = null, freed = new Map(), out = [], flushedAt = -1e9;
  const g = {
    worlds, playable, defaultWorld, s: null, ctx: null, r: null, time: 0, dt: 1 / 30, rng: createRng(1), seats: [], byIndex: new Map(),
    world: null, layout: null, space: null, props: [], built: null, history: createHistory({ keepMs: 500 }), calm: false,
    /** Set by bots.js: they listen to the same events people hear */
    onEvent: null,

    /** Every entry point of the rules starts here */
    enter(s, ctx) {
      g.s = s;
      g.ctx = ctx;
      g.time = ctx.time;
      g.r = s.round;
      g.seats = ctx.seats;
      g.byIndex.clear();
      for (const seat of g.seats) g.byIndex.set(seat.index, seat);
      if (g.r && g.built !== g.r) build();
      return g;
    },
    cat: (seat) => g.r.cats.get(typeof seat === 'number' ? seat : seat.index),
    /** cats of one role that still play it */
    *of(role) {
      for (const c of g.r.cats.values()) if (c.role === role) yield c;
    },
    dryHiders: () => [...g.r.cats.values()].filter((c) => c.role === 'hider' && !c.out),
    patrol: () => [...g.r.cats.values()].filter((c) => c.role === 'patrol'),
    name: (seat) => g.byIndex.get(seat)?.name ?? 'Somebody',

    // ---- events ------------------------------------------------------------------------------------------------
    /** To everybody. Collected for a moment, so that private messages also find room in the host's event budget. */
    emit(name, data) {
      out.push([name, { ...data, t: Math.round(g.time) }]);
      g.onEvent?.(name, data);
    },
    /** To one player */
    send(cat, name, data = {}) {
      const seat = g.byIndex.get(cat.seat);
      if (seat && !seat.isBot && seat.connected) g.ctx.send(seat, name, { ...data, t: Math.round(g.time) });
    },
    flush(force) {
      if (!out.length) return;
      if (!force && g.time - flushedAt < 90 && g.seats.some((s) => !s.isBot && !s.isHost && s.connected)) return;
      flushedAt = g.time;
      for (const [name, data] of out.splice(0)) g.ctx.broadcast(name, data);
    },
    /** Refuse an action: the player's screen undoes what it already showed */
    no(cat, action, why) {
      g.send(cat, 'you.no', { action, why });
      return false;
    },

    // ---- places ------------------------------------------------------------------------------------------------
    nav() {
      const key = g.r.world + g.r.open.map(Number).join('');
      let nav = navs.get(key);
      if (!nav) {
        navs.set(key, (nav = createNav(g.space)));
        if (navs.size > 3) navs.delete(navs.keys().next().value);
      }
      return nav;
    },
    /** Extra cost of a cell with furniture in it, so bots walk around tables instead of against them */
    clutter(x, z, cell) {
      const nav = g.nav();
      clutter ??= new Float32Array(nav.nx * nav.nz).fill(-1);
      if (clutter[cell] < 0) clutter[cell] = g.space.blocked(x, nav.height[cell] + 0.2, z, 0.24, 0.35) ? 7 : 0;
      return clutter[cell];
    },
    /** A closed zone: shutters are down, nobody may be there, not even over the roof */
    shut(x, z) {
      const zone = g.space.zoneAt(x, z);
      return zone >= 0 && !g.r.open[zone];
    },
    /** Free floor for a cat near a point, or the point itself */
    freeSpot(x, z, y, { r = 0.24, h = 0.5, from = 0, reach = 4, turn = 0 } = {}) {
      // A wish inside of a fountain sees nothing, so then every free place around it is fine.
      const buried = g.space.blocked(x, y + 0.45, z, 0.04, 0.1);
      for (let ring = from; ring <= reach; ring += 0.45)
        for (let i = 0, n = ring ? Math.ceil(ring * 5) + 3 : 1; i < n; i++) {
          const a = turn + (i / n) * Math.PI * 2, px = x + Math.sin(a) * ring, pz = z + Math.cos(a) * ring, f = g.space.floor(px, pz, y + 0.7);
          if (!f || Math.abs(f.y - y) > 0.8 || g.shut(px, pz) || g.space.blocked(px, f.y + 0.03, pz, r, h) || (!buried && !g.space.sees(x, y + 0.5, z, px, f.y + 0.5, pz))) continue;
          return { x: px, y: f.y, z: pz };
        }
      return { x, y, z };
    },
    /** Straight or around one corner. Players report positions 9 to 15 times per second, so a corner may lie between two of them. */
    clear(a, b) {
      const s = g.space, h = 0.25, top = Math.max(a.y, b.y) + h, d = Math.hypot(b.x - a.x, b.z - a.z);
      if (s.sees(a.x, a.y + h, a.z, b.x, b.y + h, b.z)) return true;
      const via = (x, z) => s.sees(a.x, top, a.z, x, top, z) && s.sees(x, top, z, b.x, top, b.z);
      if (via((a.x + b.x) / 2, (a.z + b.z) / 2) || via(a.x, b.z) || via(b.x, a.z)) return true;
      const k = 0.4 + d * 0.3, nx = (-(b.z - a.z) / (d || 1)) * k, nz = ((b.x - a.x) / (d || 1)) * k, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
      return via(mx + nx, mz + nz) || via(mx - nx, mz - nz);
    },

    // ---- bodies ------------------------------------------------------------------------------------------------
    /** Put a cat somewhere. Its player follows as soon as the private view arrives. look: turn the camera too */
    warp(cat, x, y, z, yaw = cat.body.yaw, look = 0) {
      cat.warp = [++g.s.warps, cm(x), cm(y + 0.0049), cm(z), Math.round(yaw * 1000) / 1000, look ? 1 : 0];
      Object.assign(cat.body, { x: cat.warp[1], y: cat.warp[2], z: cat.warp[3], yaw: cat.warp[4], vx: 0, vy: 0, vz: 0, ground: true, flap: false, air: 0, want: 0 });
      if (look) cat.lookYaw = cat.warp[4];
      cat.safe = [cat.warp[1], cat.warp[2], cat.warp[3]];
      cat.room = 2;
      cat.roomAt = cat.posedAt = g.time;
    },
    /** Fastest this cat may be right now, m/s */
    top(cat) {
      if (cat.role === 'ghost') return 22;
      const tail = g.r.tail?.seat === cat.seat ? TAIL.speed : 1;
      if (cat.role === 'patrol') return CATS.patrol.run;
      if (cat.kind < 0) return Math.max(CATS.hider.run, HIDER.burst.speed) * tail;
      return KINDS[cat.kind].run * tail * (g.time < cat.boltUntil + 500 ? HIDER.bolt.boost : 1);
    },
    /** Movement numbers for bodies the host drives */
    tuning(cat) {
      const tail = g.r.tail?.seat === cat.seat ? TAIL.speed : 1, slow = g.time < cat.slowUntil ? HIDER.hairball.slow : 1;
      const t = tuning(cat.role === 'patrol' ? 'patrol' : 'hider', cat.kind, tail * slow * (cat.kind >= 0 && g.time < cat.boltUntil ? HIDER.bolt.boost : 1));
      if (cat.role === 'patrol' && g.time < cat.lastShot + PATROL.firing.seconds * 1000) t.run = t.walk = Math.min(t.run, PATROL.firing.speed);
      t.skip = cat.mover >= 0 ? MOVER + cat.mover : undefined;
      if (cat.dry < HIDER.burst.dry) t.wings = false;
      return t;
    },
    maxDry: (cat) => (cat.role === 'patrol' ? CATS.patrol.dry : (cat.kind >= 0 ? KINDS[cat.kind].dry : CATS.hider.dry) * (perkOf(cat).dry ?? 1)),

    // ---- disguises ---------------------------------------------------------------------------------------------
    /** Innocent, mover or nothing: { kind, color, x, y, z, yaw, h } */
    thing(id) {
      const i = g.space.props.get(id);
      if (!i) return null;
      const color = id >= MOVER ? g.r.movers.get(id - MOVER)?.color : g.props[id].color;
      return { id, kind: i.ref.index, color: color ?? 0, x: i.x, y: i.y, z: i.z, yaw: i.yaw, h: i.h };
    },
    addMover(o) {
      const { movers } = g.r;
      if (movers.size >= MAX_MOVERS) {
        const old = [...movers.values()].filter((m) => m.owner < 0).sort((a, b) => a.born - b.born)[0];
        if (!old) return null;
        g.dropMover(old);
      }
      // Random numbers, so an id says nothing about who is behind it.
      const free = [];
      for (let id = 0; id < MAX_MOVERS; id++) if (!movers.has(id)) free.push(id);
      const fresh = free.filter((id) => g.time - (freed.get(id) ?? -1e9) > 1500), id = g.rng.pick(fresh.length ? fresh : free);
      const m = { id, owner: -1, decoy: false, by: -1, kind: 0, color: 0, x: 0, y: 0, z: 0, yaw: 0, locked: false, act: 'still', carrier: -1, off: null, wetUntil: 0, whistleAt: 0, born: Math.round(g.time), ...o };
      movers.set(id, m);
      g.space.put(MOVER + id, m.kind, m.x, m.y, m.z, m.yaw);
      return m;
    },
    dropMover(m) {
      g.loosen(m);
      g.r.movers.delete(m.id);
      g.space.take(MOVER + m.id);
      freed.set(m.id, g.time);
    },
    /** Furniture follows its cat */
    sync(cat) {
      const m = g.r.movers.get(cat.mover);
      if (!m) return;
      const b = cat.body, i = g.space.props.get(MOVER + m.id);
      [m.x, m.y, m.z, m.yaw, m.kind, m.color, m.locked] = [b.x, b.y, b.z, b.yaw, cat.kind, cat.color, cat.locked];
      if (!i || i.ref.index !== m.kind || Math.abs(i.x - m.x) + Math.abs(i.z - m.z) + Math.abs(i.y - m.y) > 0.002 || Math.abs(i.yaw - m.yaw) > 0.002) g.space.put(MOVER + m.id, m.kind, m.x, m.y, m.z, m.yaw);
    },
    /** Whoever stood on this mover falls. thrown = metres */
    loosen(m) {
      for (const rider of g.r.movers.values()) {
        if (rider.carrier !== m.id) continue;
        rider.carrier = -1;
        rider.off = null;
        const cat = rider.owner >= 0 ? g.cat(rider.owner) : null;
        if (cat) {
          g.unlock(cat);
          g.warp(cat, rider.x, rider.y, rider.z, rider.yaw);
          cat.body.ground = false;
        } else {
          const s = g.space.support(rider.x, rider.z, rider.y, 0.05, { skip: new Set([MOVER + rider.id, MOVER + m.id]) });
          if (s) rider.y = s.y;
          g.space.put(MOVER + rider.id, rider.kind, rider.x, rider.y, rider.z, rider.yaw);
        }
      }
    },
    /** Ends a lock and keeps its story for the Reveal */
    unlock(cat) {
      if (!cat.locked) return;
      cat.locked = false;
      const m = g.r.movers.get(cat.mover);
      if (m) {
        m.locked = false;
        m.carrier = -1;
        m.off = null;
      }
      g.closeStory(cat);
    },
    closeStory(cat) {
      const l = cat.lock;
      cat.lock = null;
      if (!l) return;
      const secs = (g.time - l.since) / 1000;
      cat.stats.longestLock = Math.max(cat.stats.longestLock, Math.round(secs));
      l.secs = secs;
      if (!cat.story || storyScore(l) > storyScore(cat.story)) cat.story = l;
    },
    /** A cat without disguise again */
    undress(cat) {
      const m = g.r.movers.get(cat.mover);
      g.unlock(cat);
      if (m) g.dropMover(m);
      cat.mover = cat.kind = -1;
    },
    /** Score only counts what a player earned in this round, and a round never goes below zero */
    points(cat, n) {
      if (!isYard(g.r)) cat.gain = Math.max(0, cat.gain + n);
    },
    /** Brave play pays: every 20 nerve gives tools back */
    nerve(cat, n, why) {
      if (cat.out || cat.role !== 'hider' || !isLive(g.r) || n <= 0) return;
      cat.nerve += n;
      if (why) g.send(cat, 'you.nerve', { n, why });
      while (cat.nerve >= (cat.refills + 1) * 20) {
        cat.refills++;
        cat.left.decoy = Math.min(3, cat.left.decoy + 1);
        cat.left.become = Math.min(g.swaps(cat), cat.left.become + 1);
        cat.at.hairball = Math.min(cat.at.hairball, g.time);
        g.send(cat, 'you.nerve', { n: 0, why: 'refill' });
      }
    },
    swaps: (cat) => perkOf(cat).charges ?? HIDER.become.charges,
    perkOf,
    /** One innocent stands somewhere else now, for the rest of the round. null = broken */
    displace(id, pose) {
      const { moved } = g.r;
      if (pose && !moved.has(id) && moved.size >= 60) pose = null;
      if (pose) {
        const p = { x: cm(pose.x), y: Math.round(pose.y * 1000) / 1000, z: cm(pose.z), yaw: Math.round(pose.yaw * 1000) / 1000 };
        moved.set(id, p);
        g.space.put(id, g.props[id].kind, p.x, p.y, p.z, p.yaw);
      } else {
        moved.set(id, 0);
        g.space.take(id);
      }
    },
    /** Does anything stand on this prop? */
    loaded(id) {
      const i = g.space.props.get(id);
      let busy = false;
      if (i) g.space.around(i.x, i.z, Math.max(i.w, i.d) / 2, (o) => void (o.id !== id && Math.abs(o.y - i.y - i.h) < 0.06 && (busy = true)));
      return busy;
    },
  };

  function perkOf(cat) {
    const perk = PERKS[cat.perk];
    return cat.role !== 'patrol' && perk && offered(PERKS).includes(perk) ? perk : {};
  }
  function build() {
    const r = g.r, f = furnished(worlds[r.world] ?? worlds[playable[0]], r.seed, r.open);
    g.world = f.world;
    g.layout = f.world.layout;
    g.space = f.space;
    g.props = f.props;
    g.built = r;
    g.history = createHistory({ keepMs: 500 });
    clutter = null;
    freed = new Map();
    for (const [id, p] of r.moved) p ? g.space.put(id, g.props[id].kind, p.x, p.y, p.z, p.yaw) : g.space.take(id);
    for (const m of r.movers.values()) g.space.put(MOVER + m.id, m.kind, m.x, m.y, m.z, m.yaw);
  }
  return g;
}

/** How good a hiding place is as a story */
export const storyScore = (l) => sum(l.walked) * 2 + sum(l.looked) + (l.secs ?? 0) / 25;
export const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
/** Looks for bots, and a check for everybody else's */
export function botLooks(seat, salt) {
  const rng = createRng(hash('looks', seat, salt));
  return LOOK_KEYS.map((key) => (key === 'title' ? NO_TITLE : key === 'taunt' ? rng.int(0, 3) : key === 'coat' ? rng.int(0, 6) : rng.int(0, Math.min(3, LOOK_LISTS[key].length - 1))));
}
export const cleanLooks = (looks) => LOOK_KEYS.map((key, i) => (key === 'title' && !LOOK_LISTS.title[looks[i]] ? NO_TITLE : clamp(Math.floor(looks[i]) || 0, 0, LOOK_LISTS[key].length - 1)));
/** In a looks array: nobody has earned a title yet */
export const NO_TITLE = 63;
export const tauntOf = (g, seat) => clamp(g.s.looks[seat]?.[6] ?? 3, 0, TAUNTS.length - 1);
export { TIMES };
