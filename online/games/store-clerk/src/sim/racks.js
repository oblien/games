// Shelves: a tip meter, a creak, half a second of falling, dominoes, and lifting them up again.
// Private fields of a rack: push (tip meter), dir (last push), fall { t, creak, energy, n }, up (lifting progress), rise (seconds left of standing up), crew (who lifts).
import { BTN, isFree } from '../protocol.js';
import { TUNE } from '../data/tune.js';
import { GOODS } from '../data/goods.js';
import { fact } from './emit.js';
import { inBox, rackSolid } from './layout.js';
import { has, mem, modOf } from './state.js';
import { addItem, isDown } from './items.js';
import { isClerk, knock } from './people.js';

const R = TUNE.rack;
const CREAK = R.creak, QUICK = 0.06;
const fallAt = (S, spot) => (S.layout.twist === 'waves' || has(S, 'bolts', Math.max(0, spot.team)) ? R.bolted : R.fall);
/** Is it standing, so that one can use it? */
export const stands = (S, i) => !isDown(S, i) && !S.racks[i].fall;

/** Add to the tip meter of a shelf. dir: +1 falls towards +z (axis x) or +x (axis z), -1 the other way. At 100 it goes over and may take neighbours along. */
export function pushRack(S, rack, amount, dir, by = -1) {
  const r = S.racks[rack], spot = S.layout.racks[rack];
  if (!r || spot.kind !== 'shelf' || r.fall || r.rise > 0 || isDown(S, rack)) return;
  r.push = (r.push ?? 0) + amount;
  r.dir = dir >= 0 ? 1 : -1;
  r.by = by;
  r.byT = S.t;
  if (r.push >= fallAt(S, spot)) topple(S, rack, Math.min(R.push.max, r.push), 1, CREAK);
}
function topple(S, i, energy, n, creak) {
  const r = S.racks[i], spot = S.layout.racks[i];
  r.fall = { t: -creak, creak, energy, n };
  r.push = 0;
  r.up = 0;
  r.crew = [];
  fact(S, 'creak', { rack: i, x: spot.x, z: spot.z, by: r.by });
}

export function stepRacks(S, dt) {
  for (const r of S.racks) {
    const spot = S.layout.racks[r.i];
    if (spot.kind !== 'shelf') continue;
    if (r.fall) falling(S, r, spot, dt);
    else if (r.rise > 0) {
      r.rise = Math.max(0, r.rise - dt);
      r.tilt = r.rise ? (r.dir ?? 1) * 44 * (r.rise / 0.3) : 0;
    } else if (isDown(S, r.i)) heave(S, r, spot, dt);
    else if (r.push > 0) {
      r.push = Math.max(0, r.push - R.drain * dt);
      r.tilt = r.push ? r.dir * Math.min(15, r.push * 0.14) : 0;
    } else r.tilt = 0;
  }
}
function falling(S, r, spot, dt) {
  const f = r.fall, was = Math.abs(r.tilt);
  f.t += dt;
  if (f.t < 0) {
    // The creak: it leans, trembles and everybody runs.
    r.tilt = r.dir * (9 + 5 * (1 + f.t / f.creak));
    return;
  }
  const k = Math.min(1, f.t / R.fallTime);
  r.tilt = r.dir * (14 + 76 * k * k);
  if (was <= 45 && Math.abs(r.tilt) > 45) flatten(S, r, spot);
  if (k < 1) return;
  r.tilt = 90 * r.dir;
  r.fall = null;
  r.push = 0;
  fact(S, 'timber', { rack: r.i, by: r.by, n: f.n, x: spot.x, z: spot.z });
  spillGoods(S, r, spot);
  if (f.energy * R.chain >= R.fall * 0.2)
    for (const other of S.layout.racks) {
      if (other.kind !== 'shelf' || other.i === r.i || !near(spot, other, r.dir) || !stands(S, other.i) || S.racks[other.i].rise > 0) continue;
      const o = S.racks[other.i], power = f.energy * R.chain + (o.push ?? 0);
      o.dir = other.axis === spot.axis ? r.dir : o.dir ?? 1;
      o.by = r.by;
      o.byT = S.t;
      if (power >= fallAt(S, other)) topple(S, other.i, Math.min(R.push.max, power), f.n + 1, QUICK);
      else o.push = power;
    }
}
/** Neighbours in the direction of the fall, closer than one shelf is tall. */
function near(a, b, dir) {
  if (a.axis === 'x') {
    const gap = dir > 0 ? b.z - b.d / 2 - (a.z + a.d / 2) : a.z - a.d / 2 - (b.z + b.d / 2);
    return gap >= -0.05 && gap <= R.chainReach && Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2) > 0.5;
  }
  const gap = dir > 0 ? b.x - b.w / 2 - (a.x + a.w / 2) : a.x - a.w / 2 - (b.x + b.w / 2);
  return gap >= -0.05 && gap <= R.chainReach && Math.min(a.z + a.d / 2, b.z + b.d / 2) - Math.max(a.z - a.d / 2, b.z - b.d / 2) > 0.5;
}
function flatten(S, r, spot) {
  const box = rackSolid(spot, 90 * r.dir), dx = spot.axis === 'x' ? 0 : r.dir, dz = spot.axis === 'x' ? r.dir : 0;
  for (const b of [...S.clerks, ...S.npcs]) {
    if (b.y > 1 || !inBox(box, b.x, b.z, 0.15)) continue;
    knock(S, b, { x: dx, z: dz, power: 1.3, by: isClerk(b) && b.id === r.by ? -1 : r.by, how: 'shelf', seconds: TUNE.shove.down });
    // Out from under it, to the front edge.
    if (spot.axis === 'x') b.z = r.dir > 0 ? Math.max(b.z, box.z1 - 0.2) : Math.min(b.z, box.z0 + 0.2);
    else b.x = r.dir > 0 ? Math.max(b.x, box.x1 - 0.2) : Math.min(b.x, box.x0 + 0.2);
  }
  for (const it of S.items)
    if (!it.fly && inBox(box, it.x, it.z, 0.1)) Object.assign(it, { fly: true, air: false, soft: true, y: 0.02, vx: dx * S.rng.range(2, 4) + S.rng.range(-1, 1), vz: dz * S.rng.range(2, 4) + S.rng.range(-1, 1), vy: S.rng.range(1.5, 3), by: r.by, byT: S.t });
}
/** Up to six goods jump off, some of them do not survive. */
function spillGoods(S, r, spot) {
  const full = S.rng.shuffle(r.slots.map((s, k) => (s ? k : -1)).filter((k) => k >= 0)).slice(0, R.drop);
  const L = spot.axis === 'x' ? spot.w : spot.d;
  for (const k of full) {
    const good = r.slots[k] - 1, along = ((k % 5) - 2) * (L / 5.2) + S.rng.range(-0.2, 0.2), out = R.height + 0.75 + S.rng.range(0, 0.4), side = S.rng.range(-1, 1), v = S.rng.range(1.5, 3.4);
    r.slots[k] = 0;
    const p = spot.axis === 'x' ? { x: spot.x + along, z: spot.z + out * r.dir, vx: side, vz: v * r.dir } : { x: spot.x + out * r.dir, z: spot.z + along, vx: v * r.dir, vz: side };
    const it = addItem(S, { t: good, by: r.by, ...p, y: 0.5, vy: S.rng.range(2.5, 4) });
    it.air = false;
    it.safe = !GOODS[good].breaks || !S.rng.chance(0.3);
  }
}
/** Lifting: everybody with empty hands who stands at it helps. */
function heave(S, r, spot, dt) {
  const box = rackSolid(spot, 90 * (r.dir ?? Math.sign(r.tilt))), crew = [];
  for (const c of S.clerks) {
    if (!isFree(c.st) || c.hold || mem(c).lunge > 0 || !inBox(box, c.x, c.z, TUNE.heave.reach)) continue;
    // Running past is not helping. Standing, pushing towards it or holding GRAB is.
    const i = S.inputs[c.id], m = i?.m ?? [0, 0], to = { x: Math.max(box.x0, Math.min(box.x1, c.x)) - c.x, z: Math.max(box.z0, Math.min(box.z1, c.z)) - c.z };
    if (Math.hypot(m[0], m[1]) < 0.3 || (i?.b ?? 0) & BTN.GRAB || m[0] * to.x + m[1] * to.z > 0) crew.push(c);
  }
  if (!crew.length) r.up = Math.max(0, (r.up ?? 0) - dt * 0.4);
  else {
    const H = TUNE.heave, alone = crew.length === 1 ? modOf(S, crew[0]).heaveAlone ?? H.alone : crew.length === 2 ? H.two : H.three;
    const slow = crew.reduce((n, c) => n + (modOf(S, c).heave ?? 1), 0) / crew.length;
    r.up = (r.up ?? 0) + dt / (alone * slow);
    for (const c of crew) {
      c.work = Math.min(1, r.up);
      if (!(r.crew ??= []).includes(c.id)) r.crew.push(c.id);
    }
  }
  const dir = r.dir ?? (Math.sign(r.tilt) || 1);
  r.dir = dir;
  r.tilt = dir * (90 - 38 * Math.min(1, r.up));
  if (r.up < 1) return;
  r.up = 0;
  r.rise = 0.3;
  r.tilt = 44 * dir;
  fact(S, 'heaved', { rack: r.i, by: crew.map((c) => c.id), x: spot.x, z: spot.z, of: r.by });
  r.crew = [];
}
