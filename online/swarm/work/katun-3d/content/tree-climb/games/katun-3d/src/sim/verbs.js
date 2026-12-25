// CORE. The verbs of a villager: USE with work that takes time, shove, throw, shout. Big moves live in big.js.
//
// A press is one unit of work: tap once and one ewe is milked, one blow is struck. Holding USE repeats the same kind of work.
// Work ends when somebody hits you or when you walk away (stick pushed without holding USE).
import { BODY, FLOCK, SHOUT, SHOVE, WORK } from '../data/rules.js';
import { BIG } from '../data/villagers.js';
import { EFFECTS } from '../data/blueprints.js';
import { HOLD } from '../protocol.js';
import { clearLoad, count, free, knock, lift, mode, panic, putDown, roomFor, spill, stumble, take, talentOf, throwLoad } from './acts.js';
import { aimUse } from './aim.js';
import { anger } from './bato.js';
import { big, breakFree } from './big.js';
import { hearShout, hitBeast } from './beasts.js';
import { hammer } from './build.js';
import { chop, mine, mow, SALT } from './goods.js';

const r2 = (v) => Math.round(v * 100) / 100;
const REWIND = 150;
/** A press that came a moment too early (landing, throwing) still counts */
const EARLY = 220;
const MODE = { milk: 'milk', mow: 'mow', chop: 'chop', mine: 'mine', hammer: 'hammer' };
/** Holding USE goes on with these */
const REPEAT = new Set(['milk', 'mow', 'chop', 'mine', 'hammer', 'steal', 'stealWheel', 'stealPart', 'take', 'rack', 'snow', 'fire']);

/** The world as this player saw it when the button went down: animals where they were, at most 150 ms ago. */
function seen(g, lag) {
  if (lag < 17) return g.scene;
  const then = g.past.animals.at(g.now - lag);
  return { __proto__: g.scene, animals: g.m.animals.map((a) => (then.has(a.id) ? { ...a, x: then.get(a.id).x, z: then.get(a.id).z } : a)) };
}
/** A one-shot verb: 'use' | 'shove' | 'shout' | 'big'. data.at: the time the player saw. */
export function press(g, b, verb, data) {
  b.lag = Number.isFinite(data?.at) ? Math.max(0, Math.min(REWIND, g.now - data.at)) : 0;
  if (g.m.kind === 'intro' && verb !== 'shout') return;
  if (b.mode === 'lifted') return breakFree(g, b);
  if (b.mode === 'tug') return void (b.work && b.work.n++);
  if (b.work && verb === 'use') return void (b.work.more = 1);
  if (b.work && b.work.k !== 'gusle') mode(g, b, 'go', 0);
  if (!free(b)) return void (b.next = [verb, data, g.now]);
  b.next = null;
  if (verb === 'use') return use(g, b);
  if (verb === 'shove') return b.n ? void throwLoad(g, b) : shove(g, b);
  if (verb === 'shout') return shout(g, b);
  if (verb === 'big') return big(g, b);
}
function use(g, b) {
  const aim = aimUse(seen(g, b.lag), b) ?? (b.lag ? aimUse(g.scene, b) : null);
  if (!aim) return;
  if (aim.ms) return begin(g, b, aim);
  const a = aim.a === undefined ? null : g.animal(aim.a);
  if (aim.what === 'grab' && a && near(b, a, 2.2)) lift(g, b, a);
  else if (aim.what === 'tug' && a) tug(g, b, a);
  else if (aim.what === 'put') putDown(g, b);
  else if (aim.what === 'salt') SALT.again(g, b, aim.id);
  else if (aim.what === 'pet') {
    mode(g, b, 'wave', 900);
    const dog = g.m.beasts.find((d) => d.id === aim.id);
    if (dog) Object.assign(dog, { mode: 'bark', act: g.now + 900 });
  }
}
const near = (b, p, more = 1) => Math.hypot(p.x - b.x, p.z - b.z) < BODY.reach + more;

// ---- work that takes time --------------------------------------------------------------------------------------
/** Cousins near singing Mitar work faster */
function haste(g, b) {
  if (b.seat) return 1;
  for (const m of g.m.bodies) if (m !== b && m.house === b.house && talentOf(m).cheer && Math.hypot(m.x - b.x, m.z - b.z) < 8) return talentOf(m).cheer;
  return 1;
}
function begin(g, b, aim) {
  const ms = aim.ms / haste(g, b);
  mode(g, b, MODE[aim.what] ?? 'work', ms + 400);
  b.work = { k: aim.what, id: aim.a ?? aim.id ?? aim.p ?? -1, at: g.now, ms, p: aim.p ?? -1, g: aim.k ?? '', x: aim.x, z: aim.z, more: 0, over: !!aim.over, n: 0 };
  if (aim.what !== 'mow') b.yaw = Math.atan2(aim.x - b.x, aim.z - b.z);
  if (aim.what === 'gate' && g.m.homes[aim.p].house !== b.house) g.emit('alarm', { p: aim.p, b: b.id });
  if (aim.what === 'milk') {
    const a = g.animal(aim.a);
    Object.assign(a, { mode: 'stare', until: g.now + ms + 300, vx: 0, vz: 0 });
  }
  // Two people at one tree take the long saw.
  if (aim.what === 'chop') {
    const mate = g.m.bodies.find((o) => o !== b && o.work && (o.work.k === 'chop' || o.work.k === 'saw') && o.work.id === aim.id);
    if (mate) for (const o of mate.work.k === 'saw' ? [b] : [b, mate]) {
      const at = mate.work.k === 'saw' ? mate.work.at : g.now;
      o.mode = 'saw';
      o.until = at + WORK.sawMs + 400;
      Object.assign(o.work, { k: 'saw', at, ms: WORK.sawMs });
    }
  }
}
/** Is the thing this villager works on still there? */
function still(g, b, w) {
  const { m } = g, home = m.homes[w.p];
  if (w.k === 'mow') return true;
  if (Math.hypot(w.x - b.x, w.z - b.z) > BODY.reach + 2.2) return false;
  if (w.k === 'milk') return g.animal(w.id)?.full && g.animal(w.id).mode !== 'carried' && near(b, g.animal(w.id), 1.4) && roomFor(b, 'milk');
  if (w.k === 'grab') return !['carried', 'lost', 'air', 'tug'].includes(g.animal(w.id)?.mode ?? 'lost') && near(b, g.animal(w.id), 1);
  if (w.k === 'chop' || w.k === 'saw') return !m.nodes.cut.includes(w.id);
  if (w.k === 'mine') return !m.nodes.broken.includes(w.id);
  if (w.k === 'rack' || w.k === 'stealWheel') return home.rack > 0;
  if (w.k === 'steal') return home.stack > 0;
  if (w.k === 'take') return (w.g === 'hay' ? home.stack : home.pile) > 0;
  if (w.k === 'hammer') return !!home.site;
  if (w.k === 'stealPart') return !!home.site && (w.g === 'log' ? home.site.wood : home.site.stone) > 0;
  return true;
}
/** One unit is done. @returns {boolean} false: nothing more to do here */
function finish(g, b, w) {
  const { m } = g, home = m.homes[w.p];
  if (w.k === 'gate') {
    home.open = !home.open;
    g.emit('gate', { p: w.p, open: home.open, b: b.id });
    return false;
  }
  if (w.k === 'grab') {
    lift(g, b, g.animal(w.id));
    return false;
  }
  if (w.k === 'milk') {
    const a = g.animal(w.id);
    Object.assign(a, { full: false, fed: true, fill: 0 });
    take(g, b, 'milk');
    count(b, 'milked');
    g.emit('milk', { b: b.id, a: a.id });
  } else if (w.k === 'rack' || w.k === 'stealWheel') {
    home.rack--;
    take(g, b, 'wheel');
    if (w.k === 'rack') g.emit('grab', { b: b.id, k: 'wheel' });
  } else if (w.k === 'steal') {
    home.stack--;
    take(g, b, 'hay');
  } else if (w.k === 'take') {
    if (w.g === 'hay') home.stack--;
    else home.pile--;
    take(g, b, w.g);
    b.keep = w.p + 1;
    g.emit('grab', { b: b.id, k: w.g });
  } else if (w.k === 'stealPart') {
    if (w.g === 'log') home.site.wood--;
    else home.site.stone--;
    take(g, b, w.g);
  } else if (w.k === 'hammer') hammer(g, b, w.p);
  else if (w.k === 'chop') chop(g, b, w.id);
  else if (w.k === 'saw') chop(g, b, w.id, true);
  else if (w.k === 'mine') mine(g, b, w.id);
  else if (w.k === 'fire') {
    take(g, b, 'torch');
    b.torchAt = g.now + WORK.torchMs * (home.built.includes('campfire') ? EFFECTS.campfire.torch : 1);
    g.emit('grab', { b: b.id, k: 'torch' });
  } else if (w.k === 'snow') {
    take(g, b, 'snowball');
    g.emit('grab', { b: b.id, k: 'snowball' });
  }
  if (w.k === 'steal' || w.k === 'stealWheel' || w.k === 'stealPart') g.emit('take', { p: w.p, k: w.g, b: b.id, x: r2(w.x), z: r2(w.z) });
  return true;
}
/** Held USE and running work, once per step and villager. */
export function work(g, b) {
  const held = (b.input.hold & HOLD.use) > 0, w = b.work;
  if (!w) {
    if (!free(b)) return;
    if (b.next && g.now - b.next[2] < EARLY) {
      const [verb, data] = b.next;
      b.next = null;
      return press(g, b, verb, data);
    }
    if (!held || g.now < b.putAt || (g.m.kind === 'intro')) return;
    b.putAt = Math.max(b.putAt, g.now + 100);
    const aim = aimUse(g.scene, b);
    if (aim && REPEAT.has(aim.what)) begin(g, b, aim);
    return;
  }
  if (w.k === 'tug') return pull(g, b, w);
  if (w.k === 'gusle' || w.k === 'lifted') return;
  if (b.mode !== 'work' && MODE[w.k] !== b.mode && b.mode !== 'saw') return void (b.work = null);
  if (w.k === 'saw' && !g.m.bodies.some((o) => o !== b && o.work?.k === 'saw' && o.work.id === w.id)) {
    Object.assign(w, { k: 'chop', at: g.now, ms: WORK.chopMs });
    b.mode = 'chop';
  }
  if (!still(g, b, w)) return mode(g, b, 'go', 0);
  if (w.k === 'mow') mow(g, b);
  else if (!held && w.ms > 350 && g.now - w.at > 260 && Math.hypot(b.input.x, b.input.z) > 0.5) return mode(g, b, 'go', 0);
  b.prog = Math.min(1, (g.now - w.at) / w.ms);
  if (g.now - w.at < w.ms) return;
  const on = finish(g, b, w) && (held || w.more);
  if (b.work !== w) return;
  mode(g, b, 'go', 0);
  if (!on) return;
  const aim = aimUse(g.scene, b);
  if (aim && REPEAT.has(aim.what) && (aim.what === w.k || held)) begin(g, b, aim);
}

// ---- tug of sheep ----------------------------------------------------------------------------------------------
/** b grabbed an animal within 0.3 s after somebody else did: both hold an end. */
function tug(g, b, a) {
  const t = g.body(a.by);
  if (!t || t === b || !free(t)) return;
  clearLoad(t);
  Object.assign(a, { mode: 'tug', by: t.id, vx: 0, vz: 0, until: g.now + 5000 });
  for (const [one, foe] of [[t, b], [b, t]]) {
    mode(g, one, 'tug', 9000);
    one.work = { k: 'tug', id: a.id, at: g.now, n: 0, foe: foe.id, first: one === t };
  }
  g.emit('tug', { b: b.id, t: t.id, a: a.id });
}
function pull(g, b, w) {
  const foe = g.body(w.foe), a = g.animal(w.id), there = foe?.mode === 'tug' && foe.work?.id === w.id;
  if (!a || a.mode !== 'tug') return mode(g, b, 'go', 0);
  if (!b.seat || b.nap) w.n += g.rng.chance(g.dt * (b.level === 'champion' ? 6.5 : b.level === 'cousin' ? 3.5 : 5)) ? 1 : 0;
  if (!there) return won(g, b, foe, a);
  // Both lean back at arm's length, the sheep in the middle has an opinion.
  const dx = foe.x - b.x, dz = foe.z - b.z, d = Math.hypot(dx, dz) || 1, pullIn = (d - 1.7) * 0.12;
  b.x += (dx / d) * pullIn;
  b.z += (dz / d) * pullIn;
  b.yaw = Math.atan2(dx, dz);
  b.prog = Math.max(0, Math.min(1, 0.5 + (w.n - foe.work.n) * 0.06));
  if (!w.first) return;
  a.x = (b.x + foe.x) / 2;
  a.z = (b.z + foe.z) / 2;
  a.up = 0.5;
  a.yaw = b.yaw + 1.57;
  if (g.now - w.at >= FLOCK.tugMs) w.n >= foe.work.n ? won(g, b, foe, a) : won(g, foe, b, a);
}
function won(g, b, loser, a) {
  mode(g, b, 'go', 0);
  lift(g, b, a);
  count(b, 'tugs');
  if (loser?.mode === 'tug') {
    mode(g, loser, 'down', SHOVE.downMs);
    loser.safeAt = loser.until + SHOVE.immuneMs;
    count(loser, 'falls');
  }
  g.emit('tug', { b: b.id, t: loser?.id ?? b.id, a: a.id, won: b.id });
}

// ---- shove and shout -------------------------------------------------------------------------------------------
function shove(g, b) {
  if (g.now < b.shoveAt) return void (b.shoveAt - g.now < EARLY && (b.next = ['shove', null, g.now]));
  b.shoveAt = g.now + SHOVE.cooldownMs;
  mode(g, b, 'lunge', SHOVE.lungeMs);
  count(b, 'shoves');
  g.emit('shove', { b: b.id, yaw: r2(b.yaw) });
}
/** While somebody lunges or dashes: whoever is in the way flies. Called every step. */
export function lunges(g) {
  const { bodies, animals, beasts } = g.m;
  for (const b of bodies) {
    const dash = b.mode === 'dash';
    if (b.mode !== 'lunge' && !dash) continue;
    const then = b.lag > 17 && !dash ? g.past.bodies.at(g.now - b.lag) : null, far = dash ? 1.05 : SHOVE.radius;
    let hit = false;
    for (const t of bodies) {
      if (t === b || t.mode === 'lifted') continue;
      const p = then?.get(t.id);
      if (Math.min(Math.hypot(t.x - b.x, t.z - b.z), p ? Math.hypot(p.x - b.x, p.z - b.z) : 99) > far) continue;
      if (g.sameSide(t, b)) {
        if (dash) continue;
        stumble(g, t);
      } else if (!knock(g, t, t.x - b.x + Math.sin(b.yaw) * 0.6, t.z - b.z + Math.cos(b.yaw) * 0.6, dash ? { by: b, why: 'dash', far: 3, downMs: BIG.dash.downMs, big: true } : { by: b, far: talentOf(b).fly ?? SHOVE.fly })) continue;
      hit = true;
      if (!dash) break;
    }
    if (!hit || dash) for (const w of beasts) if (w.kind !== 'dog' && Math.hypot(w.x - b.x, w.z - b.z) < far + (w.kind === 'bear' ? 0.6 : 0.25) && hitBeast(g, b, w, dash ? 'dash' : 'shove')) {
      hit = true;
      break;
    }
    if (!hit || dash) for (const a of animals) {
      if (a.mode === 'carried' || a.mode === 'lost' || a.held || Math.hypot(a.x - b.x, a.z - b.z) > far) continue;
      if (a.kind === 'bato') anger(g, a, b);
      else panic(g, a, b.x, b.z, 900);
      if (!dash) hit = true;
    }
    if (hit && !dash) mode(g, b, 'go', 0);
  }
}
function shout(g, b) {
  if (g.now < b.shoutAt) return void (b.shoutAt - g.now < EARLY && (b.next = ['shout', null, g.now]));
  b.shoutAt = g.now + SHOUT.cooldownMs;
  mode(g, b, 'shout', 380);
  count(b, 'shouts');
  g.emit('shout', { b: b.id, x: r2(b.x), z: r2(b.z), yaw: r2(b.yaw) });
  const range = talentOf(b).shout ?? SHOUT.range, sx = Math.sin(b.yaw), sz = Math.cos(b.yaw);
  const hears = (p, more = 0) => {
    const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz);
    return d < range + more && (d < 1.2 || (dx * sx + dz * sz) / d > SHOUT.cos);
  };
  for (const a of g.m.animals) if (hears(a)) {
    if (a.kind === 'bato') anger(g, a, b);
    else panic(g, a, b.x, b.z, SHOUT.panicMs);
  }
  for (const w of g.m.beasts) if (hears(w, w.kind === 'bear' ? 1.5 : 0)) hearShout(g, b, w);
}
export { spill };
