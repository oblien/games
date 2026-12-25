// CORE. Bato the ram has a bad temper: shout or shove, he scrapes, picks a line and charges through whatever stands there.
import { ANIMALS, BATO, SHOVE } from '../data/rules.js';
import { EFFECTS } from '../data/blueprints.js';
import { count, knock, panic, spawnItem } from './acts.js';
import { freePrey, starWolf } from './beasts.js';
import { WHO } from './ground.js';

const r2 = (v) => Math.round(v * 100) / 100;
const say = (g, a, what, more) => g.emit('bato', { what, x: r2(a.x), z: r2(a.z), yaw: r2(a.yaw), ...more });
const BUSY = new Set(['scrape', 'charge', 'dazed', 'carried', 'air', 'float', 'lost', 'hop']);

/** Somebody was rude to the ram. He goes for that person, unless he is busy or in a calm mood. @returns {boolean} */
export function anger(g, a, b) {
  if (a.held || BUSY.has(a.mode) || g.now < a.calmAt) return false;
  Object.assign(a, { mode: 'scrape', mad: b.id, until: g.now + BATO.scrapeMs, vx: 0, vz: 0, yaw: Math.atan2(b.x - a.x, b.z - a.z) });
  say(g, a, 'angry', { t: b.id });
  return true;
}
function daze(g, a, what = 'bonk') {
  Object.assign(a, { mode: 'dazed', until: g.now + BATO.dazedMs, calmAt: g.now + BATO.dazedMs + BATO.calmMs, vx: 0, vz: 0, mad: -1 });
  say(g, a, what);
}
/** Three bundles fly out of a haystack. A shed keeps the first eight. */
function burst(g, p, a) {
  const { m, ground } = g, home = m.homes[p], at = ground.map.homes[p].stack, n = Math.min(BATO.hayOut, home.stack - (home.built.includes('shed') ? EFFECTS.shed.safe : 0));
  for (let i = 0; i < n; i++) {
    const w = Math.atan2(a.vx, a.vz) + g.rng.range(-1.1, 1.1), v = g.rng.range(3, 5);
    home.stack--;
    spawnItem(g, 'hay', at.x + Math.sin(w) * 1.5, at.z + Math.cos(w) * 1.5, { up: 1.2, vx: Math.sin(w) * v, vz: Math.cos(w) * v, vy: g.rng.range(2, 4), by: a.mad });
  }
  if (n > 0) g.emit('take', { p, k: 'hay', b: a.mad, x: r2(at.x), z: r2(at.z) });
}
/** @returns {boolean} true: he is in a mood and moved here, false: a ram like any sheep */
export function stepBato(g, a, dt) {
  const { m, ground, moving, now } = g;
  if (a.mode === 'dazed') {
    if (now >= a.until) Object.assign(a, { mode: 'graze', until: now + 1200 });
    return true;
  }
  if (a.mode === 'scrape') {
    const t = g.body(a.mad);
    if (t && a.until - now > BATO.scrapeMs - BATO.lockMs) a.yaw = Math.atan2(t.x - a.x, t.z - a.z);
    if (now < a.until) return true;
    Object.assign(a, { mode: 'charge', until: now + (BATO.far / BATO.charge) * 1000, vx: Math.sin(a.yaw) * BATO.charge, vz: Math.cos(a.yaw) * BATO.charge });
    say(g, a, 'charge');
  }
  if (a.mode !== 'charge') return false;
  const x0 = a.x, z0 = a.z, mad = g.body(a.mad), r = ANIMALS.bato.r;
  a.x += a.vx * dt;
  a.z += a.vz * dt;
  if (ground.onCliff(a.x, a.z) || ground.rampAt(a.x, a.z)?.kind === 'gully') {
    a.x = x0;
    a.z = z0;
    daze(g, a);
    return true;
  }
  const x1 = a.x, z1 = a.z, wall = ground.push(a, r, WHO.sheep, moving);
  if (wall?.tag === 'fence') {
    m.homes[wall.home].holes.push({ x: r2(a.x + Math.sin(a.yaw) * 0.6), z: r2(a.z + Math.cos(a.yaw) * 0.6), until: Math.round(now + BATO.holeMs) });
    a.x = x1;
    a.z = z1;
    say(g, a, 'bonk');
  } else if (wall?.tag === 'gate') {
    m.homes[wall.home].open = true;
    a.x = x1;
    a.z = z1;
    g.emit('gate', { p: wall.home, open: true });
  } else if (wall) {
    if (wall.tag === 'stack') burst(g, wall.home, a);
    daze(g, a);
    return true;
  }
  for (const b of m.bodies) {
    if (b.mode === 'lifted' || b.up > 1 || Math.hypot(b.x - a.x, b.z - a.z) > BATO.hit) continue;
    const by = mad && mad !== b && !g.sameSide(mad, b) ? mad : null;
    if (knock(g, b, a.vx + (b.x - a.x) * 3, a.vz + (b.z - a.z) * 3, { by, why: 'ram', far: BATO.fly, downMs: BATO.downMs })) by && count(by, 'ram');
    else if (b.v === 0 && now >= b.safeAt) {
      // Nobody moves Baba Stana.
      b.safeAt = now + SHOVE.immuneMs;
      daze(g, a);
      return true;
    }
  }
  for (const w of [...m.beasts]) {
    if (w.kind === 'dog' || Math.hypot(w.x - a.x, w.z - a.z) > BATO.hit + (w.kind === 'bear' ? 0.8 : 0.3)) continue;
    if (w.kind === 'bear') {
      if (w.mode === 'flee' || w.mode === 'wave') continue;
      Object.assign(w, { mode: 'sit', act: now + 2600, vx: 0, vz: 0 });
      daze(g, a);
      return true;
    }
    if (w.mode === 'star') continue;
    freePrey(g, w);
    starWolf(g, w, a, mad);
    say(g, a, 'star');
  }
  for (const s of m.animals) if (s !== a && !s.held && Math.hypot(s.x - a.x, s.z - a.z) < 1.1) panic(g, s, a.x - a.vx * 0.1, a.z - a.vz * 0.1, 700);
  if (now >= a.until) daze(g, a, 'dazed');
  return true;
}
