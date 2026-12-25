// Bots play with the hands of a person: they see things late, miss some, press a little early or late, and use the same buttons.
// level 0..1: 0.3 is a beginner, 0.5 a friend, 0.8 somebody who practised. State lives in p.b, nothing here changes the world.
import { AMBER, BACK, FOOT, HOOK, ROCK, ROUND, SEAT, SHOVE, WORM } from '../tune.js';
import { MODE, clamp, pathAt, wrap } from './worm.js';
import { ST, danger, hookSpot } from './people.js';
import { rockAt } from './arena.js';

const spot = {}, pt = {};
const brain = (W, p) => ({ st: -1, react: 0, wave: 0, hold: 0, holdTo: 0, dodge: 0, side: 1, dashT: 0, seen: -1, plan: 'amber', planTo: 0, aim: null, aimTo: 0, wob: 0, hookT: 0, act: W.time + W.rng.range(100, 500), hesitate: 0 });
/** Reaction time in ms: about 420 for a beginner, 260 for a good player, never the same twice. */
const reaction = (W, p) => Math.max(150, 480 - 260 * p.level + W.rng.gauss(0, 60));

export function think(W, p, dt) {
  const b = (p.b ??= brain(W, p)), it = { mx: 0, mz: 0, ma: 0, mu: 0, hold: false, steer: 0, dive: false, press: [] };
  if (b.st !== p.st) (b.st = p.st), (b.wave = b.hold = 0), (b.aim = null), (b.act = W.time + reaction(W, p)), (b.dodge = 0);
  if (p.st === ST.BACK) back(W, p, b, it);
  else if (p.st === ST.SEAT) seat(W, p, b, it, dt);
  else if (p.st === ST.FOOT) foot(W, p, b, it);
  else if (p.st === ST.BELLY && W.rng.chance(dt * 4)) it.press.push(['hic']);
  return it;
}

function back(W, p, b, it) {
  const w = W.worms[p.w], rider = W.people[w.rider], now = W.time, rng = W.rng;
  const goal = rider ? WORM.seat + 2.1 : WORM.seat, run = p.a > goal + 0.2 ? 1 : 0;
  // The hump comes from the front, and whoever runs forward meets it sooner. When will it be here?
  let ahead = 0;
  const here = danger(w, p.a, w.s, w.v);
  for (let d = 1; d <= 16 && !ahead; d += 1.5) if (p.a - d > 0 && danger(w, p.a - d, w.s, w.v)) ahead = d;
  if (here || ahead) {
    if (!b.wave) {
      b.wave = 1;
      const sees = rng.chance(0.55 + 0.45 * p.level), eta = here ? 0 : (ahead / Math.max(5, w.v + run * BACK.speed)) * 1000;
      b.hold = sees ? now + Math.max(reaction(W, p) * 0.7, eta - 170 + rng.gauss(0, 170 - 120 * p.level)) : here ? now + reaction(W, p) : 0;
      if (!sees) b.wave = 2;
    } else if (b.wave === 2 && here) (b.wave = 3), (b.hold = now + reaction(W, p)); // felt it under the feet: usually too late
    b.holdTo = now + 90;
  } else if (now > b.holdTo) b.wave = b.hold = 0;
  it.hold = b.hold > 0 && now >= b.hold;
  if (it.hold) return;
  b.wob += (rng.gauss(0, 1) - b.wob) * 0.05;
  it.ma = run ? -1 : p.a < goal - 0.5 ? 1 : 0;
  it.mu = clamp(-p.u * 3 + b.wob * 0.6, -1, 1); // stay on top, wobble a little
  if (now < b.act || now < p.shoveAt) return;
  const near = SHOVE.reach - 0.2;
  if (rider && Math.hypot(p.a - WORM.seat, p.u * WORM.radius) < near) (it.press.push(['shove']), (b.act = now + SHOVE.every * 1000 + rng.range(60, 520 - 300 * p.level)));
  else if (rng.chance(0.05 + 0.03 * p.level)) {
    const foe = W.people.find((o) => o !== p && o.st === ST.BACK && o.w === p.w && Math.hypot(o.a - p.a, (o.u - p.u) * WORM.radius) < near);
    if (foe) (it.press.push(['shove']), (b.act = now + 700 + rng.range(100, 700)));
  }
}

function seat(W, p, b, it, dt) {
  const w = W.worms[p.w], now = W.time, rng = W.rng, k = p.level, last = W.ends - now < ROUND.lastCall * 1000;
  // Pick somebody on the sand, look again every half second
  if (!b.aim || now > b.aimTo || b.aim.st !== ST.FOOT) {
    let best = null, score = 1e9;
    for (const q of W.people) {
      if (q.st !== ST.FOOT || rockAt(W.arena, q.x, q.z)) continue;
      const d = Math.hypot(q.x - w.x, q.z - w.z), turn = Math.abs(wrap(Math.atan2(q.x - w.x, q.z - w.z) - w.yaw)), v = d + turn * 22 + (d < 16 && turn > 0.5 ? 50 : 0);
      if (v < score) (score = v), (best = q);
    }
    (b.aim = best), (b.aimTo = now + rng.range(350, 700));
  }
  let bearing = 0, dist = 99;
  if (b.aim) {
    dist = Math.hypot(b.aim.x - w.x, b.aim.z - w.z);
    const lead = (dist / WORM.lunge) * (0.3 + 0.7 * k);
    bearing = wrap(Math.atan2(b.aim.x + b.aim.vx * lead - w.x, b.aim.z + b.aim.vz * lead - w.z) - w.yaw);
  } else bearing = Math.sin(now / 1700) * 0.4;
  b.wob += (rng.gauss(0, 1) - b.wob) * 0.04;
  const wish = clamp(-bearing * 2.6 + b.wob * (0.5 - 0.35 * k), -1, 1);
  b.steer = (b.steer ?? 0) + (wish - (b.steer ?? 0)) * Math.min(1, dt * (3 + 5 * k)); // hands are slower than eyes
  it.steer = b.steer;
  if (now < b.act) return;
  let climbers = 0, close = 99;
  for (const q of W.people) if (q.st === ST.BACK && q.w === w.id) (climbers++, (close = Math.min(close, q.a)));
  if (close - WORM.seat < SEAT.kick - 0.2 && w.kickT <= 0 && rng.chance(dt * (1.6 + 4 * k))) return void (it.press.push(['kick']), (b.act = now + 250));
  const afford = w.temper < (last ? 200 : 86);
  const wall = Math.hypot(w.x + Math.sin(w.yaw) * 34, w.z + Math.cos(w.yaw) * 34) > W.arena.radius;
  const stone = W.arena.rocks.some((q) => q.gone <= 0 && Math.abs(-(q.x - w.x) * Math.cos(w.yaw) + (q.z - w.z) * Math.sin(w.yaw)) < 10 && (q.x - w.x) * Math.sin(w.yaw) + (q.z - w.z) * Math.cos(w.yaw) > 0 && (q.x - w.x) * Math.sin(w.yaw) + (q.z - w.z) * Math.cos(w.yaw) < 44);
  if (b.aim && afford && dist > 11 && dist < 30 && Math.abs(bearing) < 0.55 && !((stone || wall) && rng.chance(0.75 + 0.2 * k)) && rng.chance(dt * (1.5 + 3 * k))) return void (it.press.push(['bite']), (b.act = now + 300));
  if (climbers && close < 30 && afford && rng.chance(dt * (0.45 + 0.7 * k))) return void (it.press.push(['buck']), (b.act = now + 900));
  if (climbers && close < 24 && w.temper < 60 && !b.dive && rng.chance(dt * 0.25)) b.dive = now + rng.range(900, 1900);
  if (b.dive) (it.dive = now < b.dive), now > b.dive + 1500 && (b.dive = 0);
}

function foot(W, p, b, it) {
  const now = W.time, rng = W.rng, k = p.level, last = W.ends - now < ROUND.lastCall * 1000 + 4000;
  // Danger first: a mouth that points at me
  for (const w of W.worms) {
    if (w.mode !== MODE.WIND && w.mode !== MODE.LUNGE) { if (b.seen === w.id) b.seen = -1; continue; }
    const dx = p.x - w.x, dz = p.z - w.z, d = Math.hypot(dx, dz), turn = Math.abs(wrap(Math.atan2(dx, dz) - w.yaw));
    if (d > 45 || turn > 0.6 || b.seen === w.id) continue;
    b.seen = w.id;
    b.dodge = rng.chance(0.5 + 0.45 * k) ? now + reaction(W, p) : 0;
    b.side = -dx * Math.cos(w.yaw) + dz * Math.sin(w.yaw) > 0 ? 1 : -1;
    if (rng.chance(0.14 - 0.1 * k)) b.side *= -1; // wrong way
    // Beginners panic and jump at the roar, others wait for the flash. dashT: seconds before the mouth arrives
    b.dashT = rng.chance(0.55 - 0.5 * k) ? 9 : 0.3 + rng.gauss(0, 0.17 - 0.11 * k);
    b.from = w.id;
  }
  if (b.dodge && b.seen >= 0 && now >= b.dodge) {
    const w = W.worms[b.from], rx = -Math.cos(w.yaw) * b.side, rz = Math.sin(w.yaw) * b.side;
    it.mx = rx;
    it.mz = rz;
    const along = (p.x - w.x) * Math.sin(w.yaw) + (p.z - w.z) * Math.cos(w.yaw), eta = (along - WORM.mouthFront) / (WORM.lunge * 0.85) + (w.mode === MODE.WIND ? w.left * 0.7 : 0);
    if (eta < b.dashT && eta > -0.2 && now >= p.dashAt) it.press.push(['dash', { yaw: Math.atan2(rx, rz) }]);
    return;
  }
  if (now < b.act) return;
  // Up again when a body passes, sometimes stay for the amber
  if (now > b.planTo) (b.planTo = now + rng.range(1500, 4000)), (b.plan = rng.chance(last ? 1 : 0.62) ? 'board' : 'amber'), (b.pick = rng.int(0, AMBER.count - 1));
  const ready = now >= p.hookAt, s = ready ? hookSpot(W.worms, W.arena, p.x, p.z, p.yaw, HOOK.range - 0.5, spot) : null;
  if (s && b.plan === 'board') {
    if (!b.hookT) return void (b.hookT = now + reaction(W, p) * 0.8);
    if (now < b.hookT) return;
    b.hookT = 0;
    it.press.push(['hook', { w: s.w, a: s.a }]);
    return;
  }
  b.hookT = 0;
  // Nobody wants to stand in front of a hungry head: with the rope still in the sand, a rock is a friend
  let gx = 0, gz = 0, threat = null;
  for (const w of W.worms) { const d = Math.hypot(p.x - w.x, p.z - w.z); if (d < 48 && Math.abs(wrap(Math.atan2(p.x - w.x, p.z - w.z) - w.yaw)) < 0.8) threat = w; }
  if (threat && !ready && b.rock === undefined) b.rock = rng.chance(0.25 + 0.6 * k) ? W.arena.rocks.filter((q) => q.gone <= 0 && Math.hypot(q.x - p.x, q.z - p.z) < 32).sort((a, c) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(c.x - p.x, c.z - p.z))[0] ?? null : null;
  if (!threat || ready) b.rock = undefined;
  if (b.rock && b.rock.gone <= 0) {
    const dx = b.rock.x - threat.x, dz = b.rock.z - threat.z, l = Math.hypot(dx, dz) || 1; // behind it, seen from the mouth
    (gx = b.rock.x + (dx / l) * (ROCK.radius + 2.5)), (gz = b.rock.z + (dz / l) * (ROCK.radius + 2.5));
  } else if (b.plan === 'board') {
    // Run to where the middle of the body will be
    let near = 1e9;
    for (const w of W.worms) for (const a of [-14, 8, 24, 40, 54]) { const q = pathAt(w, w.s - a, pt), d = Math.hypot(q.x - p.x, q.z - p.z); if (d < near) (near = d), (gx = q.x), (gz = q.z); }
  } else (gx = W.amber[b.pick].x), (gz = W.amber[b.pick].z);
  const d = Math.hypot(gx - p.x, gz - p.z);
  if (b.plan === 'amber' && d < 3) { b.wob += (rng.gauss(0, 1) - b.wob) * 0.05; it.mx = b.wob * 0.5; it.mz = 0.2 * b.wob; }
  else if (d > 0.5) (it.mx = (gx - p.x) / d), (it.mz = (gz - p.z) / d);
  // Close quarters: a shove costs nothing
  if (now >= p.shoveAt && rng.chance(0.03)) { const o = W.people.find((q) => q !== p && q.st === ST.FOOT && Math.hypot(q.x - p.x, q.z - p.z) < SHOVE.reach); if (o) it.press.push(['shove']); }
}
