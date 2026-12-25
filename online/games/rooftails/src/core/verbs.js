// Everything a cat can do, checked by the host. People and bots call the same functions, so they have the same limits.
// Every verb returns true when it happened. A refused one tells the player why ('you.no') and changes nothing.
import { DEG, angleDelta, clamp, cm, forward, lookDir, right, wrap, yawTo } from './math.js';
import { BLASTERS, CATS, GADGETS, GHOST, HIDER, KINDS, NERVE, PATROL, PERKS, POINTS, SAY, SUSPICION, TAIL, TAUNT, TAUNTS, TIMES, offered } from './tables.js';
import { MOVER } from './space.js';
import { cameraRig } from './rig.js';
import { HIT, atNozzle, catTarget, moverTarget, soakOf, sprayDirs, traceDrop } from './shots.js';
import { lockPose, lockable, rateFit } from './fit.js';
import { CAT_TARGET } from './wire.js';
import { at3, isLive, isYard, tauntOf } from './game.js';

const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const hides = (cat) => cat.role === 'hider' || cat.role === 'yard';
const pose = (g, cat, name, seconds) => void (cat.act = [name, g.time + seconds * 1000]);
/** May this cat use hider tools now? */
const canHide = (g, cat) => hides(cat) && !cat.out && (isYard(g.r) || g.r.phase === 'hide' || isLive(g.r));

// ---- hiders --------------------------------------------------------------------------------------------------------

export function become(g, cat, { target }) {
  const r = g.r, free = isYard(r) || r.phase === 'hide', b = cat.body;
  if (!canHide(g, cat)) return g.no(cat, 'become', 'phase');
  if (!free && g.time - cat.lastHit < HIDER.become.afterHit * 1000) return g.no(cat, 'become', 'busy');
  const t = g.thing(target), h = Math.min(0.45, cat.kind >= 0 ? KINDS[cat.kind].h : 0.45);
  if (!t || target === MOVER + cat.mover) return g.no(cat, 'become', 'far');
  if (flat(b, t) > HIDER.become.reach + Math.max(KINDS[t.kind].w, KINDS[t.kind].d) / 2 + 1.1) return g.no(cat, 'become', 'far');
  if (![h, 1].some((up) => g.space.sees(b.x, b.y + up, b.z, t.x, t.y + t.h * 0.6, t.z))) return g.no(cat, 'become', 'far');
  if (!free && cat.left.become < 1) return g.no(cat, 'become', 'charges');
  if (!free) {
    if (cat.left.become >= g.swaps(cat)) cat.at.become = g.time + (g.perkOf(cat).every ?? HIDER.become.every) * 1000;
    cat.left.become--;
  }
  dress(g, cat, t.kind, t.color, t.yaw);
  cat.stats.swaps++;
  return true;
}
/** The change itself, also for the last five seconds of hiding */
export function dress(g, cat, kind, color, yaw) {
  const from = cat.kind, b = cat.body;
  let m = g.r.movers.get(cat.mover);
  if (m) {
    g.loosen(m);
    g.unlock(cat);
  }
  cat.kind = kind;
  cat.color = color;
  b.yaw = wrap(yaw);
  b.flap = false;
  if (!m) {
    m = g.addMover({ owner: cat.seat, by: cat.seat, kind, color, x: b.x, y: b.y, z: b.z, yaw: b.yaw });
    if (!m) return void (cat.kind = -1);
    cat.mover = m.id;
  }
  g.sync(cat);
  g.emit('poof', { m: m.id, at: at3(b), from, to: kind });
}

export function lock(g, cat, d) {
  if (cat.mover < 0 || !canHide(g, cat)) return g.no(cat, 'lock', 'phase');
  if (cat.locked) return true;
  const b = cat.body, lag = clamp((g.time - cat.posedAt) / 1000, 0, 0.4), room = HIDER.lock.trust + g.top(cat) * 1.25 * lag, skip = MOVER + cat.mover;
  // Where the player saw himself lock counts, when he can really be there.
  const own = flat(d, b) <= room && Math.abs(d.y - b.y) < 1.4 && !g.shut(d.x, d.z) && g.clear(b, d), p = own ? d : { x: b.x, y: b.y, z: b.z };
  const spot = lockPose(g.space, cat.kind, p.x, p.y, p.z, d.yaw, skip);
  if (!spot) {
    g.no(cat, 'lock', lockable(g.space, cat.kind, p.x, p.y, p.z, d.yaw, skip) || 'prop');
    if (!own) g.warp(cat, b.x, b.y, b.z);
    return false;
  }
  if (Math.hypot(spot.x - d.x, spot.y - d.y, spot.z - d.z) > 0.015) g.warp(cat, spot.x, spot.y, spot.z, spot.yaw);
  Object.assign(b, { x: spot.x, y: spot.y, z: spot.z, yaw: wrap(spot.yaw), vx: 0, vy: 0, vz: 0, ground: true, flap: false });
  cat.locked = true;
  g.sync(cat);
  const m = g.r.movers.get(cat.mover), under = g.space.support(b.x, b.z, b.y, 0.05, { reach: 0.05, skip });
  m.act = 'still';
  m.carrier = -1;
  // Tiny and small ones ride on bigger friends.
  if (under && under.id >= MOVER) {
    const base = g.r.movers.get(under.id - MOVER);
    if (base?.locked && ['tiny', 'small'].includes(KINDS[cat.kind].cls) && !['tiny', 'small'].includes(KINDS[base.kind].cls) && [...g.r.movers.values()].filter((o) => o.carrier === base.id).length < 2) {
      const c = Math.cos(base.yaw), s = Math.sin(base.yaw), dx = b.x - base.x, dz = b.z - base.z;
      m.carrier = base.id;
      m.off = [dx * c - dz * s, b.y - base.y, dx * s + dz * c, wrap(b.yaw - base.yaw)];
    }
  }
  const fit = rateFit(g.space, cat.kind, b.x, b.y, b.z, b.yaw, { skip });
  cat.stats.fitSum += fit.paws;
  cat.stats.fitN++;
  cat.lock = { since: g.time, kind: cat.kind, color: cat.color, x: b.x, y: b.y, z: b.z, yaw: b.yaw, paws: fit.paws, walked: {}, looked: {}, secs: 0 };
  g.emit('settle', { m: m.id, at: at3(b) });
  return true;
}
export function unlock(g, cat) {
  if (cat.mover < 0 || !cat.locked) return true;
  if (!canHide(g, cat)) return g.no(cat, 'unlock', 'phase');
  leaveCarrier(g, cat);
  g.unlock(cat);
  return true;
}
function leaveCarrier(g, cat) {
  const m = g.r.movers.get(cat.mover);
  if (m?.carrier >= 0 && m.act === 'carried') g.warp(cat, m.x, m.y, m.z, m.yaw);
}
export function bolt(g, cat) {
  if (cat.mover < 0 || !canHide(g, cat)) return g.no(cat, 'bolt', 'phase');
  if (g.time < cat.at.bolt - 250) return unlock(g, cat);
  leaveCarrier(g, cat);
  g.unlock(cat);
  cat.at.bolt = g.time + HIDER.bolt.every * 1000;
  run(g, cat);
  return true;
}
/** Off it goes: faster for a moment */
function run(g, cat) {
  cat.boltUntil = g.time + HIDER.bolt.seconds * 1000;
  cat.room += 1.2;
  g.emit('bolt', { m: cat.mover, at: at3(cat.body) });
}
export function burst(g, cat) {
  if (cat.mover < 0 || !canHide(g, cat)) return g.no(cat, 'burst', 'phase');
  if (g.time < cat.at.burst - 250) return g.no(cat, 'burst', 'wait');
  g.emit('burst', { s: cat.seat, m: cat.mover, at: at3(cat.body), kind: cat.kind });
  g.undress(cat);
  cat.at.burst = g.time + HIDER.burst.every * 1000;
  cat.room += 3;
  return true;
}
export function decoy(g, cat) {
  const r = g.r, b = cat.body, skip = MOVER + cat.mover;
  if (cat.mover < 0 || !canHide(g, cat)) return g.no(cat, 'decoy', 'phase');
  if (cat.left.decoy < 1) return g.no(cat, 'decoy', 'charges');
  const spot = cat.locked ? { x: b.x, y: b.y, z: b.z, yaw: b.yaw } : lockPose(g.space, cat.kind, b.x, b.y, b.z, b.yaw, skip), k = KINDS[cat.kind];
  if (!spot) return g.no(cat, 'decoy', 'prop');
  // Slip to the side with the most room.
  const gap = Math.max(HIDER.decoy.side, Math.max(k.w, k.d) + 0.12), size = tuneR(k), [fx, fz] = forward(b.yaw), [rx, rz] = right(b.yaw);
  let place = null;
  for (const [dx, dz] of [[rx, rz], [-rx, -rz], [fx, fz], [-fx, -fz], [rx + fx, rz + fz], [fx - rx, fz - rz]]) {
    const l = Math.hypot(dx, dz), x = spot.x + (dx / l) * gap, z = spot.z + (dz / l) * gap, s = g.space.support(x, z, spot.y + 0.1, 0.05, { skip });
    if (!s || Math.abs(s.y - spot.y) > 0.9 || g.shut(x, z) || g.space.blocked(x, s.y + 0.02, z, size, Math.min(k.h, 1), { skip }) || !g.space.sees(spot.x, spot.y + 0.3, spot.z, x, s.y + 0.3, z)) continue;
    place = { x, y: s.y, z };
    break;
  }
  if (!place) return g.no(cat, 'decoy', 'prop');
  // The one that stays keeps its number, so nobody sees a flicker. The cat gets a new one.
  const old = r.movers.get(cat.mover), mine = [...r.movers.values()].filter((m) => m.owner < 0 && m.by === cat.seat).sort((p, q) => p.born - q.born);
  if (isYard(r) && mine.length > 1) g.dropMover(mine[0]);
  g.unlock(cat);
  Object.assign(old, { owner: -1, decoy: true, by: cat.seat, locked: true, act: 'still', x: spot.x, y: spot.y, z: spot.z, yaw: spot.yaw, born: Math.round(g.time), whistleAt: Math.round(g.time + g.rng.range(...HIDER.decoy.whistle) * 1000) });
  g.space.put(MOVER + old.id, old.kind, old.x, old.y, old.z, old.yaw);
  g.warp(cat, place.x, place.y, place.z, spot.yaw);
  cat.mover = -1;
  const fresh = g.addMover({ owner: cat.seat, by: cat.seat, kind: cat.kind, color: cat.color, x: place.x, y: place.y, z: place.z, yaw: spot.yaw });
  cat.mover = fresh.id;
  if (!isYard(r)) cat.left.decoy--;
  g.send(cat, 'you.decoy', { m: old.id });
  g.emit('poof', { m: fresh.id, at: at3(place), from: cat.kind, to: cat.kind });
  return true;
}
const tuneR = (k) => clamp((k.w + k.d) / 4, 0.13, 0.45);

export function hairball(g, cat, { yaw }) {
  const b = cat.body, H = HIDER.hairball, [fx, fz] = forward(yaw), who = [];
  if (!canHide(g, cat)) return g.no(cat, 'hairball', 'phase');
  if (g.time < cat.at.hairball - 250) return g.no(cat, 'hairball', 'wait');
  cat.at.hairball = g.time + H.every * 1000;
  for (const c of g.r.cats.values()) {
    if (c === cat || (c.role !== 'patrol' && !(isYard(g.r) && c.role === 'yard')) || g.time < c.immuneUntil) continue;
    const dx = c.body.x - b.x, dz = c.body.z - b.z, d = Math.hypot(dx, dz);
    if (d > H.reach + 0.3 || Math.abs(c.body.y - b.y) > 1.6 || (d > 0.6 && (dx * fx + dz * fz) / d < Math.cos((H.cone / 2 + 6) * DEG)) || !g.space.sees(b.x, b.y + 0.3, b.z, c.body.x, c.body.y + 0.4, c.body.z)) continue;
    c.jamUntil = g.time + H.jam * 1000;
    c.slowUntil = g.time + H.slowFor * 1000;
    c.immuneUntil = g.time + H.immune * 1000;
    pose(g, c, 'flinch', H.slowFor);
    who.push(c.seat);
  }
  if (cat.kind < 0) pose(g, cat, 'gag', 0.6);
  // A disguised cat stays anonymous: s only says who it was when everybody can see the cat.
  g.emit('hairball', { s: cat.mover < 0 ? cat.seat : -1, m: cat.mover, at: at3(b, 0.3), yaw: cm(yaw), who });
  g.r.lastDanger = g.time;
  return true;
}
/** Does a Patrol cat stand close enough to hear this? */
const heardBy = (g, x, z, reach, soaked) => {
  for (const c of g.of('patrol')) if ((soaked === undefined || g.time < c.soakedUntil === soaked) && flat(c.body, { x, z }) <= reach) return c;
  return null;
};
export function taunt(g, cat, d) {
  const T = TAUNTS[d.n];
  if (!canHide(g, cat)) return g.no(cat, 'taunt', 'phase');
  if (g.time < cat.at.taunt - 200) return g.no(cat, 'taunt', 'wait');
  cat.at.taunt = g.time + (T.seconds + TAUNT.rest) * 1000;
  let at = { x: cat.body.x, y: cat.body.y, z: cat.body.z }, m = cat.mover;
  if (d.x !== undefined && g.perkOf(cat).id === 'voice') [at, m] = [thrown(g, cat, d), -1];
  sound(g, at, d.n, 0, m);
  if (!isLive(g.r) || cat.role !== 'hider') return true;
  let n = 0;
  if (heardBy(g, at.x, at.z, T.hear, false)) n = T.nerve * (cat.lastTaunt[0] === d.n && g.time - cat.lastTaunt[1] < TAUNT.repeat * 1000 ? 0.5 : 1);
  if (heardBy(g, at.x, at.z, 6, true)) n += NERVE.soakedTaunt;
  cat.lastTaunt = [d.n, g.time];
  cat.stats.tauntNerve += n;
  g.nerve(cat, n, 'taunt');
  return true;
}
/** Ventriloquist: the sound comes from where you aim, never through a wall */
function thrown(g, cat, d) {
  const b = cat.body, dx = d.x - b.x, dz = d.z - b.z, l = Math.hypot(dx, dz) || 1, reach = Math.min(l, PERKS.find((p) => p.id === 'voice').reach);
  const t = Math.min(reach, g.space.ray(b.x, b.y + 0.5, b.z, dx / l, 0, dz / l, reach, { props: false }).t);
  return { x: b.x + (dx / l) * t, y: b.y, z: b.z + (dz / l) * t };
}
export function sound(g, at, n, auto, m) {
  g.emit('taunt', { at: at3(at, 0.3), n, auto, m });
}
/** The whistle nobody can avoid */
export function autoWhistle(g, cat) {
  let at = cat.body, m = cat.mover;
  if (g.perkOf(cat).id === 'voice') {
    const [dx, , dz] = lookDir(cat.lookYaw, 0);
    [at, m] = [thrown(g, cat, { x: at.x + dx * 9, z: at.z + dz * 9 }), -1];
  }
  sound(g, at, tauntOf(g, cat.seat), 1, m);
}

/** The answer to a Stomp */
export function hop(g, cat, { id, e }) {
  const s = g.r.stomps.find((v) => v.id === id && v.seat === cat.seat);
  if (!s) return false;
  if (Math.abs(e) <= PATROL.stomp.window * 1000) {
    g.r.stomps = g.r.stomps.filter((v) => v !== s);
    cat.stats.hops++;
    g.nerve(cat, NERVE.hop, 'hop');
  } else s.due = Math.min(s.due, Math.max(g.time, s.moment + PATROL.stomp.late * 1000));
  return true;
}
export function late(g, cat) {
  if (cat && cat.mover >= 0 && !cat.out) g.emit('late', { m: cat.mover });
}

// ---- water ---------------------------------------------------------------------------------------------------------

/** Dry a Patrol cat's blaster state: reload finished? */
export function gun(g, cat) {
  const b = BLASTERS[cat.blaster];
  if (cat.reloadAt && g.time >= cat.reloadAt) {
    cat.reloadAt = 0;
    cat.tank = b.tank + (cat.mods.tank ?? 0);
  }
  return b;
}
export function reload(g, cat) {
  const b = gun(g, cat);
  if (cat.role === 'ghost' || cat.reloadAt || cat.tank >= b.tank + (cat.mods.tank ?? 0) || g.time < cat.soakedUntil) return false;
  cat.reloadAt = Math.round(g.time + b.reload * 1000 * (g.r.phase === 'tail' ? TAIL.reload : 1) * (cat.mods.reload ?? 1));
  return true;
}
export function fire(g, cat, d) {
  const r = g.r, yard = isYard(r);
  if (cat.out || (yard ? cat.role !== 'yard' : cat.role !== 'patrol' || !isLive(r) || r.over)) return false;
  if (g.time < cat.soakedUntil) return g.no(cat, 'fire', 'soaked');
  if (g.time < cat.jamUntil - 120) return g.no(cat, 'fire', 'jam');
  if (cat.reloadAt && g.time > cat.reloadAt - 300) cat.reloadAt = g.time;
  const b = gun(g, cat);
  if (cat.reloadAt || cat.tank < 1) return g.no(cat, 'fire', 'tank');
  // Two pulls may arrive in one frame, more than that nobody can pull.
  cat.credit = Math.min(2, cat.credit + (g.time - cat.creditAt) / (b.every * 1000));
  cat.creditAt = g.time;
  if (cat.credit < 0.8) return g.no(cat, 'fire', 'rate');
  cat.credit -= 1;
  cat.tank--;
  cat.lastShot = g.time;
  cat.lookYaw = d.yaw;
  cat.lookPitch = d.pitch;
  if (cat.role === 'patrol') cat.body.yaw = d.yaw;
  if (cat.tank < 1) reload(g, cat);

  const body = cat.body, origin = { x: d.x, y: d.y, z: d.z }, near = 0.42 + 0.6 + g.top(cat) * 0.14, eye = body.y + 0.6;
  let o = origin;
  if (flat(origin, body) > near || Math.abs(origin.y - body.y - 0.7) > 1.1 || !g.space.sees(body.x, eye, body.z, origin.x, origin.y, origin.z))
    o = cameraRig({ role: cat.role === 'patrol' ? 'patrol' : 'hider', kind: cat.kind, locked: cat.locked, x: body.x, y: body.y, z: body.z, zoom: 0, portrait: false, mover: cat.mover >= 0 ? MOVER + cat.mover : -1 }, d.yaw, d.pitch, g.space).aim;

  // Targets where the shooter saw them, at most 350 ms ago.
  const past = g.history.at(clamp(d.seen, g.time - PATROL.rewind, g.time)), inside = new Set(atNozzle(g.space, o, b.radius)), skip = new Set(inside), targets = [];
  for (const m of r.movers.values()) {
    skip.add(MOVER + m.id);
    if (m.owner === cat.seat || inside.has(MOVER + m.id)) continue;
    const p = past.get(MOVER + m.id);
    targets.push(moverTarget(p ? { id: m.id, kind: p.kind, x: p.x, y: p.y, z: p.z, yaw: p.yaw } : m));
  }
  for (const c of r.cats.values()) {
    if (c === cat || c.mover >= 0 || c.out || !['hider', 'yard', 'patrol'].includes(c.role)) continue;
    const p = past.get(c.seat) ?? c.body;
    targets.push(catTarget(c.role === 'patrol' ? 'patrol' : 'cat', c.seat, p.x, p.y, p.z));
  }

  const charge = d.charge ?? 1, to = [], hits = [], soaked = new Map(), innocents = [], decoys = [], power = soakOf(b, charge);
  for (const dir of sprayDirs(b, cat.seat, d.q, d.yaw, d.pitch)) {
    const h = traceDrop(g.space, o, dir, b, targets, skip);
    to.push([cm(h.x), cm(h.y), cm(h.z)]);
    let what = h.what;
    if (what === 'hider') {
      const m = r.movers.get(h.id - MOVER), owner = m.owner >= 0 ? g.cat(m.owner) : null;
      m.wetUntil = g.time + HIDER.drip * 1000;
      if (owner) soaked.set(owner, (soaked.get(owner) ?? 0) + power);
      else {
        what = 'prop';
        if (!decoys.includes(m)) decoys.push(m);
      }
    } else if (what === 'cat') soaked.set(g.cat(h.id), (soaked.get(g.cat(h.id)) ?? 0) + power);
    else if (what === 'prop' && !innocents.includes(h.id)) innocents.push(h.id);
    hits.push(HIT[what]);
  }
  const main = [...soaked].sort((p, q) => q[1] - p[1])[0]?.[0], back = !soaked.size && !decoys.length && innocents.length ? 1 : 0;
  const target = main ? (main.mover >= 0 ? MOVER + main.mover : main.seat) : decoys.length ? MOVER + decoys[0].id : innocents[0] ?? -1;
  let dealt = 0;
  for (const n of soaked.values()) dealt += n;
  const [rx, rz] = right(d.yaw), [fx, fz] = forward(d.yaw);
  g.emit('shot', {
    s: cat.seat, q: d.q, b: cat.blaster, from: [cm(body.x + fx * 0.32 + rx * 0.14), cm(body.y + (cat.role === 'patrol' ? 0.44 : 0.3)), cm(body.z + fz * 0.32 + rz * 0.14)],
    to, hits, target, back: back || decoys.length ? 1 : 0, soak: Math.round(dealt), c: charge,
  });
  for (const [hider, n] of soaked) soak(g, hider, n, cat);
  // Nothing of this costs anything while everybody is only playing around in the yard.
  if (yard) return true;
  for (const h of g.dryHiders())
    if (!soaked.has(h) && to.some((p) => Math.hypot(p[0] - h.body.x, p[2] - h.body.z) < 0.5 + (h.kind >= 0 ? KINDS[h.kind].w / 2 : 0.2) && Math.abs(p[1] - h.body.y - 0.3) < 1)) {
      h.stats.misses++;
      g.send(h, 'you.near');
      g.nerve(h, NERVE.miss, 'miss');
      h.mind?.near?.(g, h, cat);
    }
  if (soaked.size) return true;
  if (decoys.length) {
    for (const m of decoys) breakDecoy(g, m, cat);
    // The decoy itself has paid its owner already, so nobody earns twice.
    backfire(g, cat, HIDER.decoy.price, null, -1);
  } else if (back) backfire(g, cat, b.backfire * (cat.mods.backfire ?? 1), g.space.props.get(innocents[0]), innocents[0]);
  return true;
}
export function breakDecoy(g, m, by) {
  const owner = g.cat(m.by);
  g.emit('decoyhit', { m: m.id, at: at3(m), by: by?.seat ?? -1 });
  g.dropMover(m);
  if (owner && owner.role === 'hider') g.nerve(owner, NERVE.decoy, 'decoy');
}
function backfire(g, cat, price, where, prop) {
  const r = g.r;
  cat.stats.backfires++;
  cat.lastBack = g.time;
  r.hurt++;
  if (prop >= 0) r.sorry[prop] = (r.sorry[prop] ?? 0) + 1;
  g.points(cat, POINTS.backfire);
  if (cat.mods.freeBackfire > 0) cat.mods.freeBackfire--;
  else if (cat.dryUntil > g.time && cat.umbrella > 0) cat.umbrella--;
  else cat.dry = Math.max(0, cat.dry - price / CATS.patrol.dry);
  pose(g, cat, 'flinch', 0.45);
  // Somebody made that lamp twitch.
  const ghost = prop >= 0 ? r.haunts.get(prop) : null;
  if (ghost && g.time - ghost.at < GHOST.credit * 1000) {
    const by = g.cat(ghost.seat);
    if (by?.role === 'ghost') {
      by.stats.hauntHits++;
      g.points(by, POINTS.haunt);
      g.send(by, 'you.nerve', { n: POINTS.haunt, why: 'haunt' });
    }
  }
  if (where) for (const h of g.dryHiders()) if (flat(h.body, where) < 4) g.nerve(h, NERVE.miss, 'backfire');
  cat.mind?.sorry?.(g, cat, prop);
  if (cat.dry <= 1e-6) sitDown(g, cat);
}
/** Soaked: five seconds of shivering */
export function sitDown(g, cat) {
  cat.dry = 0;
  cat.soakedUntil = Math.round(g.time + TIMES.soaked * 1000);
  cat.soakedFrom = g.time;
  cat.stats.soaked++;
  g.emit('soaked', { s: cat.seat, at: at3(cat.body) });
}
/** Water on a hider. n = points of soak */
export function soak(g, cat, n, by) {
  const r = g.r, b = cat.body;
  if (isYard(r)) {
    if (cat.mover >= 0) {
      g.emit('burst', { s: cat.seat, m: cat.mover, at: at3(b), kind: cat.kind });
      g.undress(cat);
    }
    pose(g, cat, 'flinch', 0.5);
    g.send(cat, 'you.hit', { dry: 1, by: by.seat, bolt: 0 });
    return;
  }
  if (cat.out || cat.role !== 'hider') return;
  let share = n / g.maxDry(cat);
  // The seat of somebody whose connection broke is only half as wet.
  if (cat.away) share *= 0.5;
  // Bots never finish a person in the first seconds.
  if (by?.driven && !cat.bot && r.phase === 'hunt' && g.time - r.since < SUSPICION.mercy * 1000) share = Math.min(share, Math.max(0, cat.dry - 0.12));
  if (share <= 0) return;
  cat.dry = Math.max(0, cat.dry - share);
  cat.lastHit = cat.lastWater = g.time;
  cat.hits = (cat.hits ?? 0) + 1;
  g.onSoak?.(cat, by);
  if (by) {
    cat.soaks.push([by.seat, share, g.time]);
    cat.lastBy = by.seat;
  }
  if (cat.dry <= 1e-6) return caught(g, cat, by);
  const m = r.movers.get(cat.mover);
  if (m) {
    g.loosen(m);
    // Legs decide faster than heads.
    if (cat.locked && g.time >= cat.at.auto) {
      leaveCarrier(g, cat);
      g.unlock(cat);
      cat.at.auto = g.time + HIDER.bolt.auto * 1000;
      run(g, cat);
    }
  }
  g.send(cat, 'you.hit', { dry: Math.round(cat.dry * 100) / 100, by: by?.seat ?? -1, bolt: Math.round(cat.boltUntil) });
  by?.mind?.got?.(g, by, cat);
  cat.mind?.hit?.(g, cat, by);
}
export function caught(g, cat, by) {
  const r = g.r, b = cat.body, kind = cat.kind, color = cat.color;
  if (cat.lock) cat.lock.end = 1;
  g.closeStory(cat);
  cat.story ??= { kind: Math.max(0, kind), color, x: b.x, y: b.y, z: b.z, yaw: b.yaw, walked: {}, looked: {}, secs: 0 };
  cat.out = true;
  cat.outAt = g.time;
  if (!r.caught.length) cat.stats.firstCaught++;
  r.caught.push(cat.seat);
  r.lastCatch = g.time;
  g.undress(cat);
  let assist = -1;
  if (by) {
    by.stats.catches++;
    by.dry = Math.min(1, by.dry + PATROL.drying.catch / CATS.patrol.dry);
    g.points(by, r.plan.catch);
    const share = {};
    for (const [seat, n, time] of cat.soaks) if (seat !== by.seat && g.time - time < POINTS.assistFor * 1000) share[seat] = (share[seat] ?? 0) + n;
    for (const [seat, n] of Object.entries(share)) {
      const helper = g.cat(Number(seat));
      if (n < POINTS.assistShare || !helper) continue;
      helper.stats.assists++;
      g.points(helper, POINTS.assist);
      assist = Number(seat);
    }
    const grudge = (g.s.match.grudges[cat.seat] ??= {});
    grudge[by.seat] = (grudge[by.seat] ?? 0) + 1;
    by.mind?.caught?.(g, by, cat);
  }
  g.emit('caught', { s: cat.seat, by: by?.seat ?? -1, kind, at: at3(b), left: g.dryHiders().length, assist });
  g.ctx.save();
  g.onCaught?.(cat, by);
}

// ---- patrol --------------------------------------------------------------------------------------------------------

export function stomp(g, cat) {
  const r = g.r, S = PATROL.stomp, b = cat.body, reach = S.reach + (cat.mods.stompReach ?? 0);
  if (cat.role !== 'patrol' || !isLive(r) || g.time < cat.soakedUntil) return g.no(cat, 'stomp', 'phase');
  if (g.time < cat.at.stomp - 250) return g.no(cat, 'stomp', 'wait');
  cat.at.stomp = g.time + (S.every + (cat.mods.stompEvery ?? 0)) * 1000 * (g.pressure() ? 0.5 : 1);
  pose(g, cat, 'stomp', 0.6);
  const id = ++g.s.count;
  g.emit('stomp', { s: cat.seat, at: at3(b), id, when: Math.round(g.time), reach });
  for (const h of g.dryHiders()) {
    if (h.mover < 0 || Math.abs(h.body.y - b.y) > S.height) continue;
    const d = flat(h.body, b), m = r.movers.get(h.mover);
    if (d > reach - 0.12 || !['still', 'turn', 'carried'].includes(m.act)) continue;
    const moment = g.time + (S.delay + S.perMetre * d) * 1000, seat = g.byIndex.get(h.seat);
    if (h.driven) {
      const good = g.rng.chance(h.mind?.hops ?? 0.6);
      if (good) {
        h.stats.hops++;
        g.nerve(h, NERVE.hop);
      } else r.stomps.push({ id, seat: h.seat, moment, due: moment + S.late * 1000 });
    } else r.stomps.push({ id, seat: h.seat, moment, due: moment + S.window * 1000 + (seat?.isHost ? 130 : 640) });
  }
  return true;
}

export function swat(g, cat, { target }) {
  const r = g.r, S = PATROL.swat, b = cat.body, yard = isYard(r);
  if (g.time < cat.soakedUntil || cat.mover >= 0 || cat.out || !(yard || (cat.role === 'patrol' && isLive(r)) || (cat.role === 'hider' && (isLive(r) || r.phase === 'hide')))) return g.no(cat, 'swat', 'phase');
  if (g.time < cat.at.swat - 100) return g.no(cat, 'swat', 'wait');
  cat.at.swat = g.time + S.seconds * 1000;
  pose(g, cat, 'swat', S.seconds);
  const seat = target >= MOVER + CAT_TARGET ? target - MOVER - CAT_TARGET : -1, prey = seat >= 0 ? g.cat(seat) : null, t = prey ? { ...prey.body, kind: -1, h: 0.4 } : g.thing(target);
  if (!t || (!prey && KINDS[t.kind].cls !== 'tiny') || (prey && (prey === cat || prey.mover >= 0 || prey.out)) || flat(t, b) > S.reach + 0.75 || Math.abs(t.y - b.y) > 1.6) return g.no(cat, 'swat', 'far');
  const dir = flat(t, b) > 0.05 ? [(t.x - b.x) / flat(t, b), (t.z - b.z) / flat(t, b)] : forward(cat.lookYaw), free = Math.min(S.throw, Math.max(0, g.space.ray(t.x, t.y + 0.12, t.z, dir[0], 0, dir[1], S.throw + 0.25, { props: false }).t - 0.25));
  const land = landing(g, prey ? null : t.kind, t, dir, free, target);
  if (prey) {
    if (cat.role !== 'patrol' && !yard) return true;
    g.emit('swat', { s: cat.seat, target, from: at3(t), to: [cm(land.x), cm(land.y), cm(land.z), 0], hit: HIT.cat });
    if (cat.role === 'patrol') soak(g, prey, S.soak, cat);
    if (!prey.out) g.warp(prey, land.x, land.y, land.z);
    return true;
  }
  const yaw = wrap(t.yaw + g.rng.range(1, 3)), to = [cm(land.x), cm(land.y), cm(land.z), cm(yaw)];
  if (target < MOVER) {
    if (g.loaded(target)) return true;
    cat.stats.swats++;
    g.emit('swat', { s: cat.seat, target, from: at3(t), to, hit: HIT.prop });
    g.displace(target, { x: land.x, y: land.y, z: land.z, yaw });
    if (yard) r.tidy.push([g.time + 20000, target]);
    return true;
  }
  const m = r.movers.get(target - MOVER), owner = m.owner >= 0 ? g.cat(m.owner) : null;
  g.emit('swat', { s: cat.seat, target, from: at3(t), to, hit: owner ? HIT.hider : HIT.prop });
  if (!owner) breakDecoy(g, m, cat);
  else if (cat.role === 'patrol' || yard) {
    if (!yard) soak(g, owner, S.soak, cat);
    if (!owner.out && owner.mover >= 0) {
      g.unlock(owner);
      g.warp(owner, land.x, land.y, land.z, yaw);
      g.sync(owner);
    }
  }
  return true;
}
/** Where a knocked thing comes to rest: the farthest free place along its way */
function landing(g, kind, t, [dx, dz], free, id) {
  for (const part of [1, 0.8, 0.6, 0.4, 0.2]) {
    const x = t.x + dx * free * part, z = t.z + dz * free * part, s = g.space.support(x, z, t.y + 0.15, 0.05, { skip: id });
    if (!s || g.shut(x, z) || s.tag === 'roof') continue;
    if (kind === null ? !g.space.blocked(x, s.y + 0.02, z, 0.2, 0.4) : g.space.fits(kind, x, s.y, z, t.yaw, { skip: id }).ok) return { x, y: s.y, z };
  }
  return { x: t.x, y: t.y, z: t.z };
}

// ---- ghosts --------------------------------------------------------------------------------------------------------

export function haunt(g, cat, { target, how }) {
  const r = g.r, price = GHOST[how], b = cat.body, zoneAt = (o) => g.space.zoneAt(o.x, o.z);
  if (cat.role !== 'ghost' || !isLive(r) || g.time < cat.at.ghost) return g.no(cat, 'haunt', 'phase');
  if (energy(g, cat) + 0.05 < price) return g.no(cat, 'haunt', 'energy');
  const t = target < MOVER ? g.thing(target) : null;
  if (!t) return g.no(cat, 'haunt', 'friend');
  if (Math.hypot(t.x - b.x, t.y - b.y, t.z - b.z) > GHOST.reach + 1.6) return g.no(cat, 'haunt', 'far');
  if (g.dryHiders().some((h) => flat(h.body, t) < GHOST.clear)) return g.no(cat, 'haunt', 'friend');
  const zone = zoneAt(t);
  if (g.time < (r.zoneRest[zone] ?? 0) - 60) return g.no(cat, 'haunt', 'wait');
  r.zoneRest[zone] = g.time + GHOST.zoneRest * 1000;
  spend(g, cat, price);
  r.haunts.set(target, { seat: cat.seat, at: g.time });
  let to = [cm(t.x), Math.round(t.y * 1000) / 1000, cm(t.z), Math.round(t.yaw * 1000) / 1000];
  if (how === 'hop' && !g.loaded(target) && !g.props[target].hook) {
    for (let i = 0, a = g.rng() * 6.28; i < 8; i++, a += 0.785) {
      const x = t.x + Math.sin(a) * GHOST.hopLength, z = t.z + Math.cos(a) * GHOST.hopLength, s = g.space.support(x, z, t.y + 0.05, 0.05, { skip: target });
      if (!s || Math.abs(s.y - t.y) > 0.1 || !g.space.fits(t.kind, x, s.y, z, t.yaw, { skip: target }).ok) continue;
      to = [cm(x), Math.round(s.y * 1000) / 1000, cm(z), Math.round(wrap(t.yaw + g.rng.range(-0.25, 0.25)) * 1000) / 1000];
      if (g.space.fits(t.kind, to[0], to[1], to[2], to[3], { skip: target }).ok) g.displace(target, { x: to[0], y: to[1], z: to[2], yaw: to[3] });
      else g.displace(target, { x: to[0], y: to[1], z: to[2], yaw: (to[3] = t.yaw) });
      break;
    }
  }
  g.emit('haunt', { p: target, how, n: tauntOf(g, cat.seat), to });
  return true;
}
/** Pips a ghost has right now */
export function energy(g, cat) {
  const every = (g.r.phase === 'tail' ? GHOST.tailEvery : GHOST.every) * 1000;
  return Math.min(GHOST.energy, cat.left.energy + (g.time - cat.left.energyAt) / every);
}
function spend(g, cat, n) {
  cat.left.energy = Math.round((energy(g, cat) - n) * 100) / 100;
  cat.left.energyAt = Math.round(g.time);
}

// ---- everybody -----------------------------------------------------------------------------------------------------

/** Patrol bubbles are for everyone, hider lines only for hiders and ghosts. mark: '?' or '!' over a bot's head */
export function say(g, cat, { n, mark }) {
  if (g.time < cat.at.say - 100) return false;
  cat.at.say = g.time + (mark ? 700 : 3000);
  const side = cat.role === 'patrol' || cat.role === 'yard' ? 'patrol' : 'hider', data = { s: cat.seat, n: Math.min(n, SAY[side].length - 1), side, ...(mark ? { mark } : {}) };
  if (cat.role === 'yard') data.side = 'hider';
  if (side === 'patrol') g.emit('say', data);
  else for (const c of g.r.cats.values()) if (c.role === 'hider' || c.role === 'ghost') g.send(c, 'say', data);
  return true;
}
/** Blaster, gadget and perk: before the hunt, or while you are not in it */
export function gear(g, cat, d) {
  const saved = (g.s.gear[cat.seat] ??= { blaster: 0, gadget: 0, perk: 0 }), rows = { blaster: BLASTERS, gadget: GADGETS, perk: PERKS };
  for (const key of ['blaster', 'gadget', 'perk']) if (d[key] !== undefined && (offered(rows[key]).includes(rows[key][d[key]]) || d[key] === 0)) saved[key] = d[key];
  if (isLive(g.r) && !cat.out && cat.role !== 'ghost') return g.no(cat, 'gear', 'phase');
  equip(g, cat);
  return true;
}
export function equip(g, cat) {
  const e = g.s.gear[cat.seat] ?? { blaster: 0, gadget: 0, perk: 0 };
  cat.blaster = cat.role === 'yard' ? 0 : e.blaster;
  cat.gadget = e.gadget;
  cat.perk = e.perk;
  cat.tank = BLASTERS[cat.blaster].tank + (cat.mods.tank ?? 0);
  cat.reloadAt = 0;
  cat.left.become = g.swaps(cat);
  cat.left.gadget = offered(GADGETS).includes(GADGETS[cat.gadget]) ? GADGETS[cat.gadget].charges : 0;
}
export const aimAt = (o, t) => [yawTo(t.x - o.x, t.z - o.z), Math.atan2(t.y - o.y, Math.hypot(t.x - o.x, t.z - o.z))];
export const turnTo = (from, to, most) => from + clamp(angleDelta(from, to), -most, most);

export const VERBS = { become, lock, unlock, bolt, burst, decoy, hairball, taunt, hop, fire, reload, stomp, swat, haunt, say, gear };
/** What flow, qa and bots call besides the verbs */
export const TOOLS = { ...VERBS, dress, caught, sitDown, soak, water: (g, cat) => soak(g, cat, 999, g.patrol()[0]) };
