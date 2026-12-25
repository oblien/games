// What the world can do to people, animals and things. Every rule, contest and bot goes through these functions,
// so events, awards and edge cases (immunity, loads, carried animals) are handled in one place.
import { ANIMALS, BODY, ITEMS, LOADS, MAX_ITEMS, SHOVE, THROW } from '../data/rules.js';
import { VILLAGERS } from '../data/villagers.js';
import { loadMax, newItem } from './state.js';
import { paysAt } from './aim.js';

export const talentOf = (b) => VILLAGERS[b.v]?.mods ?? {};
export const count = (b, key, n = 1) => (b.stats[key] = (b.stats[key] ?? 0) + n);
/** Counter that keeps the best value instead of the sum */
export const best = (b, key, n) => (b.stats[key] = Math.max(b.stats[key] ?? 0, n));
const r2 = (v) => Math.round(v * 100) / 100;
/** In ids of a load of kind `body` animals (Bato) are numbered from here on */
export const BEAST_OF_BURDEN = 100;

/** Stars for a house. b: who earned them (Family Book and awards). */
export function bank(g, house, n, why, x = 0, z = 0, b = null) {
  if (house < 0 || !n || g.m.kind === 'yard') return;
  g.m.houseList[house].banked += n;
  if (b) count(b, 'stars', n);
  g.emit('bank', { h: house, n, why, x: r2(x), z: r2(z), ...(b ? { b: b.id } : {}) });
}

// ---- people ----------------------------------------------------------------------------------------------------
const FREE = new Set(['go', 'cheer', 'sulk', 'wave', 'shiver', 'serve']);
/** Can this villager act and be controlled right now? */
export const free = (b) => FREE.has(b.mode);
/** Put a villager into a mode for a while. Ends in 'go' (step in sim.js). */
export function mode(g, b, name, ms) {
  b.mode = name;
  b.until = g.now + ms;
  b.work = null;
  b.prog = 0;
}
/**
 * Knock a villager down: flies `far` metres in direction (dx, dz), loses the load, lies for downMs.
 * big: a big move, nobody can touch the target for BIG_IMMUNE afterwards. sheep: Baba Stana does not fall to those.
 * @returns {boolean} false when the target is immune, asleep in the air or steady
 */
export function knock(g, t, dx, dz, { by = null, why = 'shove', far = SHOVE.fly, downMs = SHOVE.downMs, force = false, big = false, sheep = why === 'ram' } = {}) {
  if (sheep && talentOf(t).steady) return false;
  if (!force && (g.now < t.safeAt || t.mode === 'air' || t.mode === 'down' || t.mode === 'lifted' || t.mode === 'float')) return false;
  const n = Math.hypot(dx, dz) || 1, fly = 0.24 + far * 0.055;
  spill(g, t);
  mode(g, t, 'air', 0);
  t.vx = ((dx / n) * far) / fly;
  t.vz = ((dz / n) * far) / fly;
  t.vy = (BODY.gravity * fly) / 2;
  t.up = Math.max(t.up, 0.05);
  t.until = g.now + fly * 1000 + Math.max(150, downMs + (talentOf(t).downMs ?? 0));
  t.safeAt = t.until + (big ? SHOVE.bigImmuneMs : SHOVE.immuneMs);
  t.yaw = Math.atan2(-dx, -dz);
  t.next = null;
  count(t, 'falls');
  if (by && by !== t) count(by, 'hits');
  g.emit('hit', { ...(by ? { b: by.id } : {}), t: t.id, why, x: r2(t.x), z: r2(t.z), yaw: r2(Math.atan2(dx, dz)), far });
  return true;
}
/** Team mates, sheep and gusts only make people stumble. The load stays. */
export function stumble(g, t, ms = SHOVE.mateStumbleMs) {
  if (!free(t) || talentOf(t).steady) return;
  mode(g, t, 'stumble', ms);
  g.emit('stumble', { t: t.id, x: r2(t.x), z: r2(t.z) });
}

// ---- loads -----------------------------------------------------------------------------------------------------
export function clearLoad(b) {
  b.load = 'none';
  b.n = 0;
  b.ids = [];
  b.keep = 0;
}
/** Is there room on this back for one more of this kind? */
export const roomFor = (b, kind) => (b.load === 'none' || !b.n || b.load === kind) && b.n < loadMax(kind, talentOf(b));
/** One more piece on the back. */
export function take(g, b, kind) {
  if (b.load !== kind) {
    b.load = kind;
    b.n = 0;
    b.ids = [];
    b.keep = 0;
  }
  b.n++;
}
/** The person or ram somebody carries overhead gets free, with a little hop to the side. */
function freeLifted(g, b, speed = 1.6) {
  const id = b.ids[0], side = b.yaw + 1.2, vx = Math.sin(side) * speed, vz = Math.cos(side) * speed;
  if (id >= BEAST_OF_BURDEN) {
    const a = g.animal(id - BEAST_OF_BURDEN);
    if (a) Object.assign(a, { mode: 'air', by: null, vx, vz, vy: 1, until: g.now + 2000 });
    return;
  }
  const t = g.body(id);
  if (!t || t.mode !== 'lifted') return;
  Object.assign(t, { mode: 'air', vx, vz, vy: 1, until: g.now, work: null, prog: 0 });
  t.safeAt = g.now + SHOVE.immuneMs;
}
/** Everything on the back falls off (or n pieces from the top). Animals run, goods scatter, milk is spilt. */
export function spill(g, b, n = b.n) {
  if (!b.n || b.load === 'none') return;
  const kind = b.load, lost = Math.min(n, b.n);
  g.emit('spill', { b: b.id, k: kind, n: lost, x: r2(b.x), z: r2(b.z) });
  if (kind === 'body') freeLifted(g, b);
  else if (LOADS[kind].alive) {
    for (const id of b.ids.slice(b.n - lost)) release(g, g.animal(id), b.x + g.rng.range(-0.4, 0.4), b.z + g.rng.range(-0.4, 0.4), 'flee');
  } else if (LOADS[kind].item) {
    if (kind === 'hay') count(b, 'dropped', lost);
    for (let i = 0; i < lost; i++) {
      const a = g.rng() * 6.28, v = g.rng.range(1, 3.2);
      spawnItem(g, kind, b.x, b.z, { up: 1.1 + i * 0.25, vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: g.rng.range(1, 3), by: b.id });
    }
  }
  b.n -= lost;
  if (b.n <= 0) clearLoad(b);
  else b.ids = b.ids.slice(0, b.n);
}
/** Put the load down without a fuss: sheep stand in front, goods lie at the feet. Before a contest, or with USE. */
export function putDown(g, b, quiet = false) {
  if (!b.n || b.load === 'none') return;
  const kind = b.load, sx = Math.sin(b.yaw), sz = Math.cos(b.yaw);
  if (!quiet) g.emit('spill', { b: b.id, k: kind, n: 0, x: r2(b.x), z: r2(b.z) });
  if (kind === 'body') freeLifted(g, b, 0.5);
  else if (LOADS[kind].alive) b.ids.forEach((id, i) => {
    const spot = { x: b.x + sx * 0.75 + (i ? sz * 0.6 : 0), z: b.z + sz * 0.75 - (i ? sx * 0.6 : 0) };
    release(g, g.animal(id), spot.x, spot.z, 'graze', 900);
  });
  else if (LOADS[kind].item) for (let i = 0; i < b.n; i++) spawnItem(g, kind, b.x + sx * 0.6 + g.rng.range(-0.4, 0.4), b.z + sz * 0.6 + g.rng.range(-0.4, 0.4), { up: 0.3 + i * 0.3, by: b.id });
  clearLoad(b);
}
/** Put an animal on somebody's shoulders. */
export function lift(g, b, a) {
  const { ground, m } = g, fold = ground.foldAt(a.x, a.z);
  if (b.load !== a.kind) {
    b.load = a.kind;
    b.n = 0;
    b.ids = [];
  }
  if (a.mode === 'drag' || a.mode === 'float') {
    if (a.mode === 'drag') for (const w of m.beasts) if (w.prey === a.id) Object.assign(w, { prey: -1, mode: 'flinch', until: g.now + 900 });
    a.savedBy = b.id;
    a.savedAt = g.now;
    count(b, 'saved');
  }
  b.ids.push(a.id);
  b.n = b.ids.length;
  b.keep = fold >= 0 && m.homes[fold].house === b.house ? fold + 1 : 0;
  // Where she stood a moment ago: a rival who grabs there within 0.3 s gets a tug instead of nothing.
  a.wasX = a.x;
  a.wasZ = a.z;
  a.mode = 'carried';
  a.by = b.id;
  a.vx = a.vz = a.vy = 0;
  a.fold = -1;
  a.dog = -1;
  a.last = b.id;
  a.lastAt = g.now;
  count(b, 'lifts');
  g.emit('grab', { b: b.id, k: a.kind, a: a.id });
}
/** An animal gets its own legs back. */
export function release(g, a, x, z, how = 'walk', ms = 900) {
  if (!a) return;
  Object.assign(a, { mode: how, by: null, x, z, up: 0, vx: 0, vz: 0, vy: 0, until: g.now + ms, fold: -1 });
  if (how === 'flee') {
    const w = g.rng() * 6.28, v = ANIMALS[a.kind].run * 0.7;
    a.vx = Math.sin(w) * v;
    a.vz = Math.cos(w) * v;
  }
}
/** @returns {import('./state.js').Item|null} */
export function spawnItem(g, kind, x, z, o = {}) {
  const items = g.m.items;
  if (items.length >= MAX_ITEMS) {
    const old = items.findIndex((i) => i.kind === 'hay' && !i.move);
    if (old < 0) return null;
    items.splice(old, 1);
  }
  g.m.nextId = (g.m.nextId % 127) + 1;
  while (items.some((i) => i.id === g.m.nextId)) g.m.nextId = (g.m.nextId % 127) + 1;
  const item = newItem({ id: g.m.nextId, kind, x, z, at: g.now, move: true, yaw: g.rng() * 6.28, ...o });
  items.push(item);
  return item;
}
export function removeItem(g, item) {
  const i = g.m.items.indexOf(item);
  if (i >= 0) g.m.items.splice(i, 1);
}

// ---- throwing --------------------------------------------------------------------------------------------------
/** Aim help: turns up to 25 degrees towards a rival, a mate with room on the back, or the own station. A nearer target shortens the throw. */
function aimHelp(g, b, kind, how) {
  const far = how.roll ? 10 : how.far, t = (how.ms || 900) / 1000, sx = Math.sin(b.yaw), sz = Math.cos(b.yaw);
  let top = THROW.helpCos, found = null;
  const offer = (x, z, bonus, reach = far + 1) => {
    const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz);
    if (d < 0.7 || d > reach) return;
    const cos = (dx * sx + dz * sz) / d;
    if (cos > THROW.helpCos && cos + bonus > top) {
      top = cos + bonus;
      found = { yaw: Math.atan2(dx, dz), d };
    }
  };
  for (const o of g.m.bodies) {
    if (o === b || o.mode === 'lifted' || o.mode === 'float') continue;
    const mate = g.sameSide(o, b);
    if (mate && (how.roll || kind === 'snowball' || kind === 'torch' || !roomFor(o, kind))) continue;
    offer(o.x + o.vx * t * 0.7, o.z + o.vz * t * 0.7, mate ? 0.02 : 0.04);
  }
  if (kind === 'snowball' || kind === 'torch') for (const w of g.m.beasts) if (w.kind !== 'dog') offer(w.x + w.vx * t * 0.7, w.z + w.vz * t * 0.7, 0.06);
  const pays = paysAt(g.scene, b);
  if (pays) offer(pays.x, pays.z, 0.05, far + (how.roll ? 0 : 2));
  return found;
}
/** The whole load flies. Direction is where the villager looks, with a little help. */
export function throwLoad(g, b) {
  const kind = b.load, how = THROW[kind];
  if (!b.n || !how) return false;
  const help = aimHelp(g, b, kind, how);
  if (help) b.yaw = help.yaw;
  const sx = Math.sin(b.yaw), sz = Math.cos(b.yaw), t = (how.ms || 1) / 1000, far = help && !how.roll ? Math.min(how.far, Math.max(1.6, help.d)) : how.far, v = far / t, vy = BODY.gravity * t * 0.5 - 1.5 / t;
  g.emit('throw', { b: b.id, k: kind, yaw: r2(b.yaw) });
  if (kind === 'body') {
    const id = b.ids[0], who = id >= BEAST_OF_BURDEN ? g.animal(id - BEAST_OF_BURDEN) : g.body(id);
    if (who) {
      Object.assign(who, { x: b.x + sx * 0.4, z: b.z + sz * 0.4, up: 1.6, vx: sx * v, vz: sz * v, vy, mode: 'air', until: g.now + how.ms + THROW.hitDownMs, yaw: b.yaw });
      if (id >= BEAST_OF_BURDEN) Object.assign(who, { by: null, last: b.id, lastAt: g.now, until: g.now + 5000 });
      else {
        Object.assign(who, { work: null, prog: 0, safeAt: who.until + SHOVE.bigImmuneMs });
        count(who, 'falls');
        if (!g.sameSide(who, b)) count(b, 'hits');
        g.emit('hit', { b: b.id, t: who.id, why: 'thrown', x: r2(b.x), z: r2(b.z), yaw: r2(b.yaw), far });
      }
    }
  } else if (LOADS[kind].alive) {
    b.ids.forEach((id, i) => {
      const a = g.animal(id);
      release(g, a, b.x + sx * 0.4, b.z + sz * 0.4, 'air', 5000);
      Object.assign(a, { up: 1.5, vx: sx * v + (i ? sz : 0) * 0.8, vz: sz * v - (i ? sx : 0) * 0.8, vy, last: b.id, lastAt: g.now, hot: g.now + how.ms + 100 });
    });
  } else if (ITEMS[kind]) {
    for (let i = 0; i < b.n; i++) {
      const turn = (i - (b.n - 1) / 2) * (help ? 0.05 : 0.14), dx = Math.sin(b.yaw + turn), dz = Math.cos(b.yaw + turn);
      if (how.roll) spawnItem(g, kind, b.x + sx * 0.9 + dz * i * 0.9, b.z + sz * 0.9 - dx * i * 0.9, { vx: dx * how.roll, vz: dz * how.roll, by: b.id, yaw: b.yaw, hot: g.now + 60000 });
      else spawnItem(g, kind, b.x + sx * 0.4, b.z + sz * 0.4, { up: 1.5, vx: dx * v * (1 - i * 0.03), vz: dz * v * (1 - i * 0.03), vy, by: b.id, hot: g.now + how.ms + 150, until: kind === 'torch' ? g.now + 6000 : 0 });
    }
  }
  clearLoad(b);
  mode(g, b, 'throw', 220);
  count(b, 'throws');
  return true;
}

// ---- animals ---------------------------------------------------------------------------------------------------
const DEAF = new Set(['carried', 'drag', 'lost', 'sleep', 'float', 'air', 'hop', 'tug']);
/** Run away from a point */
export function panic(g, a, x, z, ms) {
  if (DEAF.has(a.mode) || a.kind === 'bato' || a.held) return;
  const dx = a.x - x, dz = a.z - z, n = Math.hypot(dx, dz) || 1, v = ANIMALS[a.kind].run;
  a.mode = 'flee';
  a.until = g.now + ms;
  a.dog = -1;
  a.vx = (dx / n) * v;
  a.vz = (dz / n) * v;
}
/** The animal belongs to this house now. from >= 0: somebody lost it. b: whoever brought it. */
export function collar(g, a, house, b = null) {
  const from = a.collar - 1;
  if (from === house || house < 0) return;
  a.collar = house + 1;
  if (b && b.house === house) {
    count(b, 'delivered');
    if (from >= 0) count(b, 'stolen');
  } else if (b) count(b, 'wrong');
  g.emit('collar', { a: a.id, h: house, from, ...(b ? { b: b.id } : {}) });
}
