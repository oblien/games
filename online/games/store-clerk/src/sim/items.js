// Loose things: throwing, flying, catching, bouncing, rolling, breaking, bursting, and landing where they belong.
// item.y is the bottom of the thing. fly is true in the air and while it rolls. Private fields: soft (a dropped box does not burst), to (what the
// throw was aimed at), air (has not touched anything yet), from (where it was thrown), rocket, hits, pass.
import { ACT, CS, FX, HOLD, NS, TARGET, isFree } from '../protocol.js';
import { giveNpc, takeItem } from '../life/index.js';
import { GOOD, GOODS, SPILLS, THING, WET, isGood, massOf } from '../data/goods.js';
import { TUNE } from '../data/tune.js';
import { collide } from './body.js';
import { fact } from './emit.js';
import { inBox, onIce, rackSolid } from './layout.js';
import { clerkOf, dist, has, itemOf, mem, modOf, nextId } from './state.js';
import { act, friends, isClerk, knock, mark, who } from './people.js';
import { pushRack } from './racks.js';
import { feedTill, tillGap } from './tills.js';
import { cartRoom, loadCart } from './carts.js';

const I = TUNE.item, G = TUNE.throw.gravity;
export const isDown = (S, rack) => Math.abs(S.racks[rack].tilt) > 45;

/** Put a loose thing into the world. Over TUNE.item.max the oldest resting one rolls away. @returns {import('../protocol.js').Item} */
export function addItem(S, { t, a = 0, x, y = 0, z, vx = 0, vy = 0, vz = 0, by = -1, n = 0, soft = false, to = null, pass = 0 }) {
  const it = { id: nextId(S, 'item'), t, a, x, y, z, r: S.rng.range(-3, 3), fly: !!(vx || vy || vz || y > 0.05), vx, vy, vz, by, n, born: S.t, byT: S.t, soft: soft || (t === THING.BOX && by < 0) /* what falls off a truck is well packed */, to, air: true, pass, fx: x, fz: z };
  if (S.items.length >= I.max) {
    // Loose goods go first, then boxes, mops never.
    let k = S.items.findIndex((i) => !i.fly && i.t < GOODS.length);
    if (k < 0) k = S.items.findIndex((i) => i.t !== THING.MOP);
    S.items.splice(Math.max(0, k), 1);
  }
  S.items.push(it);
  return it;
}
export function removeItem(S, id) {
  const it = itemOf(S, id);
  if (it) S.items.splice(S.items.indexOf(it), 1);
  return it;
}
/** A mess on the floor. Merges with one that is already there. Over TUNE.spill.max the oldest one dries up. */
export function addSpill(S, k, x, z, by = -1) {
  const near = S.spills.find((s) => s.k === k && Math.hypot(s.x - x, s.z - z) < 0.6);
  if (near) {
    near.r = Math.min(0.95, near.r + 0.08);
    near.dry = 0;
    if (near.by < 0) near.by = by;
    return near;
  }
  if (S.spills.length >= TUNE.spill.max) S.spills.shift();
  // Never under a shelf, where no mop gets.
  const p = { x, z };
  collide(p, 0.35, S.core.solids ?? S.layout.solids);
  p.x = Math.max(0.5, Math.min(S.layout.w - 0.5, p.x));
  p.z = Math.max(0.5, Math.min(S.layout.d - 0.5, p.z));
  const s = { id: nextId(S, 'spill'), k, x: p.x, z: p.z, r: S.rng.range(...TUNE.spill.r), by, byT: S.t, mop: 0, dry: 0 };
  S.spills.push(s);
  if (SPILLS[k]) fact(S, 'spill', { k, by, x: s.x, z: s.z });
  return s;
}

// ------------------------------------------------------------------------------------------------ slots of a rack

/** Take one good out of a rack: `good` or whatever comes first when good is -1. @returns {number} the product or -1 */
export function takeSlot(S, rack, good = -1) {
  const r = S.racks[rack], k = r.slots.findLastIndex((s) => s && (good < 0 || s === good + 1));
  if (k < 0) return -1;
  const got = r.slots[k] - 1;
  r.slots[k] = 0;
  return got;
}
/** Put one good into the first free slot. The rules decide elsewhere whether it belongs there. @returns {number} slot or -1 when full */
export function putSlot(S, rack, good) {
  const r = S.racks[rack], k = r.slots.indexOf(0);
  if (k >= 0) r.slots[k] = good + 1;
  return k;
}
/** How far a point is from the box a rack stands on. 0 inside. */
export const rackGap = (spot, x, z) => Math.hypot(Math.max(0, Math.abs(x - spot.x) - spot.w / 2), Math.max(0, Math.abs(z - spot.z) - spot.d / 2));
export const roomFor = (r) => r.slots.reduce((n, s) => n + (s ? 0 : 1), 0);
export const canStack = (S, p) => p.stack.length < (has(S, 'pallets', S.layout.pallets[p.i].team) ? TUNE.pallet.big : TUNE.pallet.stack);

// ------------------------------------------------------------------------------------------------ throwing

/** Launch slope by weight: light goods fly flat, heavy ones in a lob. */
const slopeOf = (mass) => {
  const k = Math.max(0, Math.min(1, (mass - 0.3) / 0.85));
  return TUNE.throw.flatLight + (TUNE.throw.flatHeavy - TUNE.throw.flatLight) * k;
};
export const HAND = 1.25;
/** Speed that carries a thing from hand height over d metres and arrives at height y1. @returns {{vh:number, vy:number, time:number}} */
export function throwSpeed(d, mass, y1 = 0, y0 = HAND) {
  let slope = slopeOf(mass);
  if (y0 + slope * d - y1 < 0.35) slope = (y1 - y0 + 0.35) / d;
  const vh = d * Math.sqrt(G / 2 / (y0 + slope * d - y1));
  return { vh, vy: slope * vh, time: d / vh };
}
/** Throw what the hands hold towards a spot (from throwSpot in target.js). hold: { k, a, n } @returns the item in the air */
export function throwItem(S, c, h, spot, w) {
  const dx = spot.x - c.x, dz = spot.z - c.z, d = Math.max(0.6, Math.hypot(dx, dz)), a = Math.atan2(dx, dz), v = throwSpeed(d, massOf(h.k), spot.y ?? 0);
  c.yaw = a;
  const mod = modOf(S, c), start = Math.min(0.45, d / 3);
  const it = addItem(S, {
    t: h.k, a: h.a & 31, n: h.n, by: c.id, x: c.x + Math.sin(a) * start, y: HAND, z: c.z + Math.cos(a) * start, vx: Math.sin(a) * v.vh, vy: v.vy, vz: Math.cos(a) * v.vh,
    to: spot.snap ? { k: spot.snap.k, i: spot.snap.i } : null, pass: S.t - mem(c).passT < TUNE.catch.streakFor * 1000 ? mem(c).pass : 0,
  });
  it.safe = h.k === THING.BOX && !!mod.safeBox;
  it.fx = c.x;
  it.fz = c.z;
  fact(S, 'throw', { by: c.id, t: h.k, x: c.x, z: c.z, yaw: a, w, id: it.id });
  return it;
}

// ------------------------------------------------------------------------------------------------ one step

export function stepItems(S, dt) {
  const slide = Math.abs(S.env.deck) > 0.7 ? Math.sign(S.env.deck) : 0;
  for (const it of S.items.slice()) {
    if (it.gone) continue;
    if (it.fly) fly(S, it, dt);
    else if (slide && it.t !== THING.MOP) Object.assign(it, { fly: true, y: 0, vx: slide * S.rng.range(1.5, 3), vy: 0, vz: 0, air: false, soft: true });
  }
  if (S.items.some((it) => it.gone)) S.items = S.items.filter((it) => !it.gone);
}
const gone = (it) => ((it.gone = true), true);

function fly(S, it, dt) {
  const good = GOODS[it.t], trick = good?.trick;
  if (it.rocket > 0) return rocket(S, it, dt);
  const rolling = !it.air && it.y <= 0.001 && it.vy === 0;
  if (rolling) {
    let v = Math.hypot(it.vx, it.vz);
    const ice = onIce(S.layout, it.x, it.z);
    const drag = ice ? 0.8 : trick === 'bowl' ? 1.3 : trick === 'wheel' ? 1.7 : it.t === THING.BOX ? 9 : I.friction * 1.6;
    if (Math.abs(S.env.deck) > 0.7) it.vx += S.env.deck * 7 * dt;
    v = Math.max(0, v - drag * dt);
    const len = Math.hypot(it.vx, it.vz) || 1;
    it.vx *= v / len;
    it.vz *= v / len;
    it.r += (trick === 'wheel' || trick === 'bowl' ? 0 : v * 0.6) * dt;
    if (v < 0.25 && Math.abs(S.env.deck) <= 0.7) return settle(S, it);
  } else {
    it.vy -= G * dt;
    it.r += 5 * dt;
  }
  const speed = Math.hypot(it.vx, it.vz), steps = Math.max(1, Math.ceil((speed * dt) / 0.22));
  for (let i = 0; i < steps; i++) {
    it.x += (it.vx * dt) / steps;
    it.z += (it.vz * dt) / steps;
    if (!rolling) it.y += (it.vy * dt) / steps;
    if (meetPeople(S, it, Math.hypot(it.vx, it.vy, it.vz)) || meetSolids(S, it) || meetCart(S, it)) return;
    if (it.gone) return;
    if (!rolling && it.y <= 0 && it.vy < 0) return floor(S, it);
  }
  if (Math.abs(it.vx) + Math.abs(it.vz) > 0.4) it.r = trick === 'wheel' || trick === 'bowl' ? Math.atan2(it.vx, it.vz) : it.r;
}

/** Catch it, be handed it, or be hit by it. */
function meetPeople(S, it, speed) {
  if (S.t - it.born < 60) return false;
  for (const c of S.clerks) {
    const dx = c.x - it.x, dz = c.z - it.z, d = Math.hypot(dx, dz);
    if (d > 1.45 || c.y > 1) continue;
    const mine = c.id === it.by && S.t - it.born < 450;
    if (it.air && !mine && canCatch(S, c, it)) {
      const meant = it.to ? it.to.k === TARGET.CLERK && it.to.i === c.id : true;
      const r = (meant ? modOf(S, c).catchR ?? TUNE.catch.r : 0.6) + (c.bot ? 0 : 0.15);
      // Wait for the closest moment, so the thing really arrives in the hands.
      const away = dx * it.vx + dz * it.vz <= 0;
      if (d < r && it.y < 2.3 && (d < 0.5 || away)) return catchIt(S, c, it);
      if (d < r) continue;
    }
    if (!mine && d < 0.5 && it.y < 1.7 && speed > (it.t === GOOD.melon ? 2.2 : I.hitsAbove) && hit(S, it, c, speed)) return true;
  }
  for (const n of S.npcs) {
    const d = Math.hypot(n.x - it.x, n.z - it.z);
    if (d > 1.2 || n.y > 1) continue;
    if (isGood(it.t) && it.air && n.want === it.t + 1 && (n.ask || (it.to?.k === TARGET.NPC && it.to.i === n.id)) && it.y < 2.3 && giveNpc(S, n, it.t, it.by)) {
      fact(S, 'give', { by: it.by, npc: n.id, t: it.t, x: n.x, z: n.z });
      return gone(it);
    }
    if (d < 0.5 && it.y < 1.7 && speed > (it.t === GOOD.melon ? 2.2 : I.hitsAbove) && hit(S, it, n, speed)) return true;
  }
  return false;
}
export function canCatch(S, c, it) {
  if (c.hold || !(isFree(c.st) || c.st === CS.RIDE) || it.t === THING.COIN || it.rocket > 0) return false;
  return !(c.fx & FX.HEN && it.t === THING.BOX);
}
function catchIt(S, c, it) {
  gone(it);
  const pass = it.by >= 0 && it.by !== c.id && it.air ? (S.t - (it.born ?? 0) < TUNE.catch.streakFor * 1000 ? it.pass : 0) + 1 : 0;
  Object.assign(mem(c), { pass, passT: S.t, fish: S.t });
  c.hold = { k: it.t, a: it.a, n: it.n };
  c.yaw = Math.atan2(it.fx - c.x, it.fz - c.z);
  act(c, ACT.CATCH, 0.35);
  fact(S, 'catch', { by: c.id, from: it.by, t: it.t, n: Math.max(1, pass), x: c.x, z: c.z, id: it.id });
  // At the till it goes straight onto the belt.
  for (const t of S.tills) if (t.need === it.t + 1 && dist(c, S.layout.tills[t.i].clerk) < TUNE.till.reach + 0.3 && feedTill(S, t, it.t, it.by >= 0 ? it.by : c.id)) c.hold = null;
  return true;
}
function hit(S, it, b, speed) {
  const key = isClerk(b) ? b.id : 100 + b.id;
  if (it.hits?.includes(key)) return false;
  (it.hits ??= []).push(key);
  const mass = massOf(it.t), len = Math.hypot(it.vx, it.vz) || 1, trick = GOODS[it.t]?.trick;
  const busy = isClerk(b) ? !!b.hold || S.t < mem(b).dizzy : S.t < mem(b).dizzy, runs = Math.hypot(b.vx, b.vz) > 3;
  let power = mass < 0.3 ? 0.2 : I.knock(mass) * Math.min(1.3, speed / 9) + (busy ? 0.25 : 0) + (runs ? 0.15 : 0);
  if (trick === 'bowl') power = Math.max(1.1, power);
  knock(S, b, { x: it.vx / len, z: it.vz / len, power, by: it.by, how: 'item', seconds: TUNE.down.item });
  if (trick === 'mask' && isClerk(b)) mem(b).mask = S.t + 3000;
  if (trick === 'bowl') {
    it.vx *= 0.8;
    it.vz *= 0.8;
    return it.hits.length > 2 && smash(S, it);
  }
  if (GOODS[it.t]?.breaks && speed > I.breakAt) return smash(S, it);
  if (it.t === THING.BOX && !it.soft && speed > I.breakAt) return burst(S, it);
  it.air = false;
  it.vx *= -0.2;
  it.vz *= -0.2;
  it.vy = 2.2;
  return false;
}

/** Walls, counters, shelves. The own shelf swallows it. */
function meetSolids(S, it) {
  for (const s of S.core.solids) {
    if (it.y >= s.h - 0.05 || !inBox(s, it.x, it.z, I.r)) continue;
    if (s.kind === 'pallet') continue;
    if (s.ref >= 0 && ['rack', 'freezer', 'bin', 'pyramid'].includes(s.kind) && swallow(S, it, s.ref)) return true;
    if (s.kind === 'till' && isGood(it.t) && S.tills[s.ref].need === it.t + 1 && feedTill(S, S.tills[s.ref], it.t, it.by)) return gone(it);
    const vx = it.vx, vz = it.vz, before = { x: it.x, z: it.z };
    const h = collide(it, I.r, [s], it.y);
    if (!h) continue;
    // Coming down on top of a counter from inside its box: slide off, do not bounce back.
    const v = Math.abs(h & 1 ? vx : 0) + Math.abs(h & 2 ? vz : 0);
    if (h & 1 && Math.sign(it.x - before.x) !== Math.sign(vx)) it.vx = -vx * I.bounce;
    if (h & 2 && Math.sign(it.z - before.z) !== Math.sign(vz)) it.vz = -vz * I.bounce;
    if (s.kind === 'rack' && v > 2) {
      const spot = S.layout.racks[s.ref], p = TUNE.rack.push, along = spot.axis === 'x' ? vz : vx;
      const amount = it.t === THING.BOX ? p.crate * Math.min(1, v / 8) : it.t === GOOD.melon ? p.melon : 18 * massOf(it.t);
      if (Math.abs(along) > 1.5) pushRack(S, s.ref, amount, along, it.by);
    }
    if (v > 4.5) fact(S, 'thud', { t: it.t, v, x: it.x, z: it.z });
    if (v > I.breakAt * 0.8 && GOODS[it.t]?.breaks) return smash(S, it);
    if (v > I.breakAt && it.t === THING.BOX && !it.soft) return burst(S, it);
    if (it.air && it.t !== THING.BOX) it.to = null;
  }
  edge(S, it);
  return false;
}
/** The store ends here. Only through a door something can fly out, and the street gives it back. */
function edge(S, it) {
  const L = S.layout, r = I.r, door = L.doors.find((d) => Math.abs(d.z - it.z) < 1.4 && Math.abs(d.x - it.x) < 3.4);
  const x0 = door && door.x < L.w / 2 ? -1.8 : r, x1 = door && door.x > L.w / 2 ? L.w + 1.8 : L.w - r;
  if (it.x < x0) (it.x = x0), (it.vx = Math.abs(it.vx) * I.bounce);
  if (it.x > x1) (it.x = x1), (it.vx = -Math.abs(it.vx) * I.bounce);
  if (it.z < r) (it.z = r), (it.vz = Math.abs(it.vz) * I.bounce);
  if (it.z > L.d - r) (it.z = L.d - r), (it.vz = -Math.abs(it.vz) * I.bounce);
}
function meetCart(S, it) {
  if (it.y > 0.95 || it.vy > 0 || (!it.air && it.y < 0.05)) return false;
  for (const k of S.carts)
    if (Math.hypot(k.x - it.x, k.z - it.z) < 0.55 && cartRoom(k, it.t) && !(it.t === THING.BOX && it.to?.k === TARGET.SLOT)) {
      loadCart(k, it);
      fact(S, 'place', { by: it.by, t: it.t, n: 1, ok: 1, rack: -1, cart: k.id, x: it.x, z: it.z });
      return gone(it);
    }
  return false;
}

/** Goods or a box right at their own shelf go in by themselves. @returns {boolean} true: nothing is left of it */
function swallow(S, it, i) {
  const spot = S.layout.racks[i], good = it.t === THING.BOX ? it.a : it.t;
  if (!isGood(good) || spot.good !== good || isDown(S, i) || S.racks[i].fall || it.once) return false;
  const units = it.t === THING.BOX ? it.n || TUNE.box.units : 1;
  let n = 0;
  while (n < units && putSlot(S, i, good) >= 0) n++;
  if (!n) return false;
  const how = Math.hypot(it.fx - spot.x, it.fz - spot.z);
  fact(S, 'swish', { by: it.by, t: good, n, rack: i, x: it.x, z: it.z, dist: how, box: it.t === THING.BOX ? 1 : 0 });
  if (n === units) return gone(it);
  it.n = units - n;
  it.once = true; // what did not fit drops in front
  it.soft = true;
  it.vx *= -0.3;
  it.vz *= -0.3;
  return false;
}
function floor(S, it) {
  const v = Math.hypot(it.vx, it.vy, it.vz), trick = GOODS[it.t]?.trick, first = it.air;
  it.y = 0;
  if (first) {
    let best = -1, near = TUNE.rack.swallow;
    const good = it.t === THING.BOX ? it.a : it.t;
    for (const spot of S.layout.racks) {
      const d = spot.good === good ? rackGap(spot, it.x, it.z) : 9;
      if (d < near && roomFor(S.racks[spot.i])) (near = d), (best = spot.i);
    }
    if (best >= 0 && swallow(S, it, best)) return;
    for (const t of S.tills) if (isGood(it.t) && t.need === it.t + 1 && tillGap(S, t.i, it.x, it.z) < 0.9 && feedTill(S, t, it.t, it.by)) return void gone(it);
    if (it.t === THING.BOX && (it.n || TUNE.box.units) >= TUNE.box.units)
      for (const p of S.pallets) {
        const spot = S.layout.pallets[p.i];
        if (Math.hypot(spot.x - it.x, spot.z - it.z) < 0.95 && canStack(S, p)) {
          p.stack.push(it.a);
          fact(S, 'place', { by: it.by, t: THING.BOX, a: it.a, n: 1, ok: 1, rack: -1, pallet: p.i, x: it.x, z: it.z });
          return void gone(it);
        }
      }
  }
  // The van, an outline, a job: asked before anything can break.
  if (first && takeItem(S, it, it.by)) return void gone(it);
  it.air = false;
  if (v > 5) fact(S, 'thud', { t: it.t, v, x: it.x, z: it.z });
  if (v > I.breakAt && GOODS[it.t]?.breaks && trick !== 'bowl' && !it.safe) return void smash(S, it);
  if (v > I.breakAt && it.t === THING.BOX && !it.soft) return void burst(S, it);
  it.safe = false;
  if (trick === 'rocket' && first && Math.hypot(it.vx, it.vz) > 3.5) it.fizz = 2;
  if (it.fizz && --it.fizz === 0) {
    it.rocket = I.rocket;
    it.a = 0;
    it.head = S.rng.range(-Math.PI, Math.PI);
    fact(S, 'thud', { t: it.t, v: 9, x: it.x, z: it.z, rocket: 1 });
    return;
  }
  const bounce = trick === 'rocket' ? 0.62 : trick === 'bowl' || it.t === THING.BOX ? 0.2 : trick === 'wheel' ? 0.3 : I.bounce;
  it.vy = -it.vy * bounce;
  const keep = trick === 'bowl' || trick === 'wheel' ? 0.92 : it.t === THING.BOX ? (onIce(S.layout, it.x, it.z) ? 0.8 : 0.45) : 0.62;
  it.vx *= keep;
  it.vz *= keep;
  if (it.vy < 1.3) it.vy = 0;
  else it.y = 0.002;
}
/** At rest. Does the store want it? */
function settle(S, it) {
  Object.assign(it, { fly: false, y: 0, vx: 0, vy: 0, vz: 0, air: false, to: null, soft: false, hits: null });
  if (takeItem(S, it, it.by)) return void gone(it);
  const L = S.layout;
  if (it.x < 0.4 || it.x > L.w - 0.4) {
    // Lying in the street: somebody kicks it back in.
    const door = L.doors.reduce((a, d) => (Math.abs(d.x - it.x) + Math.abs(d.z - it.z) < Math.abs(a.x - it.x) + Math.abs(a.z - it.z) ? d : a));
    Object.assign(it, { fly: true, vx: Math.sign(door.x - it.x || 1) * 4.5, vy: 2.6, vz: (door.z - it.z) * 1.5, y: 0.02, soft: true });
  }
}
/** A soda that has had enough. */
function rocket(S, it, dt) {
  it.rocket -= dt;
  it.head += S.rng.range(-7, 7) * dt;
  it.vx = Math.sin(it.head) * 9;
  it.vz = Math.cos(it.head) * 9;
  it.vy = 0;
  it.y = 0.25 + 0.25 * Math.abs(Math.sin(it.rocket * 9));
  it.r = it.head;
  it.x += it.vx * dt;
  it.z += it.vz * dt;
  const h = collide(it, I.r, S.core.solids, it.y);
  if (h & 1) it.head = Math.atan2(-it.vx, it.vz);
  if (h & 2) it.head = Math.atan2(it.vx, -it.vz);
  edge(S, it);
  for (const b of [...S.clerks, ...S.npcs]) if (Math.hypot(b.x - it.x, b.z - it.z) < 0.5 && b.y < 0.6 && !(b.id === it.by && isClerk(b) && S.t - it.born < 900)) hit(S, it, b, 9);
  if (it.rocket <= 0) Object.assign(it, { rocket: 0, vx: it.vx * 0.3, vz: it.vz * 0.3, vy: 2, air: false, hits: null });
}

export function smash(S, it) {
  const good = GOODS[it.t];
  fact(S, 'break', { by: it.by, t: it.t, x: it.x, z: it.z });
  if (good.spill !== null) addSpill(S, good.spill, it.x, it.z, it.by);
  // Whoever stands next to it gets some of the melon.
  return gone(it);
}
/** A box that misses: five loose goods, some of them do not survive. */
export function burst(S, it) {
  const n = it.n || TUNE.box.units, good = GOODS[it.a];
  gone(it);
  fact(S, 'burst', { by: it.by, a: it.a, x: it.x, z: it.z, n });
  let broken = 0;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + S.rng.range(-0.4, 0.4), v = S.rng.range(1.2, 2.8);
    if (good.breaks && !it.safe && S.rng.chance(TUNE.box.brokenChance)) {
      broken++;
      fact(S, 'break', { by: it.by, t: it.a, x: it.x, z: it.z });
      continue;
    }
    const o = addItem(S, { t: it.a, by: it.by, x: it.x, y: 0.3, z: it.z, vx: Math.sin(a) * v + it.vx * 0.15, vy: S.rng.range(2, 3.4), vz: Math.cos(a) * v + it.vz * 0.15, soft: true });
    o.air = false;
    o.safe = true;
  }
  if (broken) addSpill(S, good.spill, it.x, it.z, it.by);
  return true;
}
/** Fish do not like hands. */
export function stepFish(S, c) {
  if (c.hold?.k !== GOOD.fish) return;
  const m = mem(c);
  if (S.t - m.fish < I.fishJump * 1000) return;
  c.hold = null;
  const a = S.rng.range(-Math.PI, Math.PI);
  addItem(S, { t: GOOD.fish, by: c.id, x: c.x, y: 1.4, z: c.z, vx: Math.sin(a) * 2.5, vy: 4.5, vz: Math.cos(a) * 2.5 }).air = false;
  fact(S, 'drop', { by: c.id, t: GOOD.fish, x: c.x, z: c.z, jump: 1 });
}
void [HOLD, NS, clerkOf, rackSolid, friends, mark, who, WET];
