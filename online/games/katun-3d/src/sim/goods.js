// CORE. Loose things: flying, rolling, lying, being picked up, being put away. Plus what grows (trees, rocks, tall grass) and what
// works by itself (vat, wood shed). Every resource is an object on somebody's back or on the ground.
import { BODY, ITEMS, LOADS, MAX_ITEMS, STARS, STATIONS, THROW, WHEEL, WORK, YARD } from '../data/rules.js';
import { EFFECTS } from '../data/blueprints.js';
import { SPAN } from '../data/seasons.js';
import { anger } from './bato.js';
import { bank, best, clearLoad, count, free, knock, panic, release, removeItem, roomFor, spawnItem, spill, take, talentOf } from './acts.js';
import { spotOf, stationFor, swath, wished } from './aim.js';
import { flySlipper, throwSalt } from './big.js';
import { hitBeast } from './beasts.js';
import { give } from './caravan.js';
import { flockIn } from './score.js';
import { topSpeed } from './move.js';
import { WHO } from './ground.js';

const r2 = (v) => Math.round(v * 100) / 100;
const LOOSE = new Set(['hay', 'log', 'stone', 'wheel']);
const cellSpot = {}, down = {};

// ---- stations --------------------------------------------------------------------------------------------------
/** One piece arrives at a station of home p. b: who brought it, may be null. */
export function deliver(g, p, spot, kind, b = null) {
  const home = g.m.homes[p], at = spotOf(g.scene, p, spot);
  let total = 0;
  if (spot === 'stack') {
    total = ++home.stack;
    if (b) count(b, 'hay');
  } else if (spot === 'pile') total = ++home.pile;
  else if (spot === 'vat') total = ++home.vat;
  else if (spot === 'fire') {
    if (!home.fire) home.fireAt = Math.round(g.now + burnMs(g));
    total = ++home.fire;
    if (b) count(b, 'logs');
    g.emit('fire', { p, logs: total });
  } else if (spot === 'site') total = kind === 'log' ? ++home.site.wood : ++home.site.stone;
  else if (spot === 'larder') {
    total = ++home.larder;
    const own = b && b.house === home.house ? b : null;
    if (own) count(own, 'wheels');
    bank(g, home.house, STARS.wheel, 'wheel', at.x, at.z, own);
  }
  g.emit('put', { p, k: kind, n: 1, total, ...(b ? { b: b.id } : {}) });
}
export const burnMs = (g) => SPAN.logBurn * (g.m.mods.includes('longNight') ? 0.7 : 1);
/** Something thrown or rolled comes close to a station that takes it: any house, the wind has no friends. */
function dropsInto(g, i) {
  for (let p = 0; p < g.m.homes.length; p++) {
    if (g.m.homes[p].house < 0) continue;
    const spot = stationFor(g.scene, p, i.kind);
    if (!spot || spot === 'fold') continue;
    const at = spotOf(g.scene, p, spot);
    if (Math.hypot(at.x - i.x, at.z - i.z) > STATIONS[spot] + (i.kind === 'wheel' ? 0.9 : 0.75)) continue;
    removeItem(g, i);
    deliver(g, p, spot, i.kind, g.body(i.by) ?? null);
    return true;
  }
  return false;
}
/** Walking up to the own station empties the back, one piece at a time. */
function unload(g, b) {
  const { m, ground, now, scene } = g, kind = b.load;
  if (LOADS[kind].alive) {
    const p = ground.foldAt(b.x, b.z, 0.9);
    if (b.keep && p !== b.keep - 1) b.keep = 0;
    if (p >= 0 && m.homes[p].house === b.house && !m.homes[p].dark && b.keep !== p + 1) {
      const n = b.n;
      b.ids.forEach((id, i) => release(g, g.animal(id), b.x + Math.sin(b.yaw) * 0.7 + i * 0.5, b.z + Math.cos(b.yaw) * 0.7, 'graze', 900));
      clearLoad(b);
      g.emit('put', { p, k: kind, n, total: flockIn(g, p).length + n, b: b.id });
      return;
    }
    if (wished(scene, kind)) give(g, b);
    return;
  }
  if (now < b.putAt || kind === 'body') return;
  if (wished(scene, kind) && give(g, b)) return;
  for (let p = 0; p < m.homes.length; p++) {
    if (m.homes[p].house !== b.house) continue;
    const spot = stationFor(scene, p, kind);
    if (!spot || spot === 'fold') continue;
    const at = spotOf(scene, p, spot), d = Math.hypot(b.x - at.x, b.z - at.z);
    if (b.keep === p + 1 && (spot === 'pile' || spot === 'stack')) {
      if (d > 3.6) b.keep = 0;
      continue;
    }
    if (d > BODY.station + STATIONS[spot]) continue;
    b.putAt = now + BODY.unloadMs;
    if (kind === 'hay') b.haul++;
    if (--b.n <= 0) {
      if (kind === 'hay') best(b, 'haul', b.haul);
      b.haul = 0;
      clearLoad(b);
    }
    deliver(g, p, spot, kind, b);
    return;
  }
}

// ---- loose things ----------------------------------------------------------------------------------------------
/** Something thrown flies past people, wolves and the ram. @returns {boolean} true: it is gone */
function strikes(g, i) {
  const by = g.body(i.by), { m } = g;
  for (const b of m.bodies) {
    if (b === by || b.mode === 'lifted') continue;
    const d = Math.hypot(b.x - i.x, b.z - i.z);
    if (by && g.sameSide(b, by)) {
      if (d > YARD.catch || !LOOSE.has(i.kind) || !free(b) || !roomFor(b, i.kind)) continue;
      take(g, b, i.kind);
      removeItem(g, i);
      g.emit('grab', { b: b.id, k: i.kind });
      return true;
    }
    if (d > YARD.thrown || i.up > 1.95) continue;
    const ball = i.kind === 'snowball', hit = knock(g, b, i.vx, i.vz, { by, why: ball ? 'snowball' : 'thrown', far: ball ? 1 : 1.8, downMs: ball ? 200 : THROW.hitDownMs });
    if (!hit && !ball) continue;
    i.hot = 0;
    i.vx *= -0.2;
    i.vz *= -0.2;
    if (ball) removeItem(g, i);
    return ball;
  }
  for (const w of m.beasts) if (w.kind !== 'dog' && w.mode !== 'star' && Math.hypot(w.x - i.x, w.z - i.z) < YARD.thrown + (w.kind === 'bear' ? 0.7 : 0.35) && hitBeast(g, by, w, i.kind)) {
    i.hot = 0;
    i.vx *= -0.2;
    i.vz *= -0.2;
    if (i.kind === 'snowball' || i.kind === 'torch') removeItem(g, i);
    return i.kind === 'snowball' || i.kind === 'torch';
  }
  for (const a of m.animals) if (a.kind === 'bato' && by && a.mode !== 'carried' && Math.hypot(a.x - i.x, a.z - i.z) < 0.9 && anger(g, a, by)) i.hot = 0;
  return false;
}
/** Cheese rolls: slopes pull, the gully keeps it fast and in its bed, walls send it back. */
function roll(g, i, dt) {
  const { ground, moving, el, now, m } = g, s = ground.slope(i.x, i.z, down), where = ground.surface(i.x, i.z, el);
  i.vx += s.x * WHEEL.pull * dt;
  i.vz += s.z * WHEEL.pull * dt;
  let v = Math.hypot(i.vx, i.vz);
  if (where === 'gully') {
    const { ax, bx, az, bz } = ground.map.gully, t = (i.z - az) / (bz - az);
    i.vx += (ax + (bx - ax) * t - i.x) * 5 * dt;
    const want = Math.max(WHEEL.gullyMin, Math.min(WHEEL.gullyMax, v));
    if (v > 0.6 && i.vz > 0) v = v + (want - v) * Math.min(1, 6 * dt);
  } else v = Math.max(0, v - (where === 'water' ? 4 : where === 'cliff' ? 0 : WHEEL.drag) * dt);
  const n = Math.hypot(i.vx, i.vz) || 1;
  i.vx *= v / n;
  i.vz *= v / n;
  i.x += i.vx * dt;
  i.z += i.vz * dt;
  const x = i.x, z = i.z;
  if (ground.push(i, ITEMS.wheel.r, WHO.item, moving)) {
    const nx = i.x - x, nz = i.z - z, d = Math.hypot(nx, nz) || 1, into = (i.vx * nx + i.vz * nz) / d;
    if (into < 0) {
      i.vx -= 1.75 * into * (nx / d);
      i.vz -= 1.75 * into * (nz / d);
    }
  }
  if (v > 0.2) i.yaw = Math.atan2(i.vx, i.vz);
  if (v > WHEEL.hit) {
    const by = g.body(i.by);
    for (const b of m.bodies) {
      if (b.up > 0.7 || (b === by && now - i.at < 700) || Math.hypot(b.x - i.x, b.z - i.z) > ITEMS.wheel.r + BODY.radius + 0.12) continue;
      if (!knock(g, b, i.vx, i.vz, { by: by && !g.sameSide(by, b) ? by : null, why: 'wheel', far: 2.4, downMs: WHEEL.downMs })) continue;
      count(b, 'bowled');
      i.vx *= 0.88;
      i.vz *= 0.88;
    }
    for (const w of m.beasts) if (w.kind !== 'dog' && w.kind !== 'bear' && Math.hypot(w.x - i.x, w.z - i.z) < 1) hitBeast(g, by, w, 'wheel');
    for (const a of m.animals) if (Math.hypot(a.x - i.x, a.z - i.z) < 1.8) panic(g, a, i.x, i.z, 500);
  } else if (v < 0.35 && Math.hypot(s.x, s.z) < 0.12) {
    i.move = false;
    i.vx = i.vz = 0;
  }
}
function fly(g, i, dt) {
  const { ground, moving } = g;
  i.vy -= BODY.gravity * dt;
  i.up += i.vy * dt;
  i.x += i.vx * dt;
  i.z += i.vz * dt;
  if (i.up < 1.8 && LOOSE.has(i.kind) && g.now - i.at > 60 && i.hot && dropsInto(g, i)) return;
  if (g.now < i.hot && strikes(g, i)) return;
  ground.push(i, ITEMS[i.kind].r, i.up > 0.8 ? WHO.air : WHO.item, moving);
  if (i.up > 0) return;
  i.up = 0;
  if (i.kind === 'snowball') return removeItem(g, i);
  i.vy = i.vy < -4 && i.kind !== 'salt' ? i.vy * -0.25 : 0;
  const k = Math.max(0, 1 - 6 * dt);
  i.vx *= k;
  i.vz *= k;
  const s = ground.onCliff(i.x, i.z) ? ground.slope(i.x, i.z, down) : null;
  if (s) (i.vx += s.x * 14 * dt), (i.vz += s.z * 14 * dt);
  else if (Math.hypot(i.vx, i.vz) < 0.3 && !i.vy) {
    i.move = false;
    i.vx = i.vz = i.hot = 0;
  }
}
export function stepGoods(g, dt) {
  const { m, now, el } = g;
  for (const i of [...m.items]) {
    if (i.kind === 'slipper' && i.prey !== -2) {
      flySlipper(g, i, dt);
      continue;
    }
    if (i.until && now >= i.until) {
      removeItem(g, i);
      continue;
    }
    if (i.kind === 'wheel' && i.up <= 0.01) {
      if (!i.move) {
        const s = g.ground.slope(i.x, i.z, down);
        if (Math.hypot(s.x, s.z) > 0.2) (i.move = true), (i.vx = s.x * 2), (i.vz = s.z * 2);
      }
      if (i.move) {
        roll(g, i, dt);
        if (i.move && dropsInto(g, i)) continue;
      }
    } else if (i.move) fly(g, i, dt);
    // Gusts play with loose hay.
    if (i.kind === 'hay' && el.gust > 0.1 && i.up < 0.2) (i.move = true), (i.vx = Math.max(i.vx, el.gust * 3.2)), (i.vy = 1.6);
    pick(g, i);
  }
  const blow = el.gust > 0.55 && !g.blown;
  g.blown = el.gust > 0 && (g.blown || blow);
  for (const b of m.bodies) {
    if (!b.n || b.load === 'none') continue;
    if (b.load === 'torch' && now >= (b.torchAt ||= now + 8000)) {
      clearLoad(b);
      continue;
    }
    if (b.load === 'hay' && b.n >= LOADS.hay.tilt) tower(g, b, dt, blow);
    if (b.n && free(b)) unload(g, b);
  }
  // Vats and sheds work for themselves.
  g.shedAt ??= [0, 0, 0];
  m.homes.forEach((home, p) => {
    if (home.holes.length && home.holes[0].until <= now) home.holes = home.holes.filter((h) => h.until > now);
    if (home.dark) return;
    const dairy = home.built.includes('dairy');
    if (home.vatAt && now >= home.vatAt) {
      home.vat -= SPAN.milkPerWheel;
      home.rack++;
      home.vatAt = 0;
      g.emit('cheese', { p });
    }
    if (!home.vatAt && home.vat >= SPAN.milkPerWheel && home.rack < (dairy ? EFFECTS.dairy.rack : SPAN.rack)) home.vatAt = Math.round(now + (dairy ? EFFECTS.dairy.vatMs : SPAN.vat));
    if (!home.built.includes('woodshed') || m.kind !== 'season') g.shedAt[p] = now + EFFECTS.woodshed.everyMs;
    else if (now >= g.shedAt[p] && home.pile < YARD.pileMax) {
      g.shedAt[p] = now + EFFECTS.woodshed.everyMs;
      g.emit('put', { p, k: 'log', n: 1, total: ++home.pile });
    }
  });
}
/** Walking over loose goods collects them. */
function pick(g, i) {
  const kind = ITEMS[i.kind].load, { now } = g;
  if (!kind || now - i.at < 350 || i.up > 0.6 || (i.move && Math.hypot(i.vx, i.vz) > (i.kind === 'wheel' ? 1.2 : 2.5))) return;
  let near = BODY.pickup, who = null;
  for (const b of g.m.bodies) {
    if ((!free(b) && b.mode !== 'mow') || !roomFor(b, kind) || (i.by === b.id && now - i.at < 900)) continue;
    const d = Math.hypot(b.x - i.x, b.z - i.z);
    if (d < near) (near = d), (who = b);
  }
  if (!who) return;
  take(g, who, kind);
  removeItem(g, i);
  g.emit('grab', { b: who.id, k: kind });
}
/** From four bundles on the tower sways: a sharp turn at speed drops the top one, a gust takes all of it unless you stand still. */
function tower(g, b, dt, blow) {
  const k = 1 - Math.exp(-dt / 0.4), v = Math.hypot(b.vx, b.vz);
  b.hx += (b.vx - b.hx) * k;
  b.hz += (b.vz - b.hz) * k;
  if (talentOf(b).steady && blow) return;
  if (blow && v > 1.1 && !g.moving.calm?.some((c) => Math.hypot(b.x - c.x, b.z - c.z) < c.r)) {
    const by = b.n;
    spill(g, b);
    if (by) b.swayAt = g.now + YARD.swayMs;
    return;
  }
  const h = Math.hypot(b.hx, b.hz), top = topSpeed({ ...b, mode: 'go' }, 'grass');
  if (g.now < b.swayAt || v < top * YARD.swaySpeed || h < top * 0.35) return;
  const turn = Math.acos(Math.max(-1, Math.min(1, (b.vx * b.hx + b.vz * b.hz) / (v * h))));
  if (turn < YARD.sway - (b.n - LOADS.hay.tilt) * 0.12) return;
  b.swayAt = g.now + YARD.swayMs;
  b.hx = b.vx;
  b.hz = b.vz;
  spill(g, b, 1);
}

// ---- what grows ------------------------------------------------------------------------------------------------
/** One blow at a tree, or the whole cut of the long saw. The tree falls where the villager looks, on whoever stands there. */
export function chop(g, b, id, saw = false) {
  const { m, ground } = g, key = 't' + id, tree = ground.trees[id], left = saw ? 0 : WORK.chops - (m.blows[key] ?? 0) - 1;
  if (!tree || m.nodes.cut.includes(id)) return;
  count(b, 'chops');
  g.emit('chop', left > 0 ? { b: b.id, id, left } : { b: b.id, id, left: 0, y: r2(b.yaw) });
  if (left > 0) return void (m.blows[key] = WORK.chops - left);
  delete m.blows[key];
  m.nodes.cut.push(id);
  const sx = Math.sin(b.yaw), sz = Math.cos(b.yaw), n = saw ? WORK.sawLogs : WORK.logsPerTree;
  for (let i = 0; i < n; i++) spawnItem(g, 'log', tree.x + sx * (0.5 + i * 0.6), tree.z + sz * (0.5 + i * 0.6), { up: 1.2, vx: sz * g.rng.range(-0.8, 0.8), vz: -sx * g.rng.range(-0.8, 0.8), vy: 1.5, yaw: b.yaw });
  for (const t of m.bodies) {
    const dx = t.x - tree.x, dz = t.z - tree.z, along = dx * sx + dz * sz, side = dx * sz - dz * sx;
    if (t !== b && along > 0.2 && along < YARD.tree && Math.abs(side) < 0.85) knock(g, t, dx + sz * side, dz - sx * side, { by: g.sameSide(t, b) ? null : b, why: 'tree', far: 1.4, downMs: 800 });
  }
}
export function mine(g, b, id) {
  const { m, ground } = g, key = 'r' + id, rock = ground.rocks[id], left = WORK.blows - (m.blows[key] ?? 0) - 1;
  if (!rock || m.nodes.broken.includes(id)) return;
  count(b, 'chops');
  g.emit('mine', { b: b.id, id, left });
  if (left > 0) return void (m.blows[key] = WORK.blows - left);
  delete m.blows[key];
  m.nodes.broken.push(id);
  for (let i = 0; i < WORK.stonesPerRock; i++) {
    const w = g.rng() * 6.28;
    spawnItem(g, 'stone', rock.x + Math.sin(w) * 0.4, rock.z + Math.cos(w) * 0.4, { up: 0.8, vx: Math.sin(w) * 1.6, vz: Math.cos(w) * 1.6, vy: 2.5 });
  }
}
/** The scythe: cuts the swath under it. Enough cells make a bundle, on the back when there is room, otherwise on the ground. */
export function mow(g, b) {
  const { m, ground } = g;
  if (!m.mown) return;
  swath(ground, b, m.mown, (i) => {
    m.mown[i] = 1;
    const k = ground.cell(i, cellSpot).meadow;
    if (++m.swath[k] < ground.map.meadows[k].per) return;
    m.swath[k] = 0;
    g.emit('mown', { b: b.id, x: r2(b.x), z: r2(b.z) });
    if (roomFor(b, 'hay')) take(g, b, 'hay');
    else if (m.items.length < MAX_ITEMS) spawnItem(g, 'hay', b.x - Math.sin(b.yaw) * 0.5, b.z - Math.cos(b.yaw) * 0.5, { up: 0.9, vy: 2 });
  });
}
/** Trees and rocks come back after a whole season. Called when a season begins. */
export function regrow(g) {
  const { nodes, old } = g.m;
  for (const k of ['cut', 'broken']) {
    nodes[k] = nodes[k].filter((id) => !old[k].includes(id));
    old[k] = [...nodes[k]];
  }
}
export const SALT = {
  /** Somebody found the salt: it flies on to where he looks */
  again(g, b, id) {
    const old = g.m.items.find((i) => i.id === id && i.kind === 'salt');
    if (!old) return;
    removeItem(g, old);
    const block = throwSalt(g, b);
    if (block) block.until = Math.max(old.until, g.now + 3700);
    b.mode = 'throw';
    b.until = g.now + 260;
    count(b, 'throws');
    g.emit('throw', { b: b.id, k: 'salt', yaw: r2(b.yaw) });
  },
};
