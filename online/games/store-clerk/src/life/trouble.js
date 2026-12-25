// Things that go wrong: thieves, fights, goats, raccoons, trucks, big objects, cakes, van orders, a leaking freezer, a blown fuse.
// Every incident has a start function (called by director.js) and a step. Whoever caused or solved it comes from npc.by, spill.by and so on, set by core.
import { ACT, CS, FX, NS } from '../protocol.js';
import { BIGS, GOODS, THING, WET, isGood } from '../data/goods.js';
import { NPC, NPCS, isAnimal, isShopper } from '../data/people.js';
import { CREW, INCIDENTS } from '../data/shift.js';
import { TUNE } from '../data/tune.js';
import { addBig, addItem, addSpill, isDown, knock, moveNpc, npcFree, pushRack, putSlot, racksFor, removeBig, stockOf, takeSlot } from '../sim/api.js';
import { fact } from '../sim/emit.js';
import { solidsNow } from '../sim/layout.js';
import { clerkOf, dist, mem, modOf, npcOf } from '../sim/state.js';
import { addNpc, aisleAt, awake, canHelp, cashIn, clamp, closest, counts, doorOf, inCone, isOpen, later, look, removeNpc, shoppers } from './kit.js';
import { canStand, lose, steer, travel } from './nav.js';
import { assortment, complain, exit, spawnShopper, walk } from './shoppers.js';
import { say } from './speaker.js';

const mode = (n, m) => ((n.b.mode = m), (n.b.t = 0), lose(n.b.nav));

/** Racks a villain can reach into: standing, with something in it. */
const filled = (S, team) => S.layout.racks.filter((r) => (r.team === team || r.team < 0) && !isDown(S, r.i) && S.racks[r.i].slots.some((s) => s));
function goodStand(S, r, n) {
  const free = r.stands.filter((s) => canStand(S, s));
  return free.length ? free.sort((a, b) => dist(a, n) - dist(b, n))[0] : r.stands[0];
}
/** Put a product back where it belongs, or on the floor next to a spot. */
export function putBack(S, team, t, spot) {
  for (const r of racksFor(S, t, team)) if (!isDown(S, r.i) && putSlot(S, r.i, t) >= 0) return true;
  const a = S.rng.range(-3, 3);
  addItem(S, { t, x: spot.x + Math.sin(a) * 0.4, y: 0.8, z: spot.z + Math.cos(a) * 0.4, vx: Math.sin(a) * 1.5, vy: 2, vz: Math.cos(a) * 1.5, by: -1 });
  return false;
}

// ------------------------------------------------------------------------------------------------ thief

export function startThief(S, { team = 0 } = {}) {
  const door = doorOf(S, team), n = addNpc(S, NPC.THIEF, door.out.x, door.out.z + S.rng.range(-0.6, 0.6), { mode: 'sneak', team, got: [], wants: S.rng.int(2, 3), t: 0, rack: -1, alarm: 0, passed: -1, seen: [] });
  n.yaw = look(n, door);
  S.life.tally.thieves++;
  return n;
}
function stepThief(S, n, dt) {
  const b = n.b;
  n.bag = b.got.length;
  if (b.mode === 'sneak') {
    n.st = NS.WALK;
    if (b.alarm) {
      // Somebody is coming, or it takes too long: run.
      const near = closest(S.clerks, n, 1.9, (c) => c.st === CS.WALK);
      if (b.got.length >= b.wants || S.t - b.alarm > 7000 || (near && S.t - b.alarm > 900)) return mode(n, 'run');
    }
    if (b.rack < 0) {
      const list = filled(S, b.team).filter((r) => !b.seen.includes(r.i));
      if (!list.length) return mode(n, 'run');
      const best = list.map((r) => [r, travel(S, n, r.stands[0] ?? r) * (b.alarm ? 1 : 0.4) + (closest(S.clerks, r, 2.4) ? 6 : 0) + S.rng.range(0, 7) - GOODS[r.good].price * 0.15]).sort((p, q) => p[1] - q[1])[0][0];
      b.rack = best.i;
      b.spot = { ...goodStand(S, best, n) };
      b.t = 0;
      lose(b.nav);
    }
    const w = steer(S, n, b.spot, b.nav, { near: 0.35 });
    if (!w.there && !(b.nav.stuck > 3)) return walk(S, n, w, dt, null, NPCS[NPC.THIEF].sneak / NPCS[NPC.THIEF].speed);
    walk(S, n, null, dt, look(n, S.layout.racks[b.rack]));
    if ((b.t += dt) < (b.alarm ? 0.7 : 1)) return;
    const t = takeSlot(S, b.rack);
    if (t >= 0) {
      b.got.push(t);
      if (!b.alarm) {
        b.alarm = S.t;
        fact(S, 'thief', { npc: n.id, x: n.x, z: n.z });
      }
    }
    b.seen.push(b.rack);
    b.rack = -1;
  } else if (b.mode === 'run') {
    n.st = NS.STORM;
    const near = closest(S.clerks, n, 2.2, awake);
    if (near) b.passed = near.id;
    const spot = { x: n.x, z: n.z };
    if (!exit(S, n, dt)) return;
    if (!b.got.length) return;
    cashIn(S, b.team, -INCIDENTS.thief.lose, -1, 'thief');
    fact(S, 'gone', { npc: n.id, t: b.got[0], by: b.passed, ...spot });
  } else {
    n.st = NS.WALK; // beaten, empty sack
    exit(S, n, dt, 0.5);
  }
}
/** Any knock, any grab: the sack bursts and everything flies home. */
export function catchThief(S, n, by, how) {
  const b = n.b;
  if (n.kind !== NPC.THIEF || !b || b.done) return;
  b.done = true;
  for (const t of b.got.splice(0)) putBack(S, b.team, t, n);
  n.bag = 0;
  mode(n, 'beaten');
  cashIn(S, b.team, INCIDENTS.thief.win, by, 'thief');
  fact(S, 'caught', { npc: n.id, by, how, x: n.x, z: n.z });
}

// ------------------------------------------------------------------------------------------------ fight

/** An open place in the aisles, away from doors and tills. */
export function openSpot(S, team = 0, { door = 4, till = 2.5 } = {}) {
  const L = S.layout, spots = [];
  for (const r of L.racks) if (r.team === team || r.team < 0) for (const s of r.stands) if (canStand(S, s) && L.doors.every((d) => dist(d, s) > door) && L.tills.every((t) => dist(t.head, s) > till && dist(t.clerk, s) > till) && canStand(S, { x: s.x + 1, z: s.z }) + canStand(S, { x: s.x - 1, z: s.z }) + canStand(S, { x: s.x, z: s.z + 1 }) + canStand(S, { x: s.x, z: s.z - 1 }) > 2) spots.push(s);
  return spots.length ? S.rng.pick(spots) : (L.spawns.find((s) => s.team === team) ?? L.spawns[0]);
}
export function startFight(S, { team = 0 } = {}) {
  // Two shoppers who are here already get into an argument, otherwise two new ones bring it along.
  const calm = shoppers(S).filter((n) => n.b?.team === team && n.b.mode === 'shop' && npcFree(n) && !n.b.role), pair = calm.slice(0, 2);
  while (pair.length < 2) pair.push(spawnShopper(S, { kind: NPC.REGULAR, team }));
  const spot = openSpot(S, team), f = { a: pair[0].id, b: pair[1].id, x: spot.x, z: spot.z, team, until: 0, from: S.t, hit: S.t + 3000 };
  pair.forEach((n, i) => {
    Object.assign(n.b, { role: 'fighter', side: i ? 1 : -1 });
    mode(n, 'fighter');
    n.want = 0;
    n.ask = false;
  });
  S.life.fights.push(f);
  return f;
}
function stepFights(S, dt) {
  const L = S.life;
  L.fights = L.fights.filter((f) => {
    const pair = [f.a, f.b].map((id) => npcOf(S, id)).filter((n) => n?.b?.role === 'fighter');
    if (!pair.length) return false;
    if (!f.until && (S.t - f.from > 7000 || (pair.length === 2 && pair.every((n) => dist(n, f) < 0.9)))) {
      f.until = S.t + INCIDENTS.fight.time * 1000;
      fact(S, 'fight', { a: f.a, b: f.b, x: f.x, z: f.z });
    }
    if (f.until && S.t > f.until) {
      complain(S, f.team, 1, f.x, f.z);
      for (const n of pair) (n.b.role = null), (n.b.got = []), mode(n, 'storm');
      return false;
    }
    for (const n of pair) {
      if (!npcFree(n)) continue;
      if (!f.until || dist(n, f) > 1) {
        n.st = f.until ? NS.STORM : NS.WALK;
        walk(S, n, steer(S, n, { x: f.x + n.b.side * 0.42, z: f.z }, n.b.nav, { near: 0.2, others: false }), dt);
      } else {
        n.st = pair.length === 2 ? NS.FIGHT : NS.RAGE;
        const a = S.t / 420 + (n.b.side > 0 ? Math.PI : 0), to = { x: f.x + Math.cos(a) * 0.42, z: f.z + Math.sin(a) * 0.42 };
        moveNpc(S, n, clamp((to.x - n.x) * 3, -1, 1), clamp((to.z - n.z) * 3, -1, 1), 2.4, dt);
        n.yaw = look(n, pair.find((p) => p !== n) ?? { x: n.x + Math.cos(a), z: n.z + Math.sin(a) });
      }
    }
    if (f.until && S.t > f.hit && pair.length === 2 && pair.every((n) => n.st === NS.FIGHT)) {
      // The cloud hits whoever stands next to it, and leans on shelves.
      f.hit = S.t + S.rng.int(3500, 5500);
      const c = closest(S.clerks, f, 1.5, (k) => k.st === CS.WALK), r = closest(S.layout.racks, f, 2.6, (k) => k.kind === 'shelf' && !isDown(S, k.i));
      if (c && S.rng.chance(0.5)) knock(S, c, { x: c.x - f.x, z: c.z - f.z, power: 0.7, by: -1, how: 'body' });
      if (r && S.rng.chance(0.5)) pushRack(S, r.i, 60, r.axis === 'x' ? Math.sign(r.z - f.z) || 1 : Math.sign(r.x - f.x) || 1, -1);
    }
    return true;
  });
}

// ------------------------------------------------------------------------------------------------ animals

export function startAnimal(S, kind = NPC.GOAT, { team = 0 } = {}) {
  const door = doorOf(S, team), n = addNpc(S, kind, door.out.x, door.out.z + S.rng.range(-0.6, 0.6), { mode: 'roam', team, got: [], rack: -1, t: 0, meals: 0, bored: S.t + (kind === NPC.GOAT ? 55000 : 40000), butt: 0 });
  fact(S, 'animal', { npc: n.id, kind, x: door.x, z: door.z });
  return n;
}
function stepAnimal(S, n, dt) {
  const b = n.b, goat = n.kind === NPC.GOAT;
  n.bag = b.got.length;
  if (b.mode === 'roam' && (S.t > b.bored || (!isOpen(S) && b.t > 1))) mode(n, 'home');
  if (b.mode === 'home') {
    n.st = NS.WALK;
    const t = b.got[0], spot = { x: n.x, z: n.z };
    if (exit(S, n, dt, goat ? 0.8 : 1) && t !== undefined) fact(S, 'gone', { npc: n.id, t, by: -1, ...spot });
    return;
  }
  // The goat lowers its head at anybody who stands in front of it. Come from behind.
  if (goat && S.t > b.butt) {
    const foe = closest(S.clerks, n, 1.7, (c) => c.st === CS.WALK && !(c.fx & (FX.HEN | FX.SAFE)) && inCone(n, c, 100, 1.7));
    if (foe) (b.butt = S.t + 5200), (b.aim = S.t + 520), (b.foe = foe.id);
  }
  if (b.aim) {
    const foe = clerkOf(S, b.foe);
    n.st = NS.STORM;
    if (S.t < b.aim) return walk(S, n, null, dt, foe ? look(n, foe) : null);
    moveNpc(S, n, Math.sin(n.yaw), Math.cos(n.yaw), 6, dt);
    const hit = closest(S.clerks, n, 0.95, (c) => c.st === CS.WALK && inCone(n, c, 140, 1));
    if (hit) knock(S, hit, { x: Math.sin(n.yaw), z: Math.cos(n.yaw), power: 1.1, by: -1, how: 'animal', seconds: 1.2 });
    if (hit || S.t > b.aim + 480) b.aim = 0;
    return;
  }
  if (b.rack < 0) {
    const list = filled(S, b.team);
    if (!list.length) return mode(n, 'home');
    const pick = list.map((r) => [r, travel(S, n, r.stands[0] ?? r) * 0.5 + S.rng.range(0, 8) - (goat && r.good === 6 ? 6 : 0)]).sort((p, q) => p[1] - q[1])[0][0]; // cheese first
    b.rack = pick.i;
    b.spot = { ...goodStand(S, pick, n) };
    b.t = 0;
    b.meals = 0;
    lose(b.nav);
  }
  const w = steer(S, n, b.spot, b.nav, { near: 0.35 });
  if (!w.there && !(b.nav.stuck > 4)) return (n.st = NS.WALK), walk(S, n, w, dt, null, goat ? 0.75 : 0.7);
  if (isDown(S, b.rack) || !S.racks[b.rack].slots.some((s) => s)) return void (b.rack = -1);
  n.st = NS.EAT;
  walk(S, n, null, dt, look(n, S.layout.racks[b.rack]));
  if ((b.t += dt) < NPCS[n.kind].eats) return;
  b.t = 0;
  const t = takeSlot(S, b.rack);
  fact(S, 'eat', { npc: n.id, t, rack: b.rack, x: n.x, z: n.z });
  if (goat) {
    if (++b.meals >= 4) b.rack = -1;
  } else {
    b.got = [t];
    mode(n, 'home');
  }
}
/** Hit on the nose: a raccoon lets go of what it stole. */
function scare(S, n) {
  if (n.kind !== NPC.RACCOON || !n.b?.got?.length) return;
  putBack(S, n.b.team, n.b.got.pop(), n);
  n.b.rack = -1;
  if (n.b.mode === 'home' && S.t < n.b.bored) mode(n, 'roam');
}

// ------------------------------------------------------------------------------------------------ out of the door

/** A thief, fighter or animal that lands, lies or is put down next to a door is out. npc.by gets the credit. */
function checkDoors(S) {
  for (const n of S.npcs.slice()) {
    const b = n.b;
    if (!b || n.st === NS.CARRIED || n.st === NS.FLY) {
      if (b) (b.air = true), (b.by = n.by ?? -1);
      continue;
    }
    if (!b.air) continue;
    const L = S.layout, door = closest(L.doors, n, 1.25) ?? closest(L.doors.map((d) => ({ ...d.out, team: d.team, x: d.out.x, z: d.out.z })), n, 1.6), off = n.x < 0.3 || n.z < 0.3 || n.x > L.w - 0.3 || n.z > L.d - 0.3;
    if (!door && !off) {
      if (npcFree(n)) b.air = false;
      continue;
    }
    if (S.round.mode === 'rival' && isShopper(n.kind) && b.role !== 'fighter') {
      if (npcFree(n)) b.air = false;
      continue; // escorts, see rival.js
    }
    b.air = false;
    const by = b.by ?? -1, row = { npc: n.id, by, kind: n.kind, x: n.x, z: n.z };
    if (isAnimal(n.kind)) cashIn(S, b.team, (n.kind === NPC.GOAT ? INCIDENTS.goat : INCIDENTS.raccoon).win, by, 'animal');
    else if (n.kind === NPC.THIEF) catchThief(S, n, by, 'carry');
    else if (b.role === 'fighter') cashIn(S, b.team, INCIDENTS.fight.win, by, 'fight');
    else if (isShopper(n.kind) && b.mode !== 'leave' && b.mode !== 'storm') complain(S, b.team ?? 0, 1, n.x, n.z); // throwing out a customer is not a solution
    else continue;
    if (isAnimal(n.kind) && b.got?.length) putBack(S, b.team, b.got.pop(), n);
    fact(S, 'out', row);
    removeNpc(S, n);
  }
}

// ------------------------------------------------------------------------------------------------ truck, big objects, cake

/** Products that are running out, worst first. */
export const shortages = (S, team = 0) => assortment(S, team).map(([t]) => [t, stockOf(S, t, team) / Math.max(1, racksFor(S, t, team).length) + S.pallets.reduce((n, p) => n + p.stack.filter((s) => s === t).length, 0) * 1.2]).sort((a, b) => a[1] - b[1]).map(([t]) => t);

export function startTruck(S, { team = 0, at = null, boxes = 0, fast = false } = {}) {
  const spot = at ?? S.layout.delivery.find((d) => d.team === team) ?? S.layout.spawns[0], n = boxes || CREW.truck[S.round.crew];
  fact(S, 'truck', { x: spot.x, z: spot.z, n });
  S.life.truck = { left: n, until: S.t + INCIDENTS.truck.time * 1000 + 3000, team, x: spot.x, z: spot.z };
  const goods = shortages(S, team);
  for (let i = 0; i < n; i++) later(S, (fast ? 0.5 : 2.6) + i * 0.4, 'box', { a: goods[i % Math.min(goods.length, 5)], x: spot.x, z: spot.z });
  if (!fast) say(S, 'truck');
}
export function dropBox(S, { a, x, z }) {
  const N = canStand(S, { x, z }) ? { x, z } : (S.layout.spawns[0] ?? { x, z }), g = S.rng.range(-3, 3);
  addItem(S, { t: THING.BOX, a, n: TUNE.box.units, x: N.x + Math.sin(g) * 0.45, y: 2.8, z: N.z + Math.cos(g) * 0.45, vx: Math.sin(g) * 0.6, vy: 0, vz: Math.cos(g) * 0.6, by: -1 });
}
/** Boxes that went to their place while the truck waits. */
function truckFact(S, by) {
  const T = S.life.truck;
  if (!T || T.left < 1 || S.t > T.until) return;
  T.left--;
  cashIn(S, T.team, INCIDENTS.truck.win, by, 'truck');
  if (!T.left) S.life.truck = null;
}

/** All places a big object can be carried to, with the length of the way. A big one needs 1.3 m. */
export function wideWay(S, from, r = 0.62) {
  const solids = solidsNow(S.layout, S), W = S.layout.w * 2, D = S.layout.d * 2, seen = new Map(), queue = [];
  const ok = (a, b) => {
    const x = a / 2, z = b / 2;
    return x > 0.6 && z > 0.6 && x < S.layout.w - 0.6 && z < S.layout.d - 0.6 && !solids.some((s) => Math.hypot(x - clamp(x, s.x0, s.x1), z - clamp(z, s.z0, s.z1)) < r);
  };
  let best = null, near = 9;
  for (let a = Math.floor(from.x * 2) - 4; a <= from.x * 2 + 4; a++) for (let b = Math.floor(from.z * 2) - 4; b <= from.z * 2 + 4; b++) if (ok(a, b) && Math.hypot(a / 2 - from.x, b / 2 - from.z) < near) (near = Math.hypot(a / 2 - from.x, b / 2 - from.z)), (best = [a, b]);
  if (!best) return [];
  seen.set(best[1] * W + best[0], 0);
  queue.push([...best, 0]);
  for (let i = 0; i < queue.length; i++) {
    const [a, b, d] = queue[i];
    for (const [x, z] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (x >= 0 && z >= 0 && x < W && z < D && !seen.has(z * W + x) && ok(x, z)) seen.set(z * W + x, d + 0.5), queue.push([x, z, d + 0.5]);
  }
  return queue.map(([a, b, d]) => ({ x: a / 2, z: b / 2, d }));
}
/** Something for two people. k: index in BIGS */
export function startBig(S, k, { team = 0, at = null } = {}) {
  if (S.bigs.length >= 3) return null;
  const L = S.layout, cake = BIGS[k].id === 'cake', freezer = L.racks.find((r) => r.kind === 'freezer' && r.team === team);
  const wish = at ?? (cake && freezer ? (freezer.stands[0] ?? freezer) : (L.delivery.find((d) => d.team === team) ?? L.spawns[0])), way = wideWay(S, wish);
  if (!way.length) return null;
  const from = way[0], door = doorOf(S, team);
  const far = way.filter((s) => s.d > 7 && s.d < 24 && dist(s, door) > 2.5 && L.tills.every((t) => dist(t.head, s) > 2.4 && dist(t.clerk, s) > 1.6) && S.bigs.every((b) => dist(b, s) > 2) && (L.teams === 1 || s.x < L.w / 2 === !team));
  const goal = cake ? way.slice().sort((a, b) => dist(a, door) - dist(b, door))[0] : far.length ? S.rng.pick(far) : way.at(-1);
  if (!goal || dist(goal, from) < 3) return null;
  const big = addBig(S, k, from.x, from.z, { x: goal.x, z: goal.z });
  Object.assign(big, { until: S.t + INCIDENTS[cake ? 'cake' : 'big'].time * 1000, team, last: [] });
  if (cake) fact(S, 'cake', { x: from.x, z: from.z });
  say(S, cake ? 'cake' : BIGS[k].id === 'statue' ? 'statue' : 'truck', { n: aisleAt(S, from.x, from.z) });
  return big;
}
function stepBigs(S) {
  for (const b of S.bigs.slice()) {
    const crew = [b.a, b.b].filter((id) => id >= 0);
    if (crew.length) b.last = crew;
    if (!b.goal) {
      if (b.junk && S.t > b.junk && !crew.length) removeBig(S, b.id);
      continue;
    }
    const cake = BIGS[b.k].id === 'cake';
    if (dist(b, b.goal) < 0.95) {
      cashIn(S, b.team ?? 0, BIGS[b.k].prize, crew[0] ?? -1, cake ? 'cake' : 'big');
      for (const id of crew) if (clerkOf(S, id)?.hold?.k === 27) clerkOf(S, id).hold = null; // HOLD.BIG
      for (const id of crew) if (clerkOf(S, id)?.st === CS.BIG) (clerkOf(S, id).st = CS.WALK), (clerkOf(S, id).stT = 0);
      fact(S, 'bigDone', { big: b.id, k: b.k, by: crew.length ? crew : (b.last ?? []), x: b.goal.x, z: b.goal.z });
      removeBig(S, b.id);
    } else if (S.t > b.until) {
      b.goal = null; // it stays in the way for a while
      b.junk = S.t + 40000;
      if (cake) splat(S, b);
    }
  }
}
/** The cake does not make it. Cream on every face within three metres. */
function splat(S, b) {
  const by = b.last?.[0] ?? b.by ?? -1;
  addSpill(S, 6, b.x, b.z, by);
  for (const [x, z] of [[0.9, 0.4], [-0.8, 0.6]]) if (canStand(S, { x: b.x + x, z: b.z + z })) addSpill(S, 6, b.x + x, b.z + z, by);
  for (const c of S.clerks) if (dist(c, b) < 3) mem(c).mask = S.t + 3000; // core shows it
  removeBig(S, b.id);
}

// ------------------------------------------------------------------------------------------------ van orders

/** Where the van takes things: through the door. */
export const vanSpot = (S, team = 0) => {
  const d = doorOf(S, team);
  return { x: (d.x + d.out.x) / 2, z: d.z };
};
export function startVan(S, { team = 0 } = {}) {
  const goods = assortment(S, team).filter(([t]) => S.layout.racks.some((r) => r.good === t && r.kind === 'shelf')), want = Array.from({ length: INCIDENTS.van.size }, () => S.rng.weighted(goods)).sort((a, b) => a - b);
  const id = (S.life.vanId = ((S.life.vanId ?? 0) % 90) + 1), v = { id, team, want, got: 0, until: S.t + INCIDENTS.van.time * 1000, by: [], ...vanSpot(S, team) };
  S.life.vans.push(v);
  fact(S, 'van', { job: id, x: v.x, z: v.z });
  say(S, 'van');
  return v;
}
/** core: something comes to rest or is put down. Does the van want it? */
export function vanTakes(S, item, by) {
  const box = item.t === THING.BOX, t = box ? item.a : item.t;
  if (!isGood(t)) return false;
  for (const v of S.life.vans) {
    if (Math.hypot(item.x - v.x, item.z - v.z) > 1.9 || !v.want.includes(t)) continue;
    let units = box ? (item.n || TUNE.box.units) : 1;
    while (units-- > 0 && v.want.includes(t)) {
      v.want.splice(v.want.indexOf(t), 1);
      v.got++;
      if (by >= 0 && !v.by.includes(by)) v.by.push(by);
      fact(S, 'vanItem', { by, t, left: v.want.length, x: v.x, z: v.z });
    }
    if (!v.want.length) {
      cashIn(S, v.team, INCIDENTS.van.win, by, 'van');
      fact(S, 'vanDone', { by: v.by, x: v.x, z: v.z });
      S.life.vans.splice(S.life.vans.indexOf(v), 1);
    }
    return true;
  }
  return false;
}
function stepVans(S) {
  for (const v of S.life.vans.slice()) {
    if (S.t < v.until) continue;
    if (v.got) cashIn(S, v.team, v.got * INCIDENTS.van.item, -1, 'van');
    S.life.vans.splice(S.life.vans.indexOf(v), 1);
  }
}

// ------------------------------------------------------------------------------------------------ leak and fuse

export function startLeak(S) {
  const list = S.layout.racks.filter((r) => r.kind === 'freezer');
  if (!list.length || S.life.leak) return;
  const r = S.rng.pick(list);
  S.life.leak = { rack: r.i, p: 0, next: S.t + 1500 };
  fact(S, 'leak', { rack: r.i, x: r.x, z: r.z });
  say(S, 'leak', { n: r.aisle });
}
/** Clerks who hold GRAB with empty hands next to a spot. Fills the ring over their heads. */
function repair(S, spots, thing, times, dt) {
  const crew = S.clerks.filter((c) => canHelp(S, c) && spots.some((s) => dist(c, s) < 1.3));
  if (!crew.length) return (thing.p = Math.max(0, thing.p - dt * 0.3)), null;
  const speed = Math.max(...crew.map((c) => modOf(S, c).repair ?? 1)) / (crew.length > 1 ? times[1] : times[0]);
  thing.p += dt * speed;
  for (const c of crew) (c.work = Math.min(1, thing.p)), (c.act = ACT.PLACE), (c.actT = 0.3);
  return thing.p >= 1 ? crew.map((c) => c.id) : null;
}
export const fuseSpot = (S) => S.layout.office[0] ?? S.layout.spawns[0];
function stepRepairs(S, dt) {
  const L = S.life;
  if (L.leak) {
    const r = S.layout.racks[L.leak.rack], by = repair(S, r.stands, L.leak, [TUNE.leak.alone, TUNE.leak.two], dt);
    if (S.t > L.leak.next) {
      L.leak.next = S.t + TUNE.leak.every * 1000;
      const s = S.rng.pick(r.stands.filter((p) => canStand(S, p)).slice(0, 4));
      if (s) addSpill(S, WET, s.x + S.rng.range(-0.4, 0.4), s.z + S.rng.range(-0.2, 0.4), -1);
    }
    if (by) {
      L.leak = null;
      cashIn(S, r.team < 0 ? 0 : r.team, INCIDENTS.leak.win, by[0], 'fix');
      fact(S, 'fixed', { what: 'leak', by, x: r.x, z: r.z });
    }
  }
  if (S.env.dark && L.fuse) {
    const spot = fuseSpot(S), by = repair(S, [spot], L.fuse, [TUNE.power.fuse, TUNE.power.fuse * 0.6], dt);
    if (by) {
      L.fuse.done = true; // director.js owns S.env and turns the light on
      cashIn(S, 0, INCIDENTS.fuse.win, by[0], 'fix');
      fact(S, 'fixed', { what: 'fuse', by, x: spot.x, z: spot.z });
    }
  }
}

// ------------------------------------------------------------------------------------------------ all of it

/** Facts of this step that change something here. Called once per fact at the end of the step. */
export function troubleFact(S, name, d) {
  const n = d.npc >= 0 ? npcOf(S, d.npc) : null;
  if (name === 'hit' && n) {
    if (n.kind === NPC.THIEF) catchThief(S, n, d.by, d.how);
    scare(S, n);
  } else if (name === 'lift' && n) {
    if (n.kind === NPC.THIEF) catchThief(S, n, d.by, 'grab');
    scare(S, n);
    if (n.b) n.b.by = d.by;
  } else if (name === 'slip' && n?.kind === NPC.THIEF) catchThief(S, n, d.by >= 0 ? d.by : spillBy(S, d), 'spill');
  else if ((name === 'place' && d.ok && d.n > 1) || (name === 'swish' && d.n > 1) || (name === 'place' && d.t === THING.BOX)) truckFact(S, d.by);
  else if (name === 'bigDrop') {
    const b = S.bigs.find((k) => k.id === d.big);
    if (b && BIGS[b.k].id === 'cake') splat(S, b);
  }
}
/** Whoever spilled it has caught the thief. Cleaning is overrated. */
const spillBy = (S, d) => closest(S.spills, d, 1.5)?.by ?? -1;

export function stepTrouble(S, dt) {
  if (counts(S)) stepFights(S, dt), stepVans(S), stepBigs(S), stepRepairs(S, dt);
  for (const n of S.npcs.slice()) {
    if (!n.b || !npcFree(n)) continue;
    if (n.kind === NPC.THIEF) stepThief(S, n, dt);
    else if (isAnimal(n.kind)) stepAnimal(S, n, dt);
  }
  checkDoors(S);
}
/** Closing time: villains run, animals go home. */
export function endTrouble(S) {
  const L = S.life;
  for (const n of S.npcs) {
    if (!n.b) continue;
    if (n.b.role === 'fighter') (n.b.role = null), mode(n, 'leave');
    if (n.kind === NPC.THIEF && n.b.mode === 'sneak') mode(n, 'run');
    if (isAnimal(n.kind)) mode(n, 'home');
  }
  Object.assign(L, { vans: [], truck: null, leak: null, fights: [] });
  for (const b of S.bigs) b.goal = null;
}
