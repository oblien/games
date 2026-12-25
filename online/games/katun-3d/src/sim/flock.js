// CORE. Ewes, lambs and Zvonko: what they fear, whom they follow, when they belong to whom. Bato's temper lives in bato.js.
//
// Herding has to feel generous: neighbours copy each other, open gates pull, an own fold is a calm place, and sheep that got in stay in
// unless a rival, a shout, a bell, salt or a dog takes them out.
import { ANIMALS, BODY, FLOCK, STARS, THROW, YARD } from '../data/rules.js';
import { EFFECTS } from '../data/blueprints.js';
import { SPAN, SUMMER, WINTER } from '../data/seasons.js';
import { BEAST_OF_BURDEN, bank, collar, count, knock, lift, release, roomFor, talentOf } from './acts.js';
import { stepBato } from './bato.js';
import { flockIn } from './score.js';
import { WHO } from './ground.js';

const way = {}, dir = { x: 0, z: 0 };
/** Home of the last funnel() */
let homeward = -1;

/** Put an animal somewhere free inside a fold, as if it had always stood there. */
export function toFold(g, a, p) {
  const f = g.ground.map.homes[p].fold;
  let x = f.x, z = f.z;
  for (let i = 0; i < 12; i++) {
    x = f.x + g.rng.range(-1, 1) * (f.hx - 1);
    z = f.z + g.rng.range(-1, 1) * (f.hz - 1);
    if (g.m.animals.every((o) => o === a || Math.hypot(o.x - x, o.z - z) > 1)) break;
  }
  release(g, a, x, z, 'graze', g.rng.range(300, 2500));
  Object.assign(a, { fold: p, foldAt: g.now, yaw: g.rng() * 6.28, goal: -1, dog: -1 });
}
/** Put an animal somewhere free on the common ground. */
export function toCommons(g, a) {
  const c = g.ground.map.commons;
  for (let i = 0; i < 40; i++) {
    const q = Math.sqrt(g.rng()), w = g.rng() * 6.28, x = c.x + Math.sin(w) * q * c.rx, z = c.z + Math.cos(w) * q * c.rz;
    if (i < 39 && !g.ground.free(x, z, ANIMALS[a.kind].r, WHO.sheep, g.moving)) continue;
    release(g, a, x, z, 'graze', g.rng.range(300, 2500));
    break;
  }
  Object.assign(a, { yaw: g.rng() * 6.28, goal: -1, dog: -1, savedBy: -1 });
}
/** Over the fence. out: leaves fold p on its nearest free side, otherwise it jumps in over the gate. */
export function hop(g, a, p, out = true) {
  const { fold: f, gate } = g.ground.map.homes[p];
  let x = gate.x - gate.nx * 1.9, z = gate.z - gate.nz * 1.9, near = Infinity;
  if (out) for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const tx = sx ? f.x + sx * (f.hx + 1.5) : a.x, tz = sz ? f.z + sz * (f.hz + 1.5) : a.z, d = Math.hypot(tx - a.x, tz - a.z);
    if (d < near && g.ground.free(tx, tz, 0.5, WHO.sheep, g.moving)) (near = d), (x = tx), (z = tz);
  }
  const d = Math.hypot(x - a.x, z - a.z), t = Math.min(1, 0.45 + d * 0.07);
  Object.assign(a, { mode: 'hop', until: g.now + 5000, vx: (x - a.x) / t, vz: (z - a.z) / t, vy: BODY.gravity * t * 0.5, up: 0.02, fold: -1, yaw: Math.atan2(x - a.x, z - a.z) });
}
export const foldLimit = (m) => FLOCK.fold[m.houses === 2 ? 1 : 0];

function fly(g, a, dt) {
  const { ground, moving, m, now } = g, r = ANIMALS[a.kind].r;
  a.vy -= BODY.gravity * dt;
  a.up += a.vy * dt;
  a.x += a.vx * dt;
  a.z += a.vz * dt;
  ground.push(a, r, a.mode === 'hop' || a.up > 0.9 ? WHO.air : WHO.sheep, moving);
  // A flying sheep is an argument. Mates catch it.
  if (a.mode === 'air' && now < (a.hot ?? 0) && a.up < 1.9) for (const b of m.bodies) {
    if (b.id === a.last || b.mode === 'lifted') continue;
    const d = Math.hypot(b.x - a.x, b.z - a.z), by = g.body(a.last);
    if (by && g.sameSide(b, by)) {
      if (d > YARD.catch || a.kind === 'bato' || b.mode !== 'go' || !roomFor(b, a.kind)) continue;
      a.hot = 0;
      return lift(g, b, a);
    }
    if (d > YARD.thrown) continue;
    a.hot = 0;
    knock(g, b, a.vx, a.vz, { by, why: 'thrown', far: 1.8, downMs: THROW.hitDownMs, sheep: true });
    a.vx *= -0.2;
    a.vz *= -0.2;
    break;
  }
  if (a.up > 0) return;
  // Landed on a cliff: roll down to where a sheep can stand.
  for (let i = 0; i < 24 && (ground.onCliff(a.x, a.z) || ground.rampAt(a.x, a.z)?.kind === 'gully'); i++) {
    const s = ground.slope(a.x, a.z), n = Math.hypot(s.x, s.z) || 1;
    a.x += (s.x / n) * 0.4;
    a.z += (s.z / n) * 0.4 + (n < 0.02 ? 0.4 : 0);
  }
  Object.assign(a, { up: 0, vy: 0, vx: a.vx * 0.25, vz: a.vz * 0.25, mode: a.kind === 'bato' ? 'dazed' : 'walk', until: now + (a.kind === 'bato' ? 1200 : 500) });
}

/** Where this animal wants to go by itself. Sets dir and returns the speed, 0: nowhere. */
function wish(g, a, bell, salts) {
  const { m, ground, moving, now } = g, { map } = ground;
  // Šarko behind it
  if (a.dog >= 0) {
    if (now >= a.goalUntil || a.goal < 0) a.dog = a.goal = -1;
    else return home(g, a, a.goal, FLOCK.dogSpeed, true);
  }
  for (const s of salts) {
    const dx = s.x - a.x, dz = s.z - a.z, d = Math.hypot(dx, dz);
    if (d > 9 || a.kind === 'bato') continue;
    dir.x = dx / (d || 1);
    dir.z = dz / (d || 1);
    return d > 1.1 ? FLOCK.saltSpeed : 0.01;
  }
  if (a.kind === 'lamb' && now - a.lastAt < FLOCK.followMs && a.last >= 0) {
    const b = g.body(a.last);
    if (b) {
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      // Already home: the walk is over
      if (a.fold >= 0 && m.homes[a.fold].house === b.house) a.last = -1;
      else if (d < 12) {
        dir.x = dx / (d || 1);
        dir.z = dz / (d || 1);
        return d > 1.3 ? Math.min(FLOCK.lambSpeed, 1.2 + d * 1.3) : 0.01;
      }
    }
  }
  if (a.goal >= 0) {
    if (a.fold === a.goal || now > a.goalUntil || m.homes[a.goal].dark) a.goal = -1;
    else return home(g, a, a.goal, SPAN.duskTrot, false);
  }
  if (bell && a.kind !== 'zvonko' && a.kind !== 'bato' && bell !== a) {
    const dx = bell.x - a.x, dz = bell.z - a.z, d = Math.hypot(dx, dz);
    if (d < FLOCK.bellRange && d > 2.3) {
      dir.x = dx / d;
      dir.z = dz / d;
      return FLOCK.bellSpeed;
    }
  }
  if (m.kind === 'season' && m.season === SUMMER && g.t > 600 && g.t < 60000 && a.kind !== 'bato') {
    if (a.full || ground.inClover(a.x, a.z) || (a.fold >= 0 && !moving.gates[a.fold])) return 0;
    const c = map.clover[a.id % map.clover.length];
    ground.flow(a.x, a.z, c.x, c.z, WHO.sheep, moving, way);
    if (!Number.isFinite(way.d)) return 0;
    dir.x = way.x;
    dir.z = way.z;
    return FLOCK.climbSpeed;
  }
  return 0;
}
/** Towards the fold of home p, through the gate or up to it. */
function home(g, a, p, speed, driven) {
  const { ground, moving, m } = g, { fold: f, gate } = ground.map.homes[p];
  const open = moving.gates[p], x = open ? f.x : gate.x + gate.nx * 1.3, z = open ? f.z : gate.z + gate.nz * 1.3, d = Math.hypot(x - a.x, z - a.z);
  ground.flow(a.x, a.z, x, z, WHO.sheep, moving, way);
  if (!open && d < 2.2) {
    // The dog knows the latch, hunger jumps, everybody else waits.
    if (driven) {
      m.homes[p].open = true;
      g.emit('gate', { p, open: true });
    } else if (a.hungry) {
      a.hungry = false;
      hop(g, a, p, false);
    }
    return 0;
  }
  if (!Number.isFinite(way.d)) return 0;
  dir.x = way.x;
  dir.z = way.z;
  return speed;
}

/**
 * Whoever drives sheep more or less towards the own open gate gets help: they bend towards the gap, around fence corners and down the trails.
 * Sheep in somebody else's fold that a thief frightens look for the gate too. Sets dir. ux, uz: where fear alone would send them.
 * @returns {number} share of the help, 0 none
 */
function funnel(g, a, b, ux, uz) {
  const { ground, moving, m } = g, { homes } = ground.map;
  if (a.fold >= 0) {
    if (m.homes[a.fold].house === b.house || !moving.gates[a.fold]) return 0;
    const q = homes[a.fold].gate, dx = q.x + q.nx * 2 - a.x, dz = q.z + q.nz * 2 - a.z, d = Math.hypot(dx, dz) || 1;
    dir.x = dx / d;
    dir.z = dz / d;
    return ux * dir.x + uz * dir.z > -0.5 ? FLOCK.funnelNear : 0;
  }
  let p = -1, near = FLOCK.funnel;
  homes.forEach((h, i) => {
    if (m.homes[i].house !== b.house || !moving.gates[i] || m.homes[i].dark) return;
    const d = Math.hypot(h.gate.x - a.x, h.gate.z - a.z);
    if (d < near) (near = d), (p = i);
  });
  if (p < 0) return 0;
  const { fold: f } = homes[p];
  ground.flow(a.x, a.z, f.x, f.z, WHO.sheep, moving, way);
  if (!Number.isFinite(way.d)) return 0;
  const along = way.x * ux + way.z * uz, close = Math.max(0, 1 - near / 14);
  if (along < -0.45 + (1 - close) * 0.4) return 0;
  dir.x = way.x;
  dir.z = way.z;
  homeward = p;
  return FLOCK.funnelFar + (FLOCK.funnelNear - FLOCK.funnelFar) * close;
}

export function stepFlock(g, dt) {
  const { ground, moving, m, now, rng, el } = g, { map } = ground;
  const zvonko = m.animals.find((a) => a.kind === 'zvonko'), carrier = zvonko?.mode === 'carried' ? g.body(zvonko.by) : null;
  const bell = zvonko && zvonko.mode !== 'lost' && !zvonko.held && Math.hypot(carrier ? carrier.vx : zvonko.vx, carrier ? carrier.vz : zvonko.vz) > 0.5 ? zvonko : null;
  const salts = m.items.filter((i) => i.kind === 'salt' && i.up < 0.4);
  const runners = m.animals.filter((a) => a.mode === 'flee' || (a.mode === 'follow' && a.dog >= 0));
  for (const a of m.animals) {
    // A contest moves its own ram or ewe: it sets a.held and clears it on exit.
    if (a.held || a.mode === 'lost' || a.mode === 'drag' || a.mode === 'float' || a.mode === 'tug') continue;
    const kind = ANIMALS[a.kind];
    if (a.mode === 'carried') {
      const b = g.body(a.by);
      if (!b || !(b.ids.includes(a.id) || b.ids.includes(BEAST_OF_BURDEN + a.id))) Object.assign(a, { mode: 'walk', by: null, up: 0, until: now + 600 });
      else {
        a.x = b.x;
        a.z = b.z;
        a.up = 1.3 + b.up;
        a.yaw = b.yaw;
      }
      continue;
    }
    if (a.mode === 'air' || a.mode === 'hop') {
      fly(g, a, dt);
      if (a.mode === 'air' || a.mode === 'hop' || a.mode === 'carried') continue;
    }
    if (a.kind === 'bato' && stepBato(g, a, dt)) {
      belong(g, a);
      continue;
    }
    if (a.mode === 'sleep') {
      belong(g, a);
      continue;
    }

    // 1. Fear
    let fx = 0, fz = 0, fear = 0, leave = false, driver = null, most = 0;
    if (a.kind !== 'bato' && a.dog < 0) for (const b of m.bodies) {
      const dx = a.x - b.x, dz = a.z - b.z, d2 = dx * dx + dz * dz;
      if (d2 > 10.5 || b.up > 1 || b.mode === 'lifted' || b.mode === 'milk') continue;
      if (a.kind === 'lamb' && a.last === b.id && now - a.lastAt < FLOCK.followMs) continue;
      const mine = a.fold >= 0 && m.homes[a.fold].house === b.house, v = Math.hypot(b.vx, b.vz), runs = v > FLOCK.runner && !mine;
      const range = (runs ? FLOCK.scare : FLOCK.shy) * (talentOf(b).shy ?? 1) * (mine || a.full ? FLOCK.lazy : 1), d = Math.sqrt(d2) || 0.01;
      if (d >= range || (!runs && v < 0.5 && d > 0.8)) continue;
      const w = 1.2 - d / range;
      fx += (dx / d) * w;
      fz += (dz / d) * w;
      fear = Math.max(fear, runs ? 2 : 1);
      if (w > most) (most = w), (driver = b);
      if (!mine) leave = true;
    }
    let x = a.vx, z = a.vz, speed = Math.hypot(x, z);
    const n = Math.hypot(fx, fz);
    if (fear && n > 0.01) {
      const fast = a.mode === 'flee' ? Math.max(speed, FLOCK.driveSpeed) : fear === 2 ? FLOCK.driveSpeed : FLOCK.dodge * (a.full ? 0.6 : 1), keep = a.mode === 'flee' ? 0.5 : 0.25, s = speed || 1;
      let ux = fx / n, uz = fz / n;
      const help = funnel(g, a, driver, ux, uz);
      ux += (dir.x - ux) * help;
      uz += (dir.z - uz) * help;
      // Once on the way she keeps going for a moment, also when the shepherd turns to the next one.
      if (help && a.fold < 0) {
        a.goal = homeward;
        a.goalUntil = now + FLOCK.keepGoingMs;
      }
      x = (x / s) * keep + ux;
      z = (z / s) * keep + uz;
      const k = fast / (Math.hypot(x, z) || 1);
      x *= k;
      z *= k;
      if (fear === 2) {
        a.mode = 'flee';
        a.until = Math.max(a.until, now + FLOCK.fleeMs);
      } else if (a.mode !== 'flee') {
        a.mode = 'walk';
        a.until = now + 450;
      }
    }
    if (a.mode === 'flee') leave = true;

    // 2. Wishes of its own, while nobody frightens it
    if (!fear && a.mode !== 'flee' && !(a.mode === 'stare' && now < a.until)) {
      const v = wish(g, a, bell, salts);
      if (a.mode === 'hop') continue;
      if (v > 0) {
        a.mode = v < 0.1 ? 'graze' : 'follow';
        a.until = now + 300;
        x = dir.x * v;
        z = dir.z * v;
        leave = true;
        if (v < 0.1) x = z = 0;
      } else if (a.mode === 'follow') a.until = 0;
    }

    // 3. The herd: runners take their neighbours along
    if (runners.length && a.mode !== 'follow' && !(a.mode === 'stare' && now < a.until) && a.kind !== 'bato') {
      let hx = 0, hz = 0, c = 0;
      for (const o of runners) {
        if (o === a) continue;
        const dx = o.x - a.x, dz = o.z - a.z;
        if (dx * dx + dz * dz > FLOCK.copyRange * FLOCK.copyRange) continue;
        hx += o.vx;
        hz += o.vz;
        c++;
      }
      if (c) {
        hx /= c;
        hz /= c;
        if (a.mode === 'flee') {
          x += (hx - x) * FLOCK.copy;
          z += (hz - z) * FLOCK.copy;
        } else if (!fear && Math.hypot(hx, hz) > 1.5) {
          a.mode = 'walk';
          a.until = now + 350;
          x = hx * 0.8;
          z = hz * 0.8;
        }
      }
    }

    // 4. Nothing special: graze, stroll, look around
    if (now >= a.until) {
      const stroll = a.mode === 'graze' && rng.chance(0.5);
      a.mode = stroll ? 'walk' : 'graze';
      a.until = now + rng.range(900, 2600);
      a.leak = false;
      x = z = 0;
      if (stroll) {
        let tx = a.x + rng.range(-4, 4), tz = a.z + rng.range(-4, 4);
        if (a.fold >= 0) {
          a.leak = rng.chance(FLOCK.leak) && !(m.homes[a.fold].built.includes('fountain') && EFFECTS.fountain.stay && a.collar === m.homes[a.fold].house + 1);
          const f = map.homes[a.fold].fold;
          if (a.leak) (tx = map.homes[a.fold].gate.x + map.homes[a.fold].gate.nx * 2), (tz = map.homes[a.fold].gate.z + map.homes[a.fold].gate.nz * 2);
          else (tx = f.x + rng.range(-1, 1) * (f.hx - 0.8)), (tz = f.z + rng.range(-1, 1) * (f.hz - 0.8));
        } else {
          // Strays drift back to where the others are.
          const c = m.kind === 'season' && m.season === SUMMER ? map.clover[a.id % 3] : map.commons, far = Math.hypot(c.x - a.x, c.z - a.z);
          if (far > 11 && rng.chance(0.7)) {
            ground.flow(a.x, a.z, c.x, c.z, WHO.sheep, moving, way);
            if (Number.isFinite(way.d)) (tx = a.x + way.x * 3), (tz = a.z + way.z * 3);
          }
        }
        const d = Math.hypot(tx - a.x, tz - a.z) || 1;
        x = ((tx - a.x) / d) * kind.walk;
        z = ((tz - a.z) / d) * kind.walk;
      }
    }
    if (a.mode === 'graze' || a.mode === 'stare') x = z = 0;
    if (a.leak) leave = true;
    speed = Math.hypot(x, z);

    // 5. An open gate nearby pulls whoever comes from outside
    if (speed > 0.9 && a.fold < 0 && a.kind !== 'bato') for (let p = 0; p < 3; p++) {
      if (!moving.gates[p] || m.homes[p].dark || (a.goal >= 0 && a.goal !== p)) continue;
      const q = map.homes[p].gate, ox = a.x - q.x, oz = a.z - q.z;
      if (ox * q.nx + oz * q.nz < -0.2 || Math.hypot(ox, oz) > FLOCK.gateRange + 0.6) continue;
      const tx = q.x - q.nx * FLOCK.gateDeep - a.x, tz = q.z - q.nz * FLOCK.gateDeep - a.z, d = Math.hypot(tx, tz) || 1, along = ((x / speed) * tx + (z / speed) * tz) / d;
      if (along < -0.3) continue;
      const k = FLOCK.gatePull + 0.25 * Math.max(0, 1 - Math.hypot(ox, oz) / FLOCK.gateRange);
      x += ((tx / d) * speed - x) * k;
      z += ((tz / d) * speed - z) * k;
      const s = speed / (Math.hypot(x, z) || 1);
      x *= s;
      z *= s;
    }

    // 6. Room between the woolly ones
    for (const o of m.animals) {
      if (o === a || o.mode === 'lost' || o.mode === 'carried' || o.up > 0.5) continue;
      const dx = a.x - o.x, dz = a.z - o.z, d = Math.hypot(dx, dz);
      if (d > FLOCK.apart || d < 1e-3) continue;
      const push = (FLOCK.apart - d) * 1.6;
      x += (dx / d) * push;
      z += (dz / d) * push;
    }

    // 7. Legs
    const k = Math.min(1, 9 * dt);
    a.vx += (x - a.vx) * k;
    a.vz += (z - a.vz) * k;
    const x0 = a.x, z0 = a.z;
    if (Math.abs(a.vx) + Math.abs(a.vz) > 0.02) {
      a.x += a.vx * dt;
      a.z += a.vz * dt;
      const no = () => ground.onCliff(a.x, a.z) || ground.rampAt(a.x, a.z)?.kind === 'gully' || (a.fold >= 0 && !leave && ground.foldAt(a.x, a.z, 0) !== a.fold) || (el.flood > 0.25 && a.mode !== 'flee' && ground.inFlood(a.x, a.z, el) && !ground.inFlood(x0, z0, el));
      if (no()) {
        // Slide along the edge, or turn around.
        a.z = z0;
        if (no()) {
          a.x = x0;
          a.z = z0 + a.vz * dt;
          if (no()) {
            a.z = z0;
            a.vx *= -0.6;
            a.vz *= -0.6;
          }
        }
      }
      ground.push(a, kind.r, WHO.sheep, moving);
      if (Math.hypot(a.vx, a.vz) > 0.25) a.yaw += Math.atan2(Math.sin(Math.atan2(a.vx, a.vz) - a.yaw), Math.cos(Math.atan2(a.vx, a.vz) - a.yaw)) * Math.min(1, 10 * dt);
    }

    // 8. Clover makes ewes round
    if (m.kind === 'season' && m.season === SUMMER && a.kind === 'ewe' && !a.full && !a.shorn && g.t < 60000 && ground.inClover(a.x, a.z)) {
      const quick = a.collar && m.homes.some((h) => h.house === a.collar - 1 && h.built.includes('fountain'));
      a.fill += dt * 1000 * (quick ? SPAN.cloverFill / EFFECTS.fountain.fillMs : 1);
      if (a.fill >= (a.fed ? SPAN.cloverRefill : SPAN.cloverFill)) a.full = true;
    }
    belong(g, a);
  }
  crowd(g);
}

/** One second inside a fold and the collar changes. */
function belong(g, a) {
  const { m, now, ground } = g, fold = ground.foldAt(a.x, a.z);
  if (fold !== a.fold) {
    a.fold = fold;
    a.foldAt = now;
    return;
  }
  if (fold < 0 || now - a.foldAt < FLOCK.collarMs || m.kind === 'yard') return;
  const home = m.homes[fold], owner = a.collar - 1;
  if (home.house < 0 || home.dark) return;
  if (a.savedBy >= 0) {
    const b = g.body(a.savedBy);
    if (b && owner === home.house && b.house !== owner && now - a.savedAt < FLOCK.savedMs) {
      bank(g, b.house, STARS.goodNeighbour, 'neighbour', a.x, a.z, b);
      count(b, 'neighbour');
    }
    a.savedBy = -1;
  }
  if (owner === home.house) return;
  // Whoever carried it, otherwise whoever stands behind it, gets the credit.
  let by = now - a.lastAt < FLOCK.followMs ? g.body(a.last) : null, near = 6;
  if (!by) for (const b of m.bodies) {
    const d = Math.hypot(b.x - a.x, b.z - a.z);
    if (b.house === home.house && d < near) (near = d), (by = b);
  }
  collar(g, a, home.house, by);
}

/** Full folds: the newest guest hops out again. Barns: eight sheep sleep behind a door. */
function crowd(g) {
  const { m, now } = g;
  g.hopAt ??= [0, 0, 0].map(() => now + FLOCK.hopMs);
  for (let p = 0; p < 3; p++) {
    if (m.homes[p].house < 0) continue;
    const herd = flockIn(g, p);
    if (m.homes[p].built.includes('barn') && m.season === WINTER && m.kind === 'season') {
      const beds = EFFECTS.barn.sleeps - herd.filter((a) => a.mode === 'sleep').length, next = beds > 0 && herd.find((a) => a.mode === 'graze' && a.kind !== 'bato' && a.collar === m.homes[p].house + 1);
      if (next) Object.assign(next, { mode: 'sleep', vx: 0, vz: 0, until: 0 });
    }
    if (herd.length <= foldLimit(m)) g.hopAt[p] = now + FLOCK.hopMs;
    else if (now >= g.hopAt[p] && m.kind === 'season') {
      g.hopAt[p] = now + FLOCK.hopMs;
      const out = herd.filter((a) => a.mode !== 'sleep' && a.kind !== 'bato').sort((a, b) => b.foldAt - a.foldAt)[0];
      if (out) {
        out.last = -1;
        hop(g, out, p);
      }
    }
  }
}
