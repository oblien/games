// Bots. think(w, a, dt) returns an Intent, exactly what a person's hands produce, and goes through the same stepPilot.
// They know only what a person could see: rivals in sight, towers of hats over a wall, the light above loose hats, who just hit them.
//   look()    five times a second: who is visible, whom to aim at
//   choose()  once a second: which job. The mode offers goals, every character bends their weights (style.js)
//   move()    every step: ways (nav.js), dancing in a fight, cover, dangerous ground
//   aim()     every step: turn, draw, let go. The bow is up at least BOT_TELL seconds before an arrow leaves
//   dodge()   every arrow is judged once
// Kind to people: two bots at most aim at the same person, nobody aims at him in his first seconds, hats at his feet are his for a while.
import { ACT, CFG } from '../config.js';
import { HERO } from '../data/heroes.js';
import { BOT_LEVELS, BOT_TELL } from '../data/modes.js';
import { inside, sight } from '../sim/collide.js';
import { canBeHit, enemies, has } from '../sim/combat.js';
import { loot } from '../sim/hats.js';
import { bowOf, specialOf } from '../sim/arrows.js';
import { findPath, navOf, open, safeHalf, straight } from './nav.js';
import { STYLE } from './style.js';

const RAD = Math.PI / 180, GRACE = 4000, HIS = 3000;
const GOLDEN = [0, 0.05, 0.12, 0.22, 0.35, 0.5]; // chance to let go inside the golden window, per level
export const isPerson = (a) => a.person && !a.away;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** What the bots of a world share. Never saved: after a host change they start with a clear head. */
const boards = new WeakMap();
function board(w) {
  let q = boards.get(w);
  if (!q) boards.set(w, (q = { at: -1, since: [], people: [0, 0], robber: [-1, -1] }));
  if (w.time - q.at < 200 && w.time >= q.at) return q;
  q.at = w.time;
  q.people = [0, 0];
  for (const a of w.archers) {
    if (isPerson(a)) (q.since[a.slot] ??= w.time), a.team !== null && q.people[a.team]++;
    else q.since[a.slot] = undefined;
  }
  return q;
}

/** @returns {import('../types.js').Intent} */
export function think(w, a, dt) {
  const b = a.brain, now = w.time, L = BOT_LEVELS[a.level] ?? BOT_LEVELS[2], hero = HERO[a.hero], S = STYLE[hero.bot.style] ?? STYLE.flanker;
  if (b.ep !== a.ep || b.turn !== w.turn) wake(w, a, b);
  // Ultimates of bots fill at 60 % of the speed of people.
  if (a.ult > b.ult) a.ult = b.ult + (a.ult - b.ult) * 0.6;
  b.ult = a.ult;
  if (now >= b.lookAt) {
    b.lookAt = now + 170 + w.rng() * 60;
    look(w, a, b, L, S);
  }
  if (now >= b.jobAt) {
    b.jobAt = now + 800 + w.rng() * 400;
    choose(w, a, b, L, S, hero);
  }
  const it = { mx: 0, mz: 0, yaw: b.yaw, pitch: b.pitch, draw: false };
  move(w, a, b, it, L, S, hero, dt);
  aim(w, a, b, it, L, hero, dt);
  dodge(w, a, b, it, L, S, dt);
  if (b.tipAt && now >= b.tipAt) (it.tip = now < b.tipAt + 200), (b.tipAt = it.tip ? b.tipAt : 0);
  if (has(w, a, 'tipping')) it.mx = it.mz = 0;
  return it;
}
/** Start of a life, a round or a take-over: forget everything about the old place. */
function wake(w, a, b) {
  const first = !b.mem;
  Object.assign(b, { ep: a.ep, turn: w.turn, yaw: a.yaw, pitch: 0, path: null, foe: -1, mover: 0, job: null, cover: null, lookAt: w.time + w.rng() * 150, jobAt: w.time, side: w.rng.sign(), sideAt: 0, cool: w.time + 500, shots: 0, still: 0, px: a.x, pz: a.z, sidestep: 0 });
  if (!first) return;
  Object.assign(b, { mem: [], ult: a.ult, seen: [], zones: {}, wins: a.c.defeats, tipAt: 0, greedy: false, carried: 0, err: [0, 0], kind: '', late: 0.1, readyAt: 0, specialAt: 0, spot: null });
}

// ---- eyes ------------------------------------------------------------------------------------------------------------

function look(w, a, b, L, S) {
  const now = w.time, q = board(w), eye = a.y + CFG.EYE_Y;
  b.hurt = a.lastBy && now - a.lastBy.at < 3000 ? a.lastBy.slot : -1;
  let foe = -1, top = -Infinity, over = -1;
  for (const e of w.archers) {
    if (e.free || !enemies(w, a, e)) continue;
    const m = (b.mem[e.slot] ??= { vis: false, since: 0, seen: -1e9, at: -1e9, x: 0, y: 0, z: 0, vx: 0, vz: 0, tower: false });
    if (!e.alive || e.out || has(w, e, 'hidden')) {
      m.vis = m.tower = false;
      if (!e.alive) m.at = m.seen = -1e9;
      continue;
    }
    const d = dist(a, e), front = d < 1 || (Math.cos(b.yaw) * (e.x - a.x) + Math.sin(b.yaw) * (e.z - a.z)) / d > 0.1;
    // Sees what is in front of him, hears steps close by, and turns around when somebody hits him.
    const aware = front || d < 7 || b.hurt === e.slot || has(w, e, 'revealed');
    const vis = aware && (sight(w.map, w.cut, a.x, eye, a.z, e.x, e.y + 1.05, e.z) || sight(w.map, w.cut, a.x, eye, a.z, e.x, e.y + 1.65, e.z));
    m.tower = !vis && aware && e.hats.length > 1 && sight(w.map, w.cut, a.x, eye, a.z, e.x, e.y + CFG.BODY_H + e.hats.length * CFG.HAT.SIZE - 0.1, e.z);
    if (vis && !m.vis) m.since = now;
    if (vis) m.seen = now;
    m.vis = vis;
    if (vis || m.tower || has(w, e, 'revealed')) (m.at = now), (m.x = e.x), (m.y = e.y), (m.z = e.z), (m.vx = e.vx), (m.vz = e.vz);
    if (vis ? now - m.since < L.notice * 1000 : !m.tower || a.level < 3) continue;
    if (!canBeHit(w, e)) continue;
    if (isPerson(e) && b.foe !== e.slot && (now - (q.since[e.slot] ?? now) < GRACE || aimers(w, a, e) >= 2)) continue;
    if (isPerson(e) && now - (q.since[e.slot] ?? now) < GRACE) continue;
    if (!vis) {
      over = e.slot;
      continue;
    }
    const s = 30 - d * 0.7 + (100 - e.hp) * 0.05 + e.hats.length * S.chase + (b.foe === e.slot ? 5 : 0) + (b.hurt === e.slot ? 4 : 0) + (e.st.dizzy > now || e.st.rooted > now ? 5 : 0);
    if (s > top) (top = s), (foe = e.slot);
  }
  if (foe !== b.foe && foe >= 0) b.fresh = true;
  b.lost = foe < 0 && b.foe >= 0 && b.lost === undefined ? now : foe >= 0 ? undefined : b.lost;
  if (foe >= 0 || b.lost === undefined || now - b.lost > 800) (b.foe = foe), (b.lost = undefined);
  b.over = foe < 0 && over >= 0 && w.archers[over].hats.length > 2 ? over : -1;
  if (a.c.defeats > b.wins) {
    b.wins = a.c.defeats;
    if (b.foe < 0 && w.rng() < 0.25) b.tipAt = now + 450; // a small bow for the loser
  }
}
const aimers = (w, a, e) => w.archers.reduce((n, x) => n + (x !== a && x.alive && !isPerson(x) && x.brain?.foe === e.slot ? 1 : 0), 0);

// ---- plans -----------------------------------------------------------------------------------------------------------

function choose(w, a, b, L, S, hero) {
  const now = w.time, q = board(w), hp = a.hp / w.rules.hp, n = loot(w, a), list = [], foe = w.archers[b.foe];
  if (n !== b.carried) {
    // Three hats: go home, or one more? Asked again with every new hat.
    if (n > b.carried && n >= 3) b.greedy = w.rng() < L.greed * (n > 5 ? 0.5 : 1);
    if (n < 3) b.greedy = false;
    b.carried = n;
  }
  b.mover = 0;
  let aimAt = -1;
  for (const g of w.mode.goals?.(w, a) ?? []) {
    const d = Math.hypot(g.x - a.x, g.z - a.z);
    if (g.k === 'shoot') {
      const m = w.movers.find((x) => x.id === g.mover), u = m ? g.w - d * 0.006 - (w.archers.some((x) => x !== a && !isPerson(x) && x.brain?.mover === m.id) ? 0.25 : 0) + w.rng() * 0.25 : -1;
      if (u > aimAt && sight(w.map, w.cut, a.x, a.y + 1.5, a.z, m.x, m.y, m.z)) (aimAt = u), (b.mover = m.id);
      continue;
    }
    let u = g.w * (S[g.k] ?? 1) - d * 0.006;
    if (g.k === 'grab') {
      u = g.w * S.grab - d * 0.022;
      const h = w.loose.find((x) => x.id === g.id);
      if (h && w.time < h.land + HIS && w.archers.some((p) => isPerson(p) && p.alive && Math.hypot(p.x - h.x, p.z - h.z) < 5)) continue;
      if (w.archers.some((x) => x !== a && x.team !== null && x.team === a.team && x.alive && !isPerson(x) && x.brain?.job?.id === g.id && dist(x, g) < d)) u -= 0.35;
    } else if (g.k === 'bank') {
      if (b.greedy && w.m.last !== true) u *= 0.5;
      if (d < 9) u += 0.25;
    } else if (g.k === 'rob') {
      // One robber per side at a time, and never a slow decision in the middle of a fight.
      const who = w.archers[q.robber[a.team]];
      if (who && who !== a && who.alive && !isPerson(who) && who.brain?.job?.k === 'rob' && !w.m.last) continue;
    } else if (g.k === 'guard') {
      if (b.guardUntil > now ? false : b.guardUntil && now < b.guardUntil + 12000) continue; // nobody guards for longer than 15 s
      if (w.archers.some((x) => x !== a && x.team === a.team && x.alive && !isPerson(x) && x.brain?.job?.k === 'guard') && g.slot < 0) continue;
    }
    list.push({ ...g, u });
  }
  if (foe?.alive) list.push({ k: 'fight', x: foe.x, z: foe.z, u: (0.62 * (0.45 + 0.55 * hp) - n * 0.045 * (b.greedy ? 0.3 : 1)) * S.fight });
  for (const p of w.pickups) {
    if (!p.on) continue;
    const d = Math.hypot(p.x - a.x, p.z - a.z);
    if (p.k === 'pie' && hp < 0.65) list.push({ k: 'pie', x: p.x, z: p.z, u: 0.25 + (1 - hp) * 0.9 - d * 0.016 });
    if (p.k === 'crate' && !a.lent && d < 26) list.push({ k: 'crate', x: p.x, z: p.z, u: 0.44 * S.crate - d * 0.014 });
  }
  if (!foe) list.push(hunt(w, a, b, S));
  // Stay with a plan unless something is clearly better.
  const same = (g) => b.job && g.k === b.job.k && (g.id === undefined ? Math.hypot(g.x - b.job.x, g.z - b.job.z) < 3 || g.k === 'fight' : g.id === b.job.id);
  let best = null;
  for (const g of list) if ((g.u += same(g) ? 0.1 : 0), !best || g.u > best.u) best = g;
  if (best?.k !== b.job?.k) b.cover = null;
  if (best?.k === 'guard' && b.job?.k !== 'guard') b.guardUntil = now + 15000;
  if (best?.k === 'rob' && a.team !== null) q.robber[a.team] = a.slot;
  b.job = best;
  if (hp < 0.35 && foe && !b.cover && w.rng() < 0.6 && hero.bot.style !== 'brawler') hide(w, a, b, foe, 1800);
}
/** Nobody in sight: go where he was last seen, where a tower sticks out, or where things usually happen. */
function hunt(w, a, b, S) {
  let trace = null;
  for (let i = 0; i < b.mem.length; i++) {
    const m = b.mem[i];
    if (!m || w.time - m.at > 7000 || Math.hypot(m.x - a.x, m.z - a.z) < 2.5) continue;
    const hats = w.archers[i].hats.length;
    if (!trace || m.at + hats * 400 * S.chase > trace.v) trace = { x: m.x, z: m.z, v: m.at + hats * 400 * S.chase };
  }
  if (trace) return { k: 'hunt', x: trace.x, z: trace.z, u: 0.34 };
  const s = b.spot;
  if (!s || Math.hypot(s.x - a.x, s.z - a.z) < 3 || Math.abs(s.x) > safeHalf(w)) b.spot = spotFor(w, a, S);
  return { k: 'hunt', x: b.spot.x, z: b.spot.z, u: 0.2 };
}
function spotFor(w, a, S) {
  const { map, rng } = w, c = map.centre, own = a.team === null ? null : map.stands[a.team] ?? map.spawns[a.team][0], limit = safeHalf(w);
  const all = [...map.crates, ...map.pies, ...map.pads.map((p) => ({ x: p.x + 2.5, z: p.z })), ...(a.team === null ? map.spawns.flat() : map.spawns[1 - a.team])];
  let list = S.spots === 'lanes' ? [...map.pies, ...map.crates, ...all] : S.spots === 'back' && own ? all.map((p) => ({ x: p.x + (own.x - p.x) * 0.35, z: p.z + (own.z - p.z) * 0.2 })) : [...map.crates, ...all, { x: c.x + rng.range(-7, 7), z: c.z + rng.range(-7, 7) }];
  list = list.filter((p) => Math.abs(p.x) < limit);
  return list.length ? rng.pick(list) : { x: rng.range(-2, 2), z: c.z };
}
/** Find a place close by where the rival cannot see him. */
function hide(w, a, b, foe, ms) {
  const nav = navOf(w.map), limit = safeHalf(w), turn = w.rng() * 6.28;
  let best = null;
  for (let i = 0; i < 14; i++) {
    const r = i < 7 ? 3 : 6, t = turn + i * 0.898, x = a.x + Math.cos(t) * r, z = a.z + Math.sin(t) * r;
    if (!open(nav, x, z, limit) || !straight(nav, a.x, a.z, x, z, limit) || sight(w.map, w.cut, foe.x, foe.y + 1.6, foe.z, x, 1.2, z)) continue;
    if (!best || r < best.r) best = { x, z, r };
  }
  if (best) b.cover = { x: best.x, z: best.z, until: w.time + ms };
}

// ---- feet ------------------------------------------------------------------------------------------------------------

function move(w, a, b, it, L, S, hero, dt) {
  const now = w.time, limit = safeHalf(w), nav = navOf(w.map), foe = w.archers[b.foe], job = b.job;
  if (a.act === ACT.PAD || a.act === ACT.AIR || a.act === ACT.FALL) {
    b.path = null;
    if (a.act === ACT.AIR && job) steer(it, job.x - a.x, job.z - a.z, 0.6);
    return;
  }
  if (Math.abs(a.x) > limit) return steer(it, -a.x, -a.z * 0.2, 1); // the ground shakes: inwards, now
  let dx = 0, dz = 0;
  if (b.cover && now < b.cover.until && foe) {
    if (Math.hypot(b.cover.x - a.x, b.cover.z - a.z) > 0.5) [dx, dz] = walk(w, a, b, b.cover.x, 0, b.cover.z);
  } else if (!job || (job.k === 'fight' && foe)) {
    if (foe) [dx, dz] = dance(w, a, b, S, hero, foe, nav, limit);
  } else {
    const d = Math.hypot(job.x - a.x, job.z - a.z), there = job.k === 'bank' || job.k === 'guard' || job.k === 'rob' ? 1.3 : job.k === 'go' ? (job.r ?? 1.1) : 0.3;
    if (d > there || (job.y ?? 0) > a.y + 1.5) [dx, dz] = walk(w, a, b, job.x, job.y ?? 0, job.z);
    else {
      // Arrived: small steps in the ring, a standing archer is a dead archer.
      if (now > b.sideAt) (b.sideAt = now + w.rng.range(500, 1100)), (b.side = -b.side);
      const t = Math.atan2(a.z - job.z, a.x - job.x) + b.side * 1.7;
      if (job.k !== 'grab') (dx = Math.cos(t) * 0.55), (dz = Math.sin(t) * 0.55);
    }
  }
  // Dangerous ground, noticed after half a second
  for (const z of w.zones) {
    if (z.by === a.slot || (z.team !== null && z.team === a.team) || !HURTS.has(z.k) || now >= z.until) continue;
    b.zones[z.id] ??= now;
    if (now - b.zones[z.id] < Math.max(500, L.notice * 900) || now - b.zones[z.id] > 20000) continue;
    const ox = a.x - z.x, oz = a.z - z.z, d = Math.hypot(ox, oz) || 0.1;
    if (d > z.r + 0.8) continue;
    dx += (ox / d) * 2.2;
    dz += (oz / d) * 2.2;
    if ((z.k === 'rift' || z.k === 'dragon') && a.level > 2 && w.rng() < 0.06 && safeRoll(w, a, ox / d, oz / d)) it.roll = true;
  }
  steer(it, dx, dz, 1);
  // Stuck on something: a step to the side, then a new way.
  b.still += dt;
  if (b.still > 0.7) {
    if (Math.hypot(dx, dz) > 0.5 && Math.hypot(a.x - b.px, a.z - b.pz) < 0.5) (b.sidestep = now + 350), (b.stepYaw = w.rng() * 6.28), (b.path = null);
    b.still = 0;
    b.px = a.x;
    b.pz = a.z;
  }
  if (now < b.sidestep) (it.mx = Math.cos(b.stepYaw)), (it.mz = Math.sin(b.stepYaw));
}
const HURTS = new Set(['bramble', 'cloud', 'rift', 'dragon', 'beam', 'rod']);
function steer(it, x, z, k) {
  const d = Math.hypot(x, z);
  if (d < 0.05) return;
  const f = Math.min(1, d) / d;
  it.mx = x * f * k;
  it.mz = z * f * k;
}
/** One step along the way to a point. The way is looked up again when it gets old or the goal moves. */
function walk(w, a, b, x, y, z) {
  const now = w.time, nav = navOf(w.map), limit = safeHalf(w);
  let p = b.path;
  if (!p || Math.hypot(p.x - x, p.z - z) > 1.5 || Math.abs(p.y - y) > 1 || (now > p.until && now > (b.pathAt ?? 0))) {
    if (p && now < (b.pathAt ?? 0)) return follow(a, p);
    b.pathAt = now + 260;
    const list = a.y < 2 && y < 2 && straight(nav, a.x, a.z, x, z, limit) ? [{ x, z }] : findPath(nav, a.x, a.y, a.z, x, y, z, limit, w.zones.length ? fearOf(w, a) : null);
    if (!list) return [(b.path = null) ?? w.map.centre.x - a.x, w.map.centre.z - a.z];
    p = b.path = { x, y, z, list, i: 0, until: now + 1400 + w.rng() * 700 };
  }
  return follow(a, p);
}
function follow(a, p) {
  let q = p.list[p.i];
  while (q && p.i < p.list.length - 1 && !q.pad && Math.hypot(q.x - a.x, q.z - a.z) < (q.hop ? 0.45 : 0.7)) q = p.list[++p.i];
  if (!q) return [0, 0];
  const dx = q.x - a.x, dz = q.z - a.z, d = Math.hypot(dx, dz) || 1;
  return [dx / d, dz / d];
}
function fearOf(w, a) {
  const bad = w.zones.filter((z) => HURTS.has(z.k) && z.by !== a.slot && (z.team === null || z.team !== a.team));
  return bad.length ? (x, z) => bad.reduce((n, q) => n + (Math.hypot(q.x - x, q.z - z) < q.r + 0.5 ? 3 : 0), 0) : null;
}
/** In a fight: keep the distance this hero likes, sideways, never into a wall or over an edge. */
function dance(w, a, b, S, hero, foe, nav, limit) {
  const now = w.time, high = a.y > 2, ex = foe.x - a.x, ez = foe.z - a.z, d = Math.hypot(ex, ez) || 1;
  const tight = w.map.edge === 'fall' ? 0.75 : 1, range = Math.min(hero.bot.range * tight, w.mods.oneHit ? 16 : 99);
  if (d > range + 9 && !high) return walk(w, a, b, foe.x, foe.y, foe.z);
  if (now > b.sideAt) (b.sideAt = now + w.rng.range(S.swap[0], S.swap[1]) * 1000), (b.side = w.rng() < 0.75 ? -b.side : b.side);
  const f = clamp((d - range) / 3.5, -1, 1) * (Math.abs(d - range) < 1.5 ? 0.3 : 1), nx = ex / d, nz = ez / d;
  let side = S.strafe * b.side;
  if (S.flank && d < range + 6) {
    // Around him, towards his back.
    const back = Math.cos(foe.yaw) * nx + Math.sin(foe.yaw) * nz; // -1: he looks at me
    if (back < 0.3) side = b.side * Math.max(S.strafe, 0.85);
  }
  if (S === STYLE.edge && w.map.edge === 'fall') side = clamp(a.z * 0.6, -1, 1) * (nx > 0 ? -1 : 1); // the middle of the bridge, the rival at the rim
  const free = high ? (x, z) => Math.abs(x - w.map.hill.x) < w.map.hill.w / 2 - 0.5 && Math.abs(z - w.map.hill.z) < w.map.hill.d / 2 - 0.5 : (x, z) => open(nav, x, z, limit);
  for (const [k, s] of [[f, side], [f, -side], [0, side], [0, -side], [Math.max(f, 0.6), 0]]) {
    const x = nx * k - nz * s, z = nz * k + nx * s, n = Math.hypot(x, z);
    if (n < 0.1) return [0, 0];
    if (free(a.x + (x / n) * 1.3, a.z + (z / n) * 1.3)) {
      if (s === -side && side) b.side = -b.side;
      return [x, z];
    }
  }
  return high ? [w.map.hill.x - a.x, w.map.hill.z - a.z] : walk(w, a, b, foe.x, foe.y, foe.z);
}

// ---- hands -----------------------------------------------------------------------------------------------------------

function aim(w, a, b, it, L, hero, dt) {
  const now = w.time, bow = bowOf(w, a), foe = w.archers[b.foe], mover = b.mover ? w.movers.find((m) => m.id === b.mover) : null, over = b.over >= 0 ? w.archers[b.over] : null, drawing = a.pilot.drawing;
  const mark = mover && !(foe && b.kindFoe) ? mover : foe?.alive ? foe : over?.alive ? over : null;
  const rate = (260 + 90 * a.level) * RAD * dt;
  if (!mark) {
    if (drawing) it.cancel = true;
    b.fresh = true;
    // Looks where he goes, and now and then over his shoulder.
    const fast = Math.hypot(it.mx, it.mz) > 0.2, to = fast ? Math.atan2(it.mz, it.mx) + Math.sin(now / 900 + a.slot) * 0.5 : b.yaw + Math.sin(now / 700 + a.slot) * 0.04;
    b.yaw += clamp(turnTo(b.yaw, to), -rate * 0.5, rate * 0.5);
    b.pitch *= 0.9;
    it.yaw = b.yaw;
    it.pitch = b.pitch;
    return;
  }
  const isArcher = mark !== mover, m = isArcher ? b.mem[mark.slot] : null, sees = !m || m.vis;
  const kind = drawing ? b.kind : '', def = kind === 'special' ? specialOf(a) : null, speed = def?.speed ?? bow.speed, onGround = (kind === 'ult' && FLOOR_ULTS.has(hero.ult.id)) || (kind === 'special' && FLOOR_SPECIALS.has(def.id));
  // The point to aim at, with as much lead as this level manages. While the rival is out of sight he aims at the last place.
  const px = sees ? mark.x : m.x, pz = sees ? mark.z : m.z, py = sees ? mark.y : m.y, d = Math.hypot(px - a.x, pz - a.z) || 1, fly = d / speed;
  const vx = isArcher ? m.vx : (mark.vx ?? 0), vz = isArcher ? m.vz : (mark.vz ?? 0), lead = fly * L.lead;
  const x = px + (sees ? vx * lead : 0), z = pz + (sees ? vz * lead : 0);
  const up = !isArcher ? (mark.aim ?? 0) : over && mark === over ? CFG.BODY_H + (mark.hats.length - 0.6) * CFG.HAT.SIZE : onGround ? 0.1 : b.head ? 1.62 : 1.05;
  const flat = Math.max(0.5, Math.hypot(x - a.x, z - a.z) - CFG.BOW_OUT), rise = py + up - (a.y + CFG.BOW_Y);
  let yaw = Math.atan2(z - a.z, x - a.x) + b.err[0] * RAD, pitch = Math.atan2(rise, flat) + b.err[1] * RAD;
  if (def?.lob) pitch = lob(flat, rise, speed, CFG.GRAVITY * (w.mods.gravity ?? 1)) + b.err[1] * RAD * 0.5;
  b.yaw += clamp(turnTo(b.yaw, yaw), -rate, rate);
  b.pitch += clamp(pitch - b.pitch, -rate, rate);
  it.yaw = b.yaw;
  it.pitch = b.pitch;
  const off = Math.abs(turnTo(b.yaw, yaw));

  if (!drawing) {
    if (now < b.cool || !sees || !wants(w, a, b, mark, d)) return;
    // Bow up. Decide now what this arrow will be.
    const wobble = (b.fresh ? 1.35 : 1) * (Math.hypot(a.vx, a.vz) > 3 ? 1.15 : 1) * (isArcher && mark.act === ACT.ROLL ? 1.4 : 1);
    b.fresh = false;
    b.err = [w.rng.gauss(0, L.error * wobble), w.rng.gauss(0, L.error * 0.55 * wobble)];
    b.head = isArcher && w.rng() < L.head;
    b.late = w.rng() < GOLDEN[a.level] ? 0.06 : (0.24 + w.rng() * 0.2) * (0.5 + 0.5 * paceOf(bow));
    b.kind = a.pilot.armed;
    if (!w.rules.plain && isArcher && !b.kind) {
      if (a.ult >= CFG.ULT.MAX && useUlt(w, a, b, hero, mark, d)) (it.ult = true), (b.kind = 'ult');
      else if ((a.lent || now >= a.coolAt) && now >= b.specialAt && useSpecial(w, a, b, specialOf(a), mark, d)) (it.special = true), (b.kind = 'special');
    }
    it.draw = true;
    return;
  }
  const held = (now - a.pilot.drawAt) / 1000, need = Math.max(BOT_TELL + 0.02, bow.draw + b.late);
  if (!isArcher && !sight(w.map, w.cut, a.x, a.y + CFG.BOW_Y, a.z, mark.x, mark.y, mark.z)) return void (it.cancel = true);
  // Never before the highest point of a drum jump, and not while the bow still turns.
  const early = a.act === ACT.PAD && a.body && a.body.t < a.body.len * 0.45;
  it.draw = held < need || (held < need + 0.7 && (off > 2.5 * RAD || early));
  if (it.draw) return;
  b.shots++;
  const mates = a.team !== null && board(w).people[a.team] > 0;
  b.cool = now + (CFG.SHOT_GAP + (L.pause * (0.7 + w.rng() * 0.6) + w.rng() * 0.25) * paceOf(bow)) * 1000 * (mates ? 1.67 : 1) * (w.mode.id === 'warmup' ? 4 : 1);
  if (b.kind === 'special') b.specialAt = now + 2500 + w.rng() * 3000;
  b.kind = '';
  const S = STYLE[hero.bot.style];
  if (isArcher && b.shots % S.after === 0 && w.rng() < S.cover) hide(w, a, b, mark, 1300);
}
/** Slow bows take their time, quick ones do not: this keeps the eight heroes equally dangerous in the hands of a bot. */
const paceOf = (bow) => clamp(bow.draw / 0.5, 0.5, 1.5);
/** With loot in his arms or a hat at his feet an archer has better things to do than shooting. */
function wants(w, a, b, mark, d) {
  const k = b.job?.k;
  if (k === 'bank') return d < 9 || Math.hypot(b.job.x - a.x, b.job.z - a.z) < 1.8 || w.rng() < 0.012;
  if (k === 'grab') return Math.hypot(b.job.x - a.x, b.job.z - a.z) > 7 || w.rng() < 0.02;
  if (k === 'pie') return w.rng() < 0.03;
  if (k === 'rob') return d < 12 || w.rng() < 0.05;
  return true;
}
/** Angle for a lobbed arrow, the flat one of the two. 45 degrees when it is too far. */
function lob(d, h, v, g) {
  const v2 = v * v, root = v2 * v2 - g * (g * d * d + 2 * h * v2);
  return root < 0 ? Math.PI / 4 : Math.atan2(v2 - Math.sqrt(root), g * d);
}
const FLOOR_ULTS = new Set(['dragon', 'cloud', 'rift']), FLOOR_SPECIALS = new Set(['boom', 'bramble', 'ice']);
const near = (w, a, p, r, foes) => w.archers.reduce((n, e) => n + (e.alive && !e.out && e !== a && enemies(w, a, e) === foes && Math.hypot(e.x - p.x, e.z - p.z) < r ? 1 : 0), 0);
const hatsNear = (w, p, r) => w.loose.reduce((n, h) => n + (Math.hypot(h.x - p.x, h.z - p.z) < r ? 1 : 0), 0);
/** How far a rival stands from the drop, 99 where there is none. */
const rimOf = (w, p) => (w.map.edge !== 'fall' ? 99 : Math.min(w.map.bounds.z1 - Math.abs(p.z), safeHalf(w) + 0.9 - Math.abs(p.x)));

/** Is this a moment for the special arrow? Rather too rarely than wasted, but never forgotten for long. */
function useSpecial(w, a, b, s, foe, d) {
  const loose = hatsNear(w, foe, 6), rich = foe.hats.length, luck = w.rng();
  b.readyAt ||= w.time;
  const bored = w.time - b.readyAt > 9000 && luck < 0.35;
  const yes = {
    gust: loose >= 2 || rimOf(w, foe) < 2.5 || d < 7 || foe.hats.length > 3,
    boom: d > 5 && d < 30 && (near(w, a, foe, 3.5, true) > 1 || luck < 0.45),
    flare: d > 14 && luck < 0.4,
    swap: d < 28 && (rich > 3 || (w.map.edge === 'fall' && luck < 0.25) || luck < 0.12),
    bramble: d < 16 && (b.job?.k === 'guard' || rich > 2 || luck < 0.35),
    ice: d < 20 && (rimOf(w, foe) < 3 || near(w, a, foe, 4, true) > 1 || luck < 0.3),
    rod: d < 30 && (near(w, a, foe, 3.5, true) > 1 || rich > 1 || luck < 0.3),
    magnet: rich > 2 || loose >= 2 || luck < 0.15,
  }[s.id] ?? luck < 0.3;
  if (!yes && !bored && !a.lent) return false;
  b.readyAt = 0;
  return true;
}
/** Fires within six seconds at the biggest group in sight. Defensive ones wait for trouble. */
function useUlt(w, a, b, hero, foe, d) {
  b.ultAt ||= w.time;
  const waited = w.time - b.ultAt, id = hero.ult.id, trouble = a.hp < 60 || loot(w, a) > 2;
  const group = near(w, a, foe, hero.ult.radius ?? 3, true);
  const yes = id === 'hedge' || id === 'monkey' ? trouble || waited > 4500 : id === 'falcon' ? foe.hats.length > 2 || waited > 4000 : id === 'snowball' ? d < 24 && (group > 1 || waited > 3000) : group > 1 || waited > 5000 - group * 1000;
  if (yes) b.ultAt = 0;
  return yes;
}

// ---- reflexes --------------------------------------------------------------------------------------------------------

function dodge(w, a, b, it, L, S, dt) {
  if (a.act !== ACT.RUN) return;
  for (const ar of w.arrows) {
    if (ar.by === a.slot || (ar.team !== null && ar.team === a.team) || b.seen.includes(ar.id)) continue;
    const v = Math.hypot(ar.vx, ar.vz) || 1, dx = a.x - ar.x, dz = a.z - ar.z, along = (dx * ar.vx + dz * ar.vz) / v, off = Math.abs(dx * ar.vz - dz * ar.vx) / v;
    if (along <= 0 || along > v * 0.32) continue;
    b.seen.push(ar.id);
    if (b.seen.length > 24) b.seen.shift();
    if (off > 1.1 || along < v * 0.06) continue;
    b.fresh = true; // that was close
    if (w.rng() > L.dodge * (a.hats.length >= CFG.HAT.ROLL_DROP ? 0.6 : 1)) continue;
    const x = -ar.vz / v, z = ar.vx / v, first = w.rng.sign();
    for (const s of [first, -first]) if (safeRoll(w, a, x * s, z * s)) return void ((it.roll = true), (it.mx = x * s), (it.mz = z * s));
  }
  const len = Math.hypot(it.mx, it.mz);
  if (b.foe >= 0 && !a.pilot.drawing && len > 0.5 && a.hats.length < CFG.HAT.ROLL_DROP && w.rng() < S.roll * dt && safeRoll(w, a, it.mx / len, it.mz / len)) it.roll = true;
}
/** Never over the rim, and not into a wall. A belly slide on ice goes twice as far. */
function safeRoll(w, a, x, z) {
  if (a.y > 2) return false;
  const far = ((w.mods.grip ?? 1) < 0.5 || w.zones.some((q) => q.k === 'ice' && Math.hypot(q.x - a.x, q.z - a.z) < q.r + 1) ? CFG.SLIDE_DIST : CFG.ROLL_DIST * (w.mods.roll ?? 1)) + 0.8, limit = safeHalf(w);
  if (w.map.edge === 'fall' && (!inside(w.map, w.cut, a.x + x * far, a.z + z * far, 0.7) || Math.abs(a.x + x * far) > limit)) return false;
  return open(navOf(w.map), a.x + x * 1.6, a.z + z * 1.6, limit);
}
