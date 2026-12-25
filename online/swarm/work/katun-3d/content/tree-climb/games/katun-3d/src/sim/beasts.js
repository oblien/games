// CORE. Wolves, Old Grey, the bear and two kinds of dogs. Nobody is ever hurt: wolves carry sheep off to a card game.
import { BEAR, DOG, SHOUT, STARS, WOLF } from '../data/rules.js';
import { EFFECTS } from '../data/blueprints.js';
import { SPAN } from '../data/seasons.js';
import { BIG } from '../data/villagers.js';
import { bank, count, knock, panic, release, removeItem } from './acts.js';
import { flockIn, leader } from './score.js';
import { lightOf, newBeast } from './state.js';
import { WHO } from './ground.js';

const r2 = (v) => Math.round(v * 100) / 100;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const say = (g, w, what, more) => g.emit('wolf', { what, id: w.id, x: r2(w.x), z: r2(w.z), ...more });
const GREY_HP = SPAN.greyHits;

function add(g, o) {
  const { beasts } = g.m, id = Array.from({ length: 12 }, (_, i) => i).find((i) => !beasts.some((w) => w.id === i));
  if (id === undefined) return null;
  const w = newBeast({ id, act: 0, at: 0, ...o });
  beasts.push(w);
  return w;
}
const remove = (g, w) => {
  const i = g.m.beasts.indexOf(w);
  if (i >= 0) g.m.beasts.splice(i, 1);
};
/** Which fold do they want? The leader's more often than not. */
function victim(g) {
  const { m, rng } = g, full = m.homes.map((h, p) => p).filter((p) => m.homes[p].house >= 0 && !m.homes[p].dark && flockIn(g, p).length), first = m.houses > 1 ? leader(g) : -1;
  if (!full.length) return rng.int(0, 2);
  const lead = full.filter((p) => m.homes[p].house === first);
  return lead.length && rng.chance(WOLF.leader) ? rng.pick(lead) : rng.pick(full);
}
/** A pack appears. grey: with Old Grey. home: only this fold. wild: hunts what is still up on the pasture (Summer dusk). */
export function spawnWolves(g, n, { grey = 0, home = -1, wild = false } = {}) {
  const { m, ground, rng } = g;
  for (let i = 0; i < n + grey; i++) {
    const p = home >= 0 ? home : victim(g), old = i >= n, den = wild ? { x: (i % 2 ? 1 : -1) * 17.2, z: -21.5 - (i >> 1) * 2 } : ground.map.homes[p].den;
    const w = add(g, { kind: old ? 'grey' : 'wolf', hp: old ? GREY_HP : SPAN.wolfHits, x: den.x + rng.range(-1.2, 1.2), z: den.z + rng.range(-1.2, 1.2), home: p, mode: 'howl', until: g.now + 500 + i * 250, den: { x: den.x, z: den.z } });
    if (!w) return;
    if (old) m.grey = [0, 0, 0];
    if (i === 0 || old) say(g, w, 'howl');
  }
}
/** Dawn: they all go home. */
export function dismissWolves(g) {
  for (const w of g.m.beasts) if (w.kind === 'wolf' || w.kind === 'grey') {
    freePrey(g, w);
    if (w.mode !== 'star') Object.assign(w, { mode: 'flee', hp: 0, until: g.now + 4000 });
  }
}
/** The sheep in its teeth stands on its own legs again. b: who made him let go. */
export function freePrey(g, w, b = null) {
  const a = w.prey >= 0 ? g.animal(w.prey) : null;
  w.prey = -1;
  if (!a || a.mode !== 'drag' || a.by !== w.id) return;
  release(g, a, a.x, a.z, 'stare', 700);
  if (b) {
    Object.assign(a, { savedBy: b.id, savedAt: g.now });
    count(b, 'saved');
  }
  say(g, w, 'free', { a: a.id });
}
/** Bato sends a wolf to the sky. Old Grey only loses his dignity. */
export function starWolf(g, w, ram, by) {
  if (w.kind === 'grey') {
    w.hp = Math.max(1, w.hp - 3);
    Object.assign(w, { mode: 'flinch', until: g.now + 900, vx: ram.vx * 0.8, vz: ram.vz * 0.8 });
  } else Object.assign(w, { mode: 'star', until: g.now + 900, vx: ram.vx * 0.7, vz: ram.vz * 0.7, hp: 0 });
  if (by) count(by, 'wolves');
  say(g, w, 'star');
}
/**
 * A shove, a torch, a snowball, a slipper, a wheel or a flying ewe hits a beast.
 * @returns {boolean} false: it did not notice
 */
export function hitBeast(g, b, w, why = 'shove') {
  const { now, m } = g;
  if (w.kind === 'dog' || w.mode === 'star' || now < w.act) return false;
  if (w.kind === 'bear') {
    if (w.mode !== 'sit' && w.mode !== 'eat') return false;
    // He takes that personally.
    if (b) Object.assign(w, { mode: 'swat', until: now + 260, yaw: Math.atan2(b.x - w.x, b.z - w.z) });
    return true;
  }
  if (w.hp <= 0) return false;
  const dx = b ? w.x - b.x : w.vx, dz = b ? w.z - b.z : w.vz, d = Math.hypot(dx, dz) || 1, grey = w.kind === 'grey';
  w.hp--;
  w.act = now + 260;
  if (b) count(b, 'wolves');
  say(g, w, 'hit');
  if (grey && b) {
    const n = (m.grey[b.house] = (m.grey[b.house] ?? 0) + 1);
    if (n <= STARS.greyMax) bank(g, b.house, STARS.greyHit, 'grey', w.x, w.z, b);
    if (w.hp <= 0) bank(g, b.house, STARS.greyLast, 'grey', w.x, w.z, b);
  }
  if (w.hp <= 0 || (grey && w.hp % 2 === 0)) freePrey(g, w, b);
  if (w.hp <= 0) {
    Object.assign(w, { mode: 'flee', until: now + 9000 });
    say(g, w, 'flee');
    if (grey) for (const o of m.beasts) if (o.kind === 'wolf' && o.hp > 0) hitBeast(g, null, Object.assign(o, { hp: 1, act: 0 }));
    return true;
  }
  const kick = WOLF.knock / (WOLF.hurtMs / 1000) * (grey ? 1 : 1.6);
  Object.assign(w, { mode: 'flinch', until: now + WOLF.hurtMs, vx: (dx / d) * kick, vz: (dz / d) * kick, at: 0 });
  return true;
}
/** Somebody shouts at it. */
export function hearShout(g, b, w) {
  const { now, m } = g;
  if ((w.kind === 'wolf' || w.kind === 'grey') && w.hp > 0 && w.mode !== 'star') {
    Object.assign(w, { mode: 'flinch', until: now + (w.kind === 'grey' ? SHOUT.flinchMs * 0.4 : SHOUT.flinchMs), vx: 0, vz: 0, at: 0 });
    return;
  }
  if (w.kind === 'dog') {
    const owner = g.body(w.prey);
    if (owner && !g.sameSide(owner, b)) {
      for (const a of m.animals) if (a.dog === owner.id) a.dog = a.goal = -1;
      w.until = Math.min(w.until, now + 500);
    } else if (w.guard && m.homes[w.home].house !== b.house) w.act = now + 1500;
    return;
  }
  if (w.kind !== 'bear' || w.mode === 'flee' || w.mode === 'wave') return;
  g.emit('bear', { what: 'shout', x: r2(w.x), z: r2(w.z), t: b.id });
  w.hits[m.houses > 1 ? b.house : b.id] = { at: now, b: b.id };
  const fresh = Object.values(w.hits).filter((h) => now - h.at <= SHOUT.duoMs), need = m.houses > 1 ? 2 : Math.min(m.bodies.length, m.bodies.length > 4 ? 3 : 2);
  if (fresh.length < need) return;
  const paid = new Set();
  for (const h of fresh) {
    const one = g.body(h.b);
    if (!one || paid.has(one.house)) continue;
    paid.add(one.house);
    bank(g, one.house, STARS.bear, 'bear', w.x, w.z, one);
  }
  g.emit('bear', { what: 'duo', x: r2(w.x), z: r2(w.z) });
  Object.assign(w, { mode: 'flee', until: now + 2600 });
}

// ---- wolves ----------------------------------------------------------------------------------------------------
/** Is this point inside the light of a burning fire? Returns the fire. */
export function litBy(g, x, z, less = 0) {
  for (let p = 0; p < 3; p++) {
    const r = lightOf(g.m.homes[p]), f = g.ground.map.homes[p].fire;
    if (r > 0 && Math.hypot(x - f.x, z - f.z) < r - less) return { x: f.x, z: f.z, r };
  }
  return null;
}
function go(g, w, x, z, speed, dt, face = true) {
  const { ground, moving, now } = g;
  w.way ??= { x, z, at: 0 };
  if (now >= w.way.at) {
    ground.way(w.x, w.z, x, z, WHO.foe, moving, w.way);
    w.way.at = now + 300 + w.id * 7;
  }
  const dx = w.way.x - w.x, dz = w.way.z - w.z, d = Math.hypot(dx, dz) || 1, k = Math.min(1, 8 * dt), v = Math.min(speed, d / dt);
  w.vx += ((dx / d) * v - w.vx) * k;
  w.vz += ((dz / d) * v - w.vz) * k;
  w.x += w.vx * dt;
  w.z += w.vz * dt;
  ground.push(w, 0.45, WHO.foe, moving);
  if (face && Math.hypot(w.vx, w.vz) > 0.2) w.yaw = Math.atan2(w.vx, w.vz);
}
/** A sheep this wolf may take */
function prey(g, w) {
  const { m } = g, grey = w.kind === 'grey';
  let best = null, near = Infinity;
  for (const a of m.animals) {
    if (a.kind === 'bato' || a.held || ['carried', 'lost', 'sleep', 'air', 'hop', 'float', 'drag', 'tug'].includes(a.mode)) continue;
    if (!grey && litBy(g, a.x, a.z)) continue;
    if (m.beasts.some((o) => o !== w && o.prey === a.id)) continue;
    const d = dist(a, w) + (a.fold === w.home ? 0 : a.fold < 0 ? 6 : 14);
    if (d < near) (near = d), (best = a);
  }
  return best;
}
function stepWolf(g, w, dt) {
  const { m, now, rng, ground, moving } = g, grey = w.kind === 'grey';
  if (w.mode === 'star') {
    w.up = Math.min(6.2, w.up + 9 * dt);
    w.x += w.vx * dt;
    w.z += w.vz * dt;
    return now >= w.until && remove(g, w);
  }
  if (w.hp <= 0 || w.mode === 'flee') {
    w.mode = 'flee';
    go(g, w, w.den?.x ?? 0, w.den?.z ?? -30, WOLF.flee, dt);
    if (now >= w.until || (w.den && dist(w, w.den) < 1.6)) remove(g, w);
    return;
  }
  const a = w.prey >= 0 ? g.animal(w.prey) : null, drags = a?.mode === 'drag' && a.by === w.id;
  // Torches: nobody comes near, and whoever is touched is burnt.
  for (const b of m.bodies) if (b.load === 'torch' && b.n) {
    const d = dist(b, w);
    if (d < WOLF.burn && now >= w.act) {
      hitBeast(g, b, w, 'torch');
      w.act = now + WOLF.burnMs;
      return;
    }
    if (d < WOLF.torch && !drags) {
      w.mode = 'run';
      w.at = 0;
      w.way = null;
      go(g, w, w.x + ((w.x - b.x) / d) * 3, w.z + ((w.z - b.z) / d) * 3, WOLF.run, dt);
      return;
    }
  }
  if (w.mode === 'flinch' || w.mode === 'howl') {
    if (now < w.until) {
      const k = Math.max(0, 1 - 4 * dt);
      w.x += w.vx * dt;
      w.z += w.vz * dt;
      w.vx *= k;
      w.vz *= k;
      ground.push(w, 0.45, WHO.foe, moving);
      if (drags) trail(a, w);
      return;
    }
    w.mode = drags ? 'drag' : 'run';
  }
  if (drags) {
    w.mode = 'drag';
    const den = w.den ?? ground.map.homes[w.home].den;
    go(g, w, den.x, den.z, grey ? WOLF.greyDrag : SPAN.wolfDrag, dt);
    trail(a, w);
    if (dist(w, den) < 1.7) {
      Object.assign(a, { mode: 'lost', by: null, up: 0, fold: -1 });
      say(g, w, 'gone', { a: a.id });
      remove(g, w);
    }
    return;
  }
  if (!a || now >= w.at || ['carried', 'lost', 'sleep', 'air', 'hop', 'float', 'drag', 'tug'].includes(a.mode) || (!grey && litBy(g, a.x, a.z))) {
    if (w.mode !== 'grab' || !a || a.mode !== 'stare') {
      const next = prey(g, w);
      if (w.mode === 'grab') w.mode = 'run';
      w.prey = next?.id ?? -1;
      w.at = now + 900;
      if (!next) {
        // Everything stands in the light: circle around it, and try the neighbours after a while.
        w.mode = 'sneak';
        if (!w.turn || now > w.turn) (w.turn = now + rng.range(3500, 6000)), (w.home = victim(g)), (w.side = rng.sign());
        const f = ground.map.homes[w.home].fire, r = Math.max(4, lightOf(m.homes[w.home])) + 1.6, t = Math.atan2(w.x - f.x, w.z - f.z) + 0.35 * w.side;
        go(g, w, f.x + Math.sin(t) * r, f.z + Math.cos(t) * r, WOLF.sneak, dt);
        shy(g, w);
        return;
      }
    }
  }
  const t = w.prey >= 0 ? g.animal(w.prey) : null;
  if (!t) return;
  const d = dist(w, t);
  if (w.mode === 'grab') {
    if (d > 1.9 || t.mode !== 'stare') {
      w.mode = 'run';
      w.at = 0;
      return;
    }
    t.until = now + 300;
    w.yaw = Math.atan2(t.x - w.x, t.z - w.z);
    if (now < w.until) return;
    Object.assign(t, { mode: 'drag', by: w.id, vx: 0, vz: 0, fold: -1, dog: -1, goal: -1 });
    w.mode = 'drag';
    w.way = null;
    say(g, w, 'grab', { a: t.id });
    return;
  }
  if (d < WOLF.reach) {
    const wall = t.fold >= 0 && g.built(t.fold, 'wall') ? EFFECTS.wall.wolfMs : 0;
    Object.assign(w, { mode: 'grab', until: now + (grey ? WOLF.greyGrabMs : SPAN.wolfGrab) + wall, vx: 0, vz: 0 });
    Object.assign(t, { mode: 'stare', until: now + 300, vx: 0, vz: 0 });
    return;
  }
  w.mode = d < 5 ? 'sneak' : 'run';
  if (d < 5) w.way = null;
  go(g, w, t.x, t.z, d < 5 ? WOLF.sneak + (grey ? 0.8 : 0.4) : grey ? WOLF.greyRun : WOLF.run, dt);
  if (!grey) shy(g, w);
}
/** Wolves stay outside of the light */
function shy(g, w) {
  const f = litBy(g, w.x, w.z, 0.2);
  if (!f || w.kind === 'grey') return;
  const dx = w.x - f.x, dz = w.z - f.z, d = Math.hypot(dx, dz) || 1;
  w.x += (dx / d) * Math.min(0.25, f.r - d);
  w.z += (dz / d) * Math.min(0.25, f.r - d);
}
function trail(a, w) {
  const d = Math.hypot(a.x - w.x, a.z - w.z) || 1;
  a.x = w.x + ((a.x - w.x) / d) * 0.95;
  a.z = w.z + ((a.z - w.z) / d) * 0.95;
  a.yaw = Math.atan2(w.x - a.x, w.z - a.z);
  a.up = 0;
}

// ---- the bear --------------------------------------------------------------------------------------------------
/** He comes down a trail and sits in the middle of it. */
export function spawnBear(g) {
  if (g.m.beasts.some((w) => w.kind === 'bear')) return;
  const trail = g.rng.pick(g.ground.map.trails), side = Math.sign(trail.bx);
  add(g, { kind: 'bear', hp: 1, mode: 'run', x: trail.bx + side * 2, z: trail.bz - 3, yaw: 0, den: { x: (trail.ax + trail.bx) / 2, z: (trail.az + trail.bz) / 2 }, bye: g.now + SPAN.bearStay });
}
function stepBear(g, w, dt) {
  const { m, now } = g;
  w.bye ??= now + SPAN.bearStay;
  if (w.mode === 'flee') {
    // Bears do not need trails.
    w.vx = (Math.sign(w.x) || 1) * 5.5;
    w.vz = -1.5;
    w.x = Math.max(-33, Math.min(33, w.x + w.vx * dt));
    w.z += w.vz * dt;
    w.yaw = Math.atan2(w.vx, w.vz);
    if (now < w.until) return;
    g.emit('bear', { what: 'leave', x: r2(w.x), z: r2(w.z) });
    return remove(g, w);
  }
  if (w.mode === 'wave') return void (now >= w.until && Object.assign(w, { mode: 'flee', until: now + 2600 }));
  if (w.mode === 'run') {
    const dx = (w.den?.x ?? w.x) - w.x, dz = (w.den?.z ?? w.z) - w.z, d = Math.hypot(dx, dz);
    if (d > 0.3) {
      w.vx = (dx / d) * 3;
      w.vz = (dz / d) * 3;
      w.x += w.vx * dt;
      w.z += w.vz * dt;
      w.yaw = Math.atan2(dx, dz);
      return;
    }
    Object.assign(w, { mode: 'sit', vx: 0, vz: 0, yaw: 0, act: now + 500 });
    g.emit('bear', { what: 'sit', x: r2(w.x), z: r2(w.z) });
  }
  if (w.mode === 'swat') {
    if (now < w.until) return;
    for (const b of m.bodies) if (dist(b, w) < BEAR.reach + 0.35 && knock(g, b, b.x - w.x, b.z - w.z, { why: 'bear', far: BEAR.fly, downMs: BEAR.downMs })) g.emit('bear', { what: 'swat', x: r2(w.x), z: r2(w.z), t: b.id });
    for (const a of m.animals) if (dist(a, w) < 3.5) panic(g, a, w.x, w.z, 700);
    return void Object.assign(w, { mode: 'sit', act: now + BEAR.cooldownMs });
  }
  if (w.mode === 'eat') return void (now >= w.until && (w.mode = 'sit'));
  if (now >= w.bye) return void Object.assign(w, { mode: 'wave', until: now + 900 });
  if (now < w.act) return;
  const wheel = m.items.find((i) => i.kind === 'wheel' && dist(i, w) < BEAR.eat);
  if (wheel) {
    removeItem(g, wheel);
    Object.assign(w, { mode: 'eat', until: now + BEAR.eatMs, yaw: Math.atan2(wheel.x - w.x, wheel.z - w.z) });
    g.emit('bear', { what: 'eat', x: r2(w.x), z: r2(w.z) });
    return;
  }
  const near = m.bodies.find((b) => dist(b, w) < BEAR.reach && now >= b.safeAt && !['lifted', 'down', 'air'].includes(b.mode));
  if (near) Object.assign(w, { mode: 'swat', until: now + BEAR.windMs, yaw: Math.atan2(near.x - w.x, near.z - w.z) });
}

// ---- dogs ------------------------------------------------------------------------------------------------------
/** Šarko starts to work for b. */
export function newDog(g, b, p) {
  const old = g.m.beasts.find((w) => w.kind === 'dog' && w.prey === b.id);
  if (old) remove(g, old);
  return add(g, { kind: 'dog', hp: 1, mode: 'run', x: b.x - Math.sin(b.yaw) * 1.2, z: b.z - Math.cos(b.yaw) * 1.2, yaw: b.yaw, home: p, prey: b.id, until: g.now + BIG.dog.ms + 400 });
}
function run(g, w, x, z, speed, dt) {
  const dx = x - w.x, dz = z - w.z, d = Math.hypot(dx, dz), v = Math.min(speed, d * 5);
  w.vx += ((dx / (d || 1)) * v - w.vx) * Math.min(1, 10 * dt);
  w.vz += ((dz / (d || 1)) * v - w.vz) * Math.min(1, 10 * dt);
  w.x += w.vx * dt;
  w.z += w.vz * dt;
  g.ground.push(w, 0.35, WHO.foe, g.moving);
  if (Math.hypot(w.vx, w.vz) > 0.4) w.yaw = Math.atan2(w.vx, w.vz);
  return d;
}
function stepDog(g, w, dt) {
  const { m, now, ground } = g;
  if (w.mode === 'bark' && now < w.act) return;
  if (!w.guard) {
    const owner = g.body(w.prey), herd = owner ? m.animals.filter((a) => a.dog === owner.id) : [];
    if (now >= w.until || !owner) return remove(g, w);
    if (!herd.length) {
      w.mode = 'run';
      if (run(g, w, owner.x, owner.z, DOG.run, dt) < 1.4) remove(g, w);
      return;
    }
    const f = ground.map.homes[w.home].gate, x = herd.reduce((n, a) => n + a.x, 0) / herd.length, z = herd.reduce((n, a) => n + a.z, 0) / herd.length, d = Math.hypot(f.x - x, f.z - z) || 1, side = Math.sin(now / 260) * 2.2;
    w.mode = 'run';
    run(g, w, x - ((f.x - x) / d) * 2.6 + ((f.z - z) / d) * side, z - ((f.z - z) / d) * 2.6 - ((f.x - x) / d) * side, DOG.run, dt);
    return;
  }
  // The kennel dog: sits by the gate, runs at rivals near the fold, drags one of them away every five seconds.
  const p = w.home, { fold, gate } = ground.map.homes[p], E = EFFECTS.kennel;
  const thief = m.bodies.filter((b) => b.house !== m.homes[p].house && b.mode !== 'lifted' && Math.hypot(b.x - fold.x, b.z - fold.z) < E.range).sort((a, b) => dist(a, w) - dist(b, w))[0];
  const wolf = thief ? null : m.beasts.find((o) => (o.kind === 'wolf' || o.kind === 'grey') && o.hp > 0 && o.mode !== 'star' && Math.hypot(o.x - fold.x, o.z - fold.z) < E.range);
  const to = thief ?? wolf;
  if (to && now >= w.act) {
    if (run(g, w, to.x, to.z, DOG.run * 0.8, dt) > 1.3) return void (w.mode = 'run');
    w.act = now + E.everyMs;
    w.mode = 'bark';
    w.at = now;
    if (wolf) Object.assign(wolf, { mode: 'flinch', until: now + SHOUT.flinchMs, vx: (wolf.x - fold.x) * 0.3, vz: (wolf.z - fold.z) * 0.3, at: 0 });
    else knock(g, thief, thief.x - fold.x, thief.z - fold.z, { why: 'dog', far: E.drag, downMs: 250 });
    return;
  }
  const d = run(g, w, gate.x + gate.nx * 0.9 - gate.nz * 1.7, gate.z + gate.nz * 0.9 + gate.nx * 1.7, 3, dt);
  w.mode = to ? 'bark' : d > 0.5 ? 'run' : 'idle';
}

/** Once per step */
export function stepBeasts(g, dt) {
  const { m, ground } = g;
  m.homes.forEach((home, p) => {
    if (!home.built.includes('kennel') || home.dark || m.kind === 'yard' || m.beasts.some((w) => w.guard && w.home === p)) return;
    const { gate } = ground.map.homes[p];
    add(g, { kind: 'dog', hp: 1, mode: 'idle', guard: true, home: p, x: gate.x + gate.nx, z: gate.z + gate.nz });
  });
  for (const w of [...m.beasts]) {
    if (w.held) continue;
    if (w.kind === 'bear') stepBear(g, w, dt);
    else if (w.kind === 'dog') stepDog(g, w, dt);
    else stepWolf(g, w, dt);
  }
}
