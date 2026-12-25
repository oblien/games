// Special arrows and ultimates. Built from a few blocks: blast (combat.js), zone, mover, status, swap.
// Numbers and texts live in data/heroes.js, what others see is drawn from events, zones and movers (protocol.js ZONES and MOVERS).
//
// Rules for all of them: mates are never hurt. Protected archers are not touched, a roll in time saves (areaHit), nobody is hurt by an area that did not
// show itself for half a second. Hats keep their number: whatever carries hats keeps them in mover.hats, hatError() counts them there.
import { ACT, CFG, FLAG } from '../config.js';
import { SPECIAL, ULTIMATE } from '../data/heroes.js';
import { clamp, clampInside, enterCylinder, floorAt, inside, pushOut, sight, sweep } from './collide.js';
import { areaHit, blast, canBeHit, emit, enemies, has, heal, hurt, ownPose, pushArcher, r2, rolling, setStatus, warpArcher } from './combat.js';
import { grab, popHats, scatter, shiftHat, takeHats, towerHeight } from './hats.js';
import { moveBody, newBody, placeBody } from './move.js';

const RAD = Math.PI / 180;
const turn = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/**
 * A patch on the ground, public in shared.zones. Movement effects are applied by everybody to himself (move.js groundOf), damage by the host.
 * `tick` in extra is private: it stays on the host.
 * @returns {import('../types.js').Zone}
 */
export function addZone(w, k, x, y, z, r, seconds, by, extra = {}) {
  const zone = { id: freeId(w), k, x: r2(x), y: r2(Math.max(0, y)), z: r2(z), r, from: Math.round(w.time + (extra.warn ?? 0) * 1000), until: Math.round(w.time + ((extra.warn ?? 0) + seconds) * 1000), by: by?.slot ?? 15, team: by?.team ?? null, ...extra };
  w.zones.push(zone);
  // Too many: the oldest patch of a special arrow goes first, a running ultimate stays.
  if (w.zones.length > 14) w.zones.splice(Math.max(0, w.zones.findIndex((z) => SPECIAL[z.k])), 1);
  return zone;
}
/** Small numbers for the wire, never one that is still in use: a straw man may stand there for the whole round. */
function freeId(w) {
  for (let i = 0; i < 60; i++) {
    const id = (w.nextId = (w.nextId % 60) + 1);
    if (!w.movers.some((m) => m.id === id) && !w.zones.some((z) => z.id === id)) return id;
  }
  return w.nextId;
}
/**
 * Something that travels or can be hit without being an archer, public in every snapshot (MOVERS in protocol.js). Also for modes.
 * born: when it came. Remove it by filtering w.movers, but give its hats away first.
 * @returns {import('../types.js').Mover}
 */
export function addMover(w, k, by, x, y, z, extra = {}) {
  const m = { id: freeId(w), k, by: by?.slot ?? 15, team: by?.team ?? null, x, y, z, yaw: 0, n: 0, born: w.time, past: [], ...extra };
  w.movers.push(m);
  return m;
}
const removeMover = (w, m) => {
  m.gone = true;
  w.movers = w.movers.filter((o) => o !== m);
};
const foeOf = (w, m, a) => a.slot !== m.by && (m.team === null || m.team !== a.team);
const direction = (ar) => {
  const d = Math.hypot(ar.vx, ar.vz) || 1;
  return [ar.vx / d, ar.vz / d];
};

/** The nearest place where a body fits: never inside a wall, never outside a walled arena. Over the river is allowed, that is the joke. */
export function freeSpot(w, p) {
  const q = { x: p.x, y: p.y, z: p.z };
  for (let i = 0; i < 5; i++) if (!pushOut(w.map, w.cut, q) && !(w.map.edge === 'wall' && clampInside(w.map, w.cut, q))) break;
  return q;
}
/** Height of the ground under a point, 0 over the void. */
const ground = (w, x, z, y) => Math.max(0, floorAt(w.map, w.cut, x, z, y));
/** Where an arrow ended, a little back along its way so that the point is in front of the wall and not in it. */
function landing(w, ar, back = 0.35) {
  const [x, z] = direction(ar), steep = Math.min(1, Math.hypot(ar.vx, ar.vz) / (Math.abs(ar.vy) + 1e-6));
  const p = freeSpot(w, { x: ar.x - x * back * steep, y: ar.y, z: ar.z - z * back * steep });
  p.y = ground(w, p.x, p.z, ar.y);
  return p;
}
const met = { solid: -1, nx: 0, ny: 1, nz: 0 };
/** Where the aim meets the ground: at the foot of a wall, on top of whatever it hits from above, at most `reach` metres away, always inside the arena. */
export function aimPoint(w, ar, reach, near = 0) {
  const v = Math.hypot(ar.vx, ar.vy, ar.vz) || 1, dx = ar.vx / v, dy = ar.vy / v, dz = ar.vz / v, far = reach / Math.max(0.25, Math.hypot(dx, dz));
  const k = sweep(w.map, w.cut, ar.x, ar.y, ar.z, ar.x + dx * far, ar.y + dy * far, ar.z + dz * far, met), way = Math.max(near, far * Math.min(1, k));
  const p = { x: ar.x + dx * way, y: Math.max(0, ar.y + dy * way), z: ar.z + dz * way };
  if (k <= 1 && met.ny < 0.5) (p.x += met.nx * 0.6), (p.z += met.nz * 0.6);
  clampInside(w.map, w.cut, p, 0.8);
  p.y = ground(w, p.x, p.z, p.y);
  return p;
}

// ---- special arrows ------------------------------------------------------------------------------------------------

/**
 * hit(w, victim, by, arrow, info): instead of the normal damage and push. info goes into hurt().
 * land(w, by, arrow, victim|null): after a hit, or where the arrow stuck.
 */
export const SPECIALS = {
  gust: {
    hit: (w, a, by, ar, info) => hurt(w, a, SPECIAL.gust.damage, info),
    land(w, by, ar) {
      const s = SPECIAL.gust;
      blast(w, { x: ar.x, y: ar.y, z: ar.z, by, radius: s.radius, damage: s.damage, push: s.push, lift: s.lift, kind: 'gust' });
      for (const h of w.loose) {
        const d = Math.hypot(h.x - ar.x, h.z - ar.z);
        if (d > s.hatRadius || !by) continue;
        const to = Math.hypot(by.x - h.x, by.z - h.z) || 1, k = Math.min(s.hatPull, to) / to;
        shiftHat(w, h, h.x + (by.x - h.x) * k, h.z + (by.z - h.z) * k);
      }
    },
  },
  boom: {
    hit() {},
    land(w, by, ar) {
      const s = SPECIAL.boom;
      blast(w, { x: ar.x, y: ar.y, z: ar.z, by, radius: s.radius, damage: s.damage, edge: s.edge, push: s.push, lift: s.lift, self: s.self, selfPush: s.selfPush, kind: 'boom' });
    },
  },
  bramble: {
    hit(w, a, by, ar, info) {
      const s = SPECIAL.bramble;
      setStatus(w, a, 'rooted', s.root);
      hurt(w, a, s.damage, info);
    },
    land(w, by, ar) {
      const s = SPECIAL.bramble, p = landing(w, ar);
      addZone(w, 'bramble', p.x, p.y, p.z, s.radius, s.time, by, { slow: s.slow });
    },
  },
  ice: {
    hit(w, a, by, ar, info) {
      const s = SPECIAL.ice, [x, z] = direction(ar);
      pushArcher(w, a, x * s.push, 0, z * s.push, 'ice');
      hurt(w, a, s.damage, info);
    },
    land(w, by, ar) {
      const s = SPECIAL.ice, p = landing(w, ar);
      addZone(w, 'ice', p.x, p.y, p.z, s.radius, s.time, by, { grip: s.grip });
    },
  },
  flare: {
    land(w, by, ar) {
      const s = SPECIAL.flare;
      addZone(w, 'flare', ar.x, ar.y, ar.z, s.radius, s.time, by);
    },
  },
  /** Trade places. A rival takes a scratch, a mate only the surprise. If the scratch was his last, Hawk still gets the place, hats included. */
  swap: {
    hit(w, a, by, ar, info) {
      const foe = !by || enemies(w, by, a), can = by && by.alive && !by.out && !by.ball;
      const here = can && { x: by.x, y: by.y, z: by.z }, there = { x: a.x, y: a.y, z: a.z };
      if (foe) hurt(w, a, SPECIAL.swap.damage, info);
      if (!can) return;
      teleport(w, by, there);
      if (!a.alive) return;
      teleport(w, a, here);
      if (foe) a.lastBy = { slot: by.slot, at: w.time }; // a fall that follows was Hawk's idea
    },
    land(w, by, ar, victim) {
      if (!victim && by?.alive && !by.out && !by.ball) teleport(w, by, landing(w, ar, CFG.BODY_R + 0.05));
    },
  },
  /** The victim crackles, then the lightning finds him and every mate who did not run away from him. */
  rod: {
    hit(w, a, by, ar, info) {
      const s = SPECIAL.rod;
      hurt(w, a, 0, info);
      if (!a.alive) return;
      setStatus(w, a, 'crackle', s.fuse);
      w.zones = w.zones.filter((z) => z.k !== 'rod' || z.on !== a.slot);
      addZone(w, 'rod', a.x, a.y, a.z, s.radius, s.fuse, by, { on: a.slot });
    },
  },
  magnet: {
    hit(w, a, by, ar, info) {
      popHats(w, a, { n: SPECIAL.magnet.hats, why: 'magnet', by, to: pile(w, ar, a) });
      hurt(w, a, SPECIAL.magnet.damage, info);
    },
    land(w, by, ar, victim) {
      const s = SPECIAL.magnet, p = pile(w, ar, victim);
      emit(w, 'blast', { x: r2(p.x), y: r2(ground(w, p.x, p.z, 1)), z: r2(p.z), r: s.radius, k: 'magnet', i: by?.slot ?? -1 });
      let n = 0;
      for (const h of w.loose) {
        if (Math.hypot(h.x - p.x, h.z - p.z) > s.radius) continue;
        const far = 0.3 * Math.sqrt(n), angle = n++ * 2.4;
        shiftHat(w, h, p.x + Math.cos(angle) * far, p.z + Math.sin(angle) * far);
        h.until = Math.max(h.until, w.time + 5000); // worth the walk
        if (victim) (h.from = victim.slot), (h.wait = Math.max(h.wait, w.time + CFG.HAT.LOSER_WAIT * 1000));
      }
    },
  },
};
/** The pile of a magnet: beside the victim on the side of the shooter, out of his reach. Otherwise in front of what was hit. */
function pile(w, ar, victim) {
  const [x, z] = direction(ar), from = victim ?? ar, back = victim ? CFG.HAT.REACH + 0.8 : 0.7;
  const p = freeSpot(w, { x: from.x - x * back, y: 0, z: from.z - z * back });
  clampInside(w.map, w.cut, p, 0.6);
  return p;
}
function teleport(w, a, to) {
  const p = freeSpot(w, to);
  warpArcher(w, a, p.x, p.y, p.z, 'swap');
}

// ---- ultimates -----------------------------------------------------------------------------------------------------

/** cast(w, a, arrow, claim): the ultimate leaves the bow. arrow has the start point and velocity and is not flying by itself. */
export const ULTS = {
  falcon: {
    cast(w, a, ar) {
      const [dx, dz] = direction(ar), flat = Math.hypot(ar.vx, ar.vz) || 1;
      addMover(w, 'falcon', a, ar.x, ar.y + 0.3, ar.z, { yaw: Math.atan2(dz, dx), dx, dz, y0: ar.y + 0.3, rise: clamp(ar.vy / flat, -1, 1), way: 0, phase: 'out', prey: -1, missed: [], hats: [] });
    },
  },
  dragon: {
    cast(w, a, ar) {
      const p = aimPoint(w, ar, 50);
      addZone(w, 'dragon', p.x, p.y, p.z, ULTIMATE.dragon.radius, ULTIMATE.dragon.warn, a);
    },
  },
  sunbeam: {
    cast(w, a, ar, claim) {
      const u = ULTIMATE.sunbeam;
      setStatus(w, a, 'slowed', u.warn);
      // lag: how old the picture is that she aims at. The beam is tested against that same picture when it fires.
      const zone = addZone(w, 'beam', ar.x, ar.y, ar.z, u.radius, BURN, a, { warn: u.warn, tick: { yaw: claim.a, pitch: claim.p, lag: ar.lag, next: 0, fired: false } });
      aimBeam(zone, a);
    },
  },
  monkey: {
    cast(w, a) {
      const u = ULTIMATE.monkey;
      emit(w, 'blast', { x: r2(a.x), y: r2(a.y + 1), z: r2(a.z), r: 1.6, k: 'puff', i: a.slot });
      for (let i = 0; i < u.fakes; i++) {
        const side = a.yaw + (i % 2 ? -1 : 1) * 1.9, p = freeSpot(w, { x: a.x + Math.cos(side) * 0.6, y: a.y, z: a.z + Math.sin(side) * 0.6 });
        const body = placeBody(newBody(), p.x, p.y, p.z, a.yaw);
        addMover(w, 'fake', a, p.x, p.y, p.z, { yaw: a.yaw, body, until: w.time + u.time * 1000, side, next: w.time + 350 + 250 * i, shootAt: w.time + 500 + 400 * i, draw: 0, foe: -1 });
      }
    },
  },
  hedge: {
    cast(w, a, ar) {
      const u = ULTIMATE.hedge, p = aimPoint(w, ar, 12, 3), yaw = Math.atan2(ar.vz, ar.vx) + Math.PI / 2;
      addZone(w, 'hedge', p.x, p.y, p.z, u.width / 2, u.time, a, { warn: u.warn, yaw: r2(yaw), w: u.width, h: u.height, d: u.thick, hp: 1, tick: { hp: u.health } });
    },
  },
  snowball: {
    cast(w, a, ar) {
      const [dx, dz] = direction(ar), u = ULTIMATE.snowball, p = freeSpot(w, { x: a.x + dx * 1.9, y: a.y, z: a.z + dz * 1.9 });
      addMover(w, 'snowball', a, p.x, a.y, p.z, { yaw: Math.atan2(dz, dx), dx, dz, vy: 0, way: 0, stuck: 0, riders: [], asked: {}, hp: u.health, hpMax: u.health });
    },
  },
  cloud: {
    cast(w, a, ar) {
      const u = ULTIMATE.cloud, p = aimPoint(w, ar, 45);
      addZone(w, 'cloud', p.x, p.y, p.z, u.radius, u.time, a, { warn: u.warn, tick: { next: 0 } });
    },
  },
  rift: {
    cast(w, a, ar) {
      const u = ULTIMATE.rift, p = aimPoint(w, ar, 45);
      addZone(w, 'rift', p.x, p.y, p.z, u.radius, u.time, a, { warn: u.warn, pull: u.pull });
    },
  },
};
/** Seconds the sunbeam stays visible after it fired. */
const BURN = 0.4;

// ---- zones, once per step ------------------------------------------------------------------------------------------

/** Every so many ms the same thing happens to an archer in a zone. */
function every(w, z, a, ms) {
  const at = (z.tick ??= {});
  if (w.time < (at[a.slot] ?? 0)) return false;
  at[a.slot] = w.time + ms;
  return true;
}
/** in(w, zone, archer, foe): for everybody inside while it is active. step(w, zone, dt): every step from the beginning, return true to end it early. end(w, zone): when its time is over. */
const ZONE = {
  flare: { in: (w, z, a, foe) => foe && setStatus(w, a, 'revealed', 0.3) },
  bramble: {
    in(w, z, a, foe) {
      if (foe && Math.abs(a.y - z.y) < 1 && every(w, z, a, 500)) hurt(w, a, SPECIAL.bramble.dps / 2, { by: w.archers[z.by] ?? null, kind: 'bramble', oy: 0.3 });
    },
  },
  rod: {
    step: (w, z) => !w.archers[z.on]?.alive, // defeated in the meantime: nobody left to strike
    end(w, z) {
      const s = SPECIAL.rod, on = w.archers[z.on], by = w.archers[z.by] ?? null;
      if (!on?.alive || on.out) return;
      emit(w, 'blast', { x: r2(on.x), y: r2(on.y), z: r2(on.z), r: s.radius, k: 'bolt', i: by?.slot ?? -1 });
      for (const a of w.archers) {
        const him = a === on;
        if (!him && (Math.hypot(a.x - on.x, a.y - on.y, a.z - on.z) > s.radius || (by && !enemies(w, by, a)))) continue;
        areaHit(w, a, by, () => {
          popHats(w, a, { n: s.hats, why: 'rod', by });
          hurt(w, a, him ? s.damage : s.splash, { by, kind: 'rod', oy: 1.8 });
        });
      }
    },
  },
  dragon: {
    end(w, z) {
      const u = ULTIMATE.dragon;
      blast(w, { x: z.x, y: z.y, z: z.z, by: w.archers[z.by] ?? null, radius: u.radius, damage: u.damage, edge: u.edge, push: 4, lift: u.lift, kind: 'dragon' });
    },
  },
  beam: {
    step(w, z, dt) {
      const a = w.archers[z.by], t = z.tick, u = ULTIMATE.sunbeam;
      if (t.fired) return false;
      if (!a?.alive || a.out || a.ball) return true;
      const most = u.turn * RAD * dt;
      t.yaw += clamp(turn(t.yaw, a.yaw), -most, most);
      t.pitch += clamp(a.pitch - t.pitch, -most, most);
      if (w.time < z.from) {
        if (w.time >= t.next) (t.next = w.time + 95), aimBeam(z, a);
      } else if (a.trusted || a.seen >= z.from || w.time >= z.from + CFG.FAIR.VERDICT_WAIT) fireBeam(w, z, a);
      return false;
    },
  },
  hedge: {
    in: null,
    step(w, z) {
      if (w.time < z.from) return false;
      const u = ULTIMATE.hedge, by = w.archers[z.by];
      for (const a of w.archers) {
        if (!a.alive || a.out || a.ball || (a !== by && (z.team === null || a.team !== z.team)) || a.hp >= w.rules.hp) continue;
        if (Math.abs(a.y - z.y) < 2 && fromHedge(z, a.x, a.z) < u.healRadius && every(w, z, a, 500)) heal(w, a, u.heal / 2);
      }
      return false;
    },
  },
  cloud: {
    step(w, z) {
      const u = ULTIMATE.cloud, t = z.tick, by = w.archers[z.by] ?? null;
      if (w.time < z.from || w.time < t.next) return false;
      let best = null;
      for (const a of w.archers) {
        if ((by && !enemies(w, by, a)) || !canBeHit(w, a) || has(w, a, 'hidden') || Math.hypot(a.x - z.x, a.z - z.z) > z.r) continue;
        if (!best || a.hats.length > best.hats.length || (a.hats.length === best.hats.length && a.hitAt < best.hitAt)) best = a;
      }
      if (!best) return false;
      t.next = w.time + u.every * 1000;
      const a = best;
      emit(w, 'blast', { x: r2(a.x), y: r2(a.y), z: r2(a.z), r: 1.2, k: 'bolt', i: z.by });
      areaHit(w, a, by, () => hurt(w, a, u.damage, { by, kind: 'cloud', oy: 1.8 }));
      return false;
    },
  },
  rift: {
    // The pull itself happens on every page (move.js groundOf). Here it only gets permission to be faster than legs.
    in: (w, z, a, foe, dt) => foe && (a.extra += z.pull * dt * 1.4),
    end(w, z) {
      const u = ULTIMATE.rift;
      blast(w, { x: z.x, y: z.y + 0.9, z: z.z, by: w.archers[z.by] ?? null, radius: u.core, damage: u.damage, push: 3, lift: 6, kind: 'rift' });
    },
  },
};

/** The line of a beam as everybody draws it, following the bow. */
function aimBeam(z, a) {
  const { yaw, pitch } = z.tick, c = Math.cos(pitch), u = ULTIMATE.sunbeam;
  z.x = r2(a.x + Math.cos(yaw) * CFG.BOW_OUT);
  z.y = r2(a.y + CFG.BOW_Y);
  z.z = r2(a.z + Math.sin(yaw) * CFG.BOW_OUT);
  z.ex = r2(z.x + Math.cos(yaw) * c * u.length);
  z.ey = r2(z.y + Math.sin(pitch) * u.length);
  z.ez = r2(z.z + Math.sin(yaw) * c * u.length);
}
/** Through walls and people, against the picture the shooter had. */
function fireBeam(w, z, a) {
  const t = z.tick, u = ULTIMATE.sunbeam, own = a.trusted ? null : ownPose(a, z.from);
  t.fired = true;
  if (own?.yaw !== undefined) {
    // Her own page knows better where she pointed at that moment, as long as it fits to what the host followed.
    t.yaw += clamp(turn(t.yaw, own.yaw), -0.07, 0.07);
    t.pitch += clamp(own.pitch - t.pitch, -0.07, 0.07);
  }
  aimBeam(z, own ?? a);
  z.until = Math.max(z.until, Math.round(w.time + BURN * 1000));
  emit(w, 'blast', { x: z.x, y: z.y, z: z.z, r: u.radius, k: 'sunbeam', i: a.slot });
  const dx = z.ex - z.x, dy = z.ey - z.y, dz = z.ez - z.z;
  for (const v of w.archers) {
    if (!enemies(w, a, v) || !canBeHit(w, v)) continue;
    const p = seenAt(v.past, z.from - t.lag) ?? v, ox = z.x - p.x, oy = z.y - p.y, oz = z.z - p.z, count = Math.min(p.n ?? v.hats.length, v.hats.length);
    const body = enterCylinder(ox, oy, oz, dx, dy, dz, CFG.BODY_R + u.radius, -0.1, CFG.BODY_H + 0.1);
    if (body <= 1) {
      const at = oy + dy * body, head = at > CFG.HEAD_Y;
      const apply = () => {
        if (head) popHats(w, v, { n: 1, why: 'head', by: a });
        hurt(w, v, head ? u.head : u.damage, { by: a, kind: 'sunbeam', head, ox: ox + dx * body, oy: at, oz: oz + dz * body, dist: body * u.length });
      };
      if (p.dodge) emit(w, 'dodge', { i: v.slot, by: a.slot, a: 0 });
      else areaHit(w, v, a, apply);
      continue;
    }
    const hats = count ? enterCylinder(ox, oy, oz, dx, dy, dz, CFG.HAT.RADIUS + u.radius, CFG.BODY_H, CFG.BODY_H + towerHeight(count)) : 2;
    if (hats <= 1) popHats(w, v, { from: clamp(Math.floor((oy + dy * hats - CFG.BODY_H) / CFG.HAT.SIZE), 0, count - 1), why: 'tower', by: a });
  }
}

/** Metres from the middle line of a hedge. */
function fromHedge(z, x, zz) {
  const c = Math.cos(z.yaw), s = Math.sin(z.yaw), dx = x - z.x, dz = zz - z.z, along = clamp(dx * c + dz * s, -z.w / 2, z.w / 2);
  return Math.hypot(dx - along * c, dz - along * s);
}
/**
 * First point of a flight inside a hedge as a fraction of the way, 2 when it passes. Also used on pages, for arrows that have not been judged yet.
 * @param {import('../types.js').Zone} z
 */
export function hedgeEntry(z, ax, ay, az, bx, by, bz) {
  const c = Math.cos(z.yaw), s = Math.sin(z.yaw);
  const o = [(ax - z.x) * c + (az - z.z) * s, ay - z.y, -(ax - z.x) * s + (az - z.z) * c], d = [(bx - ax) * c + (bz - az) * s, by - ay, -(bx - ax) * s + (bz - az) * c];
  const lo = [-z.w / 2, -0.2, -z.d / 2], hi = [z.w / 2, z.h, z.d / 2];
  let enter = 0, exit = 1;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) {
      if (o[i] < lo[i] || o[i] > hi[i]) return 2;
      continue;
    }
    const p = (lo[i] - o[i]) / d[i], q = (hi[i] - o[i]) / d[i];
    enter = Math.max(enter, Math.min(p, q));
    exit = Math.min(exit, Math.max(p, q));
  }
  return enter <= exit ? enter : 2;
}

// ---- movers, once per step -----------------------------------------------------------------------------------------

const MOVER = {
  falcon: stepFalcon,
  snowball: stepSnowball,
  fake: stepFake,
  peel: (w, m) => w.time >= m.until && removeMover(w, m),
};
const roof = (w, x, z) => Math.max(0, floorAt(w.map, w.cut, x, z, 60));

/** Out along the aim, over walls, down on the first rival it passes, home with up to three of his hats. */
function stepFalcon(w, m, dt) {
  const u = ULTIMATE.falcon, fox = w.archers[m.by], age = (w.time - m.born) / 1000, x = m.x, z = m.z;
  if (m.phase === 'out') {
    const v = age < u.warn ? 5 + (u.speed - 5) * (age / u.warn) ** 2 : u.speed;
    m.x += m.dx * v * dt;
    m.z += m.dz * v * dt;
    m.way += v * dt;
    const want = Math.min(11, Math.max(roof(w, m.x, m.z) + 1.7, roof(w, m.x + m.dx * 2.5, m.z + m.dz * 2.5) + 1.7, m.y0 + m.rise * m.way));
    m.y += (want - m.y) * Math.min(1, dt * (want > m.y ? 14 : 6));
    if (age >= u.warn) {
      let near = u.grab;
      for (const a of w.archers) {
        if (!foeOf(w, m, a) || !canBeHit(w, a) || has(w, a, 'hidden') || m.missed.includes(a.slot)) continue;
        const d = Math.hypot(a.x - m.x, a.z - m.z);
        if (d < near) (near = d), (m.prey = a.slot);
      }
      if (m.prey >= 0) {
        const a = w.archers[m.prey];
        m.phase = 'dive';
        areaHit(w, a, fox, () => clutch(w, m, a, fox), () => (m.missed.push(a.slot), (m.prey = -1), m.gone || (m.phase = 'out')));
      }
    }
    if (m.phase === 'out' && (m.way >= u.length || !inside(w.map, 0, m.x, m.z, w.map.edge === 'wall' ? -3 : -14))) return fly(w, m);
  } else if (m.phase === 'dive') {
    // Claws out over his head while his own page is asked.
    const a = w.archers[m.prey], k = Math.min(1, dt * 16);
    m.x += (a.x - m.x) * k;
    m.y += (a.y + CFG.BODY_H + towerHeight(a.hats.length) * 0.7 - m.y) * k;
    m.z += (a.z - m.z) * k;
  } else {
    m.t += dt / u.back;
    const k = Math.min(1, m.t), e = k * k * (3 - 2 * k), home = fox?.alive && !fox.out ? fox : m.start;
    m.x = m.start.x + (home.x - m.start.x) * e;
    m.z = m.start.z + (home.z - m.start.z) * e;
    m.y = m.start.y + ((home.y ?? 0) + 2.3 - m.start.y) * e + Math.sin(k * Math.PI) * 4;
    if (!(fox?.alive && !fox.out) && k > 0.25) return drop(w, m, null);
    if (k >= 1) {
      for (const h of m.hats.splice(0)) fox.hats.length < w.rules.maxHats ? grab(w, fox, h) : scatter(w, fox, [h]);
      return fly(w, m);
    }
  }
  if (Math.hypot(m.x - x, m.z - z) > 0.02) m.yaw = Math.atan2(m.z - z, m.x - x);
}
function clutch(w, m, a, fox) {
  if (m.gone) return;
  const u = ULTIMATE.falcon;
  m.hats.push(...takeHats(w, a, { n: u.hats, why: 'falcon', by: fox }));
  m.n = m.hats.length;
  m.phase = 'back';
  m.t = 0;
  m.start = { x: a.x, y: a.y + 2.4, z: a.z };
  emit(w, 'blast', { x: r2(a.x), y: r2(a.y + 2), z: r2(a.z), r: 1, k: 'falcon', i: m.by });
  hurt(w, a, u.damage, { by: fox, kind: 'falcon', oy: 1.8 });
}
/** The bird is gone, its hats fall where it was. */
function drop(w, m, by) {
  const hats = m.hats.splice(0);
  if (hats.length) {
    const p = freeSpot(w, { x: m.x, y: 0, z: m.z });
    scatter(w, null, hats, p);
    if (by) by.c.popped += hats.length;
  }
  emit(w, 'blast', { x: r2(m.x), y: r2(m.y), z: r2(m.z), r: 1, k: 'feathers', i: by?.slot ?? -1 });
  removeMover(w, m);
}
function fly(w, m) {
  emit(w, 'blast', { x: r2(m.x), y: r2(m.y), z: r2(m.z), r: 0.5, k: 'feathers', i: -1 });
  removeMover(w, m);
}

/** Half a second to form, then it rolls: over low walls, along tall ones, over the rim of the Aqueduct if somebody aims it there. */
function stepSnowball(w, m, dt) {
  const u = ULTIMATE.snowball, by = w.archers[m.by] ?? null, forming = w.time - m.born < u.warn * 1000;
  if (!forming) {
    const way = u.speed * dt, q = { x: m.x + m.dx * way, y: m.y + 0.9, z: m.z + m.dz * way }, open = w.map.edge === 'fall';
    for (let i = 0; i < 3; i++) if (!pushOut(w.map, w.cut, q, 1.1) && (open || !clampInside(w.map, w.cut, q, 1.1))) break;
    const done = (q.x - m.x) * m.dx + (q.z - m.z) * m.dz;
    m.x = q.x;
    m.z = q.z;
    m.way += way;
    m.stuck = done < way * 0.3 ? m.stuck + dt : 0;
    const floor = floorAt(w.map, w.cut, m.x, m.z, Math.max(0, m.y) + 1);
    if (floor === -Infinity || m.y < -0.5) {
      m.vy -= CFG.GRAVITY * (w.mods.gravity ?? 1) * dt;
      m.y += m.vy * dt;
    } else m.y += (floor - m.y) * Math.min(1, dt * (floor > m.y ? 16 : 8));
    for (const a of w.archers) {
      if (!foeOf(w, m, a) || a.ball || !canBeHit(w, a) || w.time < (m.asked[a.slot] ?? 0) || Math.abs(a.y - m.y) > 2.4 || Math.hypot(a.x - m.x, a.z - m.z) > u.radius + CFG.BODY_R) continue;
      m.asked[a.slot] = w.time + 500;
      areaHit(w, a, by, () => {
        if (!m.gone) roll(w, m, a, by);
      });
    }
  }
  m.riders = m.riders.filter((i) => w.archers[i].ball === m.id); // put into play somewhere else in the meantime
  for (const i of m.riders) carry(w, m, w.archers[i]);
  m.n = Math.min(31, m.riders.length);
  if (m.way >= u.length || m.stuck > 0.12 || m.y < -3.5) burst(w, m, false);
}
/** Into the ball. His own page follows the mover from now on (net/client.js). */
function roll(w, m, a, by) {
  a.ball = m.id;
  a.act = ACT.BALL;
  a.actTime = 0;
  a.drawing = 0;
  a.armed = '';
  if (by) a.lastBy = { slot: by.slot, at: w.time };
  m.riders.push(a.slot);
  warpArcher(w, a, m.x, m.y + 0.7, m.z, 'carry');
}
function carry(w, m, a) {
  a.x = m.x;
  a.y = m.y + 0.7;
  a.z = m.z;
  a.act = ACT.BALL;
  if (a.body) Object.assign(a.body, { x: a.x, y: a.y, z: a.z, act: ACT.BALL });
}
/** free: mates shot it to pieces, nobody is hurt. */
function burst(w, m, free, shooter = null) {
  const u = ULTIMATE.snowball, by = w.archers[m.by] ?? null;
  emit(w, 'blast', { x: r2(m.x), y: r2(m.y + 1.4), z: r2(m.z), r: 3, k: 'snowball', i: free ? (shooter?.slot ?? -1) : m.by });
  removeMover(w, m);
  m.riders.forEach((slot, i) => {
    const a = w.archers[slot];
    if (a.ball !== m.id) return;
    a.ball = 0;
    if (!a.alive || a.out) return;
    // Everybody flies off to another side. Over the river there is nothing to stand on, there they just go on falling.
    const angle = m.yaw + Math.PI * (0.35 + (1.3 * (i + 0.5)) / m.riders.length), x = Math.cos(angle), z = Math.sin(angle), falling = m.y < -0.5;
    const p = falling ? m : freeSpot(w, { x: m.x + x * 0.8, y: m.y, z: m.z + z * 0.8 });
    warpArcher(w, a, p.x, p.y, p.z, 'free');
    pushArcher(w, a, x * 4, falling ? 0 : free ? 4 : 7, z * 4, 'snowball');
    if (free) return;
    popHats(w, a, { n: u.hats, why: 'snowball', by });
    hurt(w, a, u.damage, { by, kind: 'snowball', oy: 1 });
  });
}

/** A false Hawk: strolls about, looks at rivals, draws, shoots arrows that do nothing. Uses the legs of everybody else (moveBody). */
function stepFake(w, m, dt) {
  const hawk = w.archers[m.by], b = m.body;
  if (w.time >= m.until || !hawk) {
    emit(w, 'blast', { x: r2(m.x), y: r2(m.y + 1), z: r2(m.z), r: 1.2, k: 'puff', i: m.by });
    return removeMover(w, m);
  }
  if (w.time >= m.next) {
    m.next = w.time + 450 + w.rng() * 700;
    let near = 45;
    m.foe = -1;
    for (const a of w.archers) {
      const d = Math.hypot(a.x - m.x, a.z - m.z);
      if (foeOf(w, m, a) && a.alive && !a.out && d < near && sight(w.map, w.cut, m.x, m.y + 1.5, m.z, a.x, a.y + 1.2, a.z)) (near = d), (m.foe = a.slot);
    }
    // Sideways like somebody who does not want to be hit, and never far from the real one: three Hawks in one place are the trick.
    const foe = w.archers[m.foe], away = Math.hypot(hawk.x - m.x, hawk.z - m.z), back = Math.atan2(hawk.z - m.z, hawk.x - m.x);
    m.side = hawk.alive && away > (foe ? 8 : 3) ? back + (w.rng() - 0.5) * 1.2 : foe ? Math.atan2(foe.z - m.z, foe.x - m.x) + (w.rng() < 0.5 ? 1.35 : -1.35) + (w.rng() - 0.5) * 0.6 : m.side + (w.rng() - 0.5) * 2.4;
    m.roll = w.rng() < 0.16;
  }
  const foe = w.archers[m.foe], aim = foe?.alive ? Math.atan2(foe.z - m.z, foe.x - m.x) : m.side, pitch = foe?.alive ? Math.atan2(foe.y + 1 - m.y - CFG.BOW_Y, Math.hypot(foe.x - m.x, foe.z - m.z)) : 0;
  const env = { map: w.map, cut: w.cut, mods: w.mods, now: w.time, status: FLAG.ALIVE, zones: w.zones, slot: m.by, team: m.team, walk: 5 };
  const before = { x: b.x, z: b.z };
  moveBody(b, { mx: Math.cos(m.side), mz: Math.sin(m.side), yaw: b.yaw + clamp(turn(b.yaw, aim), -9 * dt, 9 * dt), pitch, roll: m.roll, drawing: m.draw > 0 }, dt, env);
  m.roll = false;
  if (b.act === ACT.RUN && Math.hypot(b.x - before.x, b.z - before.z) < dt * 1.5) m.next = Math.min(m.next, w.time + 60), (m.side += 2.1); // a wall: turn around
  Object.assign(m, { x: b.x, y: b.y, z: b.z, yaw: b.yaw });
  if (b.y < CFG.DEEP) return removeMover(w, m);
  if (b.act === ACT.RUN && (foe?.alive || m.draw > 0)) {
    if (w.time >= m.shootAt) m.draw += dt;
    if (m.draw > 0.42) {
      m.draw = 0;
      m.shootAt = w.time + 250 + w.rng() * 600;
      fakeArrow(w, m, hawk, b.yaw + (w.rng() - 0.5) * 0.05, pitch + (w.rng() - 0.5) * 0.04);
    }
  } else m.draw = 0;
  m.n = b.act === ACT.ROLL ? 2 : m.draw > 0 ? 1 : 0;
}
function fakeArrow(w, m, hawk, yaw, p) {
  const speed = 100, c = Math.cos(p), x = m.x + Math.cos(yaw) * CFG.BOW_OUT, y = m.y + CFG.BOW_Y, z = m.z + Math.sin(yaw) * CFG.BOW_OUT, id = (w.nextArrow = (w.nextArrow % 4000) + 1);
  w.arrows.push({ id, by: hawk.slot, team: m.team, kind: 'arrow', golden: false, part: 0, fake: true, x, y, z, vx: Math.cos(yaw) * c * speed, vy: Math.sin(p) * speed, vz: Math.sin(yaw) * c * speed, g: 0, t: w.time, lag: 0, way: 0, life: w.time + CFG.ARROW_LIFE * 1000, dmg: 0, head: 0, passed: [], done: false, range: Infinity });
  emit(w, 'shot', { a: id, i: hawk.slot, k: 'arrow', x: r2(x), y: r2(y), z: r2(z), yaw: Math.round(yaw * 1e4) / 1e4, p: Math.round(p * 1e4) / 1e4, v: speed, g: 0, o: 0, t: Math.round(w.time), n: -1 });
}
/** Gotcha. Three banana peels where he stood. */
function pop(w, m) {
  const u = ULTIMATE.monkey, hawk = w.archers[m.by];
  emit(w, 'blast', { x: r2(m.x), y: r2(m.y + 1), z: r2(m.z), r: 1.4, k: 'monkey', i: m.by });
  removeMover(w, m);
  for (let i = 0; i < u.peels; i++) {
    const angle = m.yaw + (i * 2 * Math.PI) / u.peels, p = freeSpot(w, { x: m.x + Math.cos(angle) * 1.1, y: m.y, z: m.z + Math.sin(angle) * 1.1 });
    clampInside(w.map, w.cut, p, 0.4);
    addMover(w, 'peel', hawk, p.x, ground(w, p.x, p.z, m.y), p.z, { yaw: angle, until: w.time + u.peelTime * 1000 });
  }
}
/** An archer slipped on a peel: his own page noticed it (move.js), the host takes the peel away. */
export function slip(w, a, id) {
  const m = w.movers.find((o) => o.k === 'peel' && o.id === id);
  if (!m || !foeOf(w, m, a) || Math.hypot(a.x - m.x, a.z - m.z) > 3) return;
  removeMover(w, m);
  a.drawing = 0;
  if (w.archers[m.by]) a.lastBy = { slot: m.by, at: w.time };
  emit(w, 'slip', { i: a.slot, by: m.by, x: r2(m.x), z: r2(m.z) });
}

// ---- arrows against hedges and movers ------------------------------------------------------------------------------

/** Upright cylinders arrows can hit: radius, bottom and top relative to the mover. */
const SHAPE = { falcon: { r: 0.6, y0: -0.6, y1: 0.6 }, snowball: { r: 1.6, y0: 0, y1: 3.2 }, fake: { r: CFG.BODY_R, y0: 0, y1: CFG.BODY_H } };
const found = { k: 2, zone: null, mover: null };

/** Position of anything with a `past` at a moment. The same smoothing as for archers, without the jumps. */
function seenAt(past, time) {
  if (!past.length) return null;
  if (time >= past.at(-1).t) return past.at(-1);
  for (let i = past.length - 1; i > 0; i--) {
    const a = past[i - 1], b = past[i];
    if (time < a.t) continue;
    if (Math.hypot(b.x - a.x, b.z - a.z) > 3) return b;
    const k = (time - a.t) / (b.t - a.t);
    return { ...b, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k, dodge: a.dodge };
  }
  return past[0];
}
export function rememberMovers(w) {
  for (const m of w.movers) {
    if (!SHAPE[m.k]) continue;
    m.past.push({ t: w.time, x: m.x, y: m.y, z: m.z });
    if (m.past.length > 20) m.past.shift();
  }
}
/**
 * Is a hedge of the other side, a bird, a snowball or a false Hawk in the way? Movers are taken from the past the shooter saw, like archers.
 * @returns {{k:number,zone:any,mover:any}|null} k: fraction of the way. Reused, do not keep it
 */
export function blockArrow(w, ar, sx, sy, sz, ex, ey, ez, ms) {
  found.k = 2;
  found.zone = found.mover = null;
  const foe = (o) => o.by !== ar.by && (o.team === null || o.team !== ar.team);
  for (const z of w.zones) {
    if (z.k !== 'hedge' || w.time < z.from || !foe(z)) continue;
    const k = hedgeEntry(z, sx, sy, sz, ex, ey, ez);
    if (k < found.k) (found.k = k), (found.zone = z);
  }
  for (const m of w.movers) {
    const s = SHAPE[m.k];
    if (!s || !foe(m) || ar.fake || !m.past.length) continue;
    const p = seenAt(m.past, ar.t - ar.lag), q = seenAt(m.past, ar.t + ms - ar.lag);
    const k = enterCylinder(sx - p.x, sy - p.y, sz - p.z, ex - q.x - (sx - p.x), ey - q.y - (sy - p.y), ez - q.z - (sz - p.z), s.r + CFG.ARROW_R, s.y0, s.y1);
    if (k < found.k) (found.k = k), (found.mover = m), (found.zone = null);
  }
  return found.k <= 1 ? found : null;
}
/** The arrow ended there. */
export function hitBlock(w, ar, by, { zone, mover }) {
  if (zone) {
    emit(w, 'stick', { a: ar.id, x: r2(ar.x), y: r2(ar.y), z: r2(ar.z), s: -2, k: ar.kind });
    const t = zone.tick, damage = SPECIAL[ar.kind]?.damage ?? ar.dmg;
    t.hp -= damage;
    zone.hp = Math.max(0, Math.round((t.hp / ULTIMATE.hedge.health) * 20) / 20);
    if (t.hp <= 0) {
      zone.until = 0;
      emit(w, 'blast', { x: zone.x, y: r2(zone.y + 1.2), z: zone.z, r: zone.w / 2, k: 'hedge', i: by?.slot ?? -1 });
    }
    if (ar.kind !== 'swap') SPECIALS[ar.kind]?.land?.(w, by, ar, null);
    return;
  }
  emit(w, 'stick', { a: ar.id, x: r2(ar.x), y: r2(ar.y), z: r2(ar.z), s: -3, k: ar.kind });
  if (by) by.c.hits++;
  if (ar.kind === 'boom' || ar.kind === 'gust') SPECIALS[ar.kind].land(w, by, ar, null);
  if (mover.gone) return;
  if (mover.k === 'falcon') drop(w, mover, by);
  else if (mover.k === 'fake') pop(w, mover);
  else if (mover.k === 'snowball') {
    mover.hp -= Math.max(ar.dmg, SPECIAL[ar.kind]?.damage ?? 0);
    if (mover.hp <= 0) burst(w, mover, true, by);
  }
}

/** Once per step: running zones and movers. */
export function stepAbilities(w, dt) {
  for (const z of [...w.zones]) {
    const def = ZONE[z.k];
    if (w.time >= z.until || def?.step?.(w, z, dt)) {
      if (w.time >= z.until && z.until > 0) def?.end?.(w, z);
      w.zones = w.zones.filter((o) => o !== z);
      continue;
    }
    if (!def?.in || w.time < z.from) continue;
    for (const a of w.archers) {
      if (!a.alive || a.out || a.ball || Math.hypot(a.x - z.x, a.z - z.z) > z.r) continue;
      def.in(w, z, a, z.by !== a.slot && (z.team === null || z.team !== a.team), dt);
    }
  }
  for (const m of [...w.movers]) if (!m.gone) MOVER[m.k]?.(w, m, dt);
}
export { emit, enemies, rolling };
