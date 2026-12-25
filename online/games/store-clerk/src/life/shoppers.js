// Shoppers: come in with a list, take things from shelves, wait, ask, queue, pay, leave happy, storm out or throw a tantrum.
// Their brain is n.b (plain data): mode, list (products still wanted), got (basket), pat and max (seconds of patience), team, rack, stand, t (seconds in this mode).
import { ACT, NS, PHASE } from '../protocol.js';
import { GOODS, isGood } from '../data/goods.js';
import { APRON, NPC, NPCS, isShopper } from '../data/people.js';
import { CREW, INCIDENTS, RIVAL, SHIFT } from '../data/shift.js';
import { TUNE } from '../data/tune.js';
import { addItem, isDown, joinQueue, leaveQueue, moveNpc, npcFree, queueSpot, racksFor, startScan, stumble, takeSlot } from '../sim/api.js';
import { pushApart } from '../sim/body.js';
import { fact } from '../sim/emit.js';
import { clerkOf, dist, has, modOf, npcOf } from '../sim/state.js';
import { addNpc, aisleAt, canHelp, cashIn, clamp, closest, counts, dayIndex, dayOf, doorOf, isOpen, look, removeNpc, shoppers } from './kit.js';
import { canStand, lose, sees, steer, travel } from './nav.js';

const HAPPY = 0.3; // patience left at the till from which a shopper counts as happy
const go = (b, mode) => ((b.mode = mode), (b.t = 0), lose(b.nav));

/** What a store sells: [product, weight]. Shelves are the daily bread, freezer, melons and ketchup the extras. */
export function assortment(S, team) {
  const out = new Map();
  for (const r of S.layout.racks) if (r.team === team || r.team < 0) out.set(r.good, Math.max(out.get(r.good) ?? 0, r.kind === 'shelf' ? 1 : 0.5));
  return [...out];
}
function makeList(S, kind, team) {
  const [least, most] = NPCS[kind].list, goods = assortment(S, team), out = [];
  let n = kind === NPC.REGULAR ? S.rng.weighted(SHIFT.list.map((w, i) => [i + 1, w])) : S.rng.int(least, most);
  if (S.round.crew >= 5 && kind !== NPC.HURRY && S.rng.chance(0.5)) n++;
  if (S.round.sale >= 0 && S.rng.chance(0.8)) out.push(S.round.sale);
  while (out.length < Math.min(n, 6)) {
    const t = S.rng.weighted(goods);
    if (!out.includes(t) || out.length >= goods.length || S.rng.chance(0.25)) out.push(t);
  }
  return out.slice(0, 6);
}
export const patienceOf = (S, kind) => dayOf(S).patience * NPCS[kind].patience * (S.lobby?.opts?.calm ? 1.3 : 1);

/** Somebody comes through the door. at: another place to appear, list: fixed shopping list */
export function spawnShopper(S, { kind = null, team = 0, at = null, list = null } = {}) {
  const day = dayIndex(S), door = doorOf(S, team);
  kind ??= S.rng.weighted(NPCS.map((d, k) => [k, isShopper(k) && d.share ? d.share[day] : 0]).filter((r) => r[1] > 0));
  const max = patienceOf(S, kind) * S.rng.range(1 - SHIFT.patienceSpread, 1 + SHIFT.patienceSpread);
  const spot = at ?? { x: door.out.x, z: door.out.z + S.rng.range(-0.8, 0.8) };
  const n = addNpc(S, kind, spot.x, spot.z, { mode: 'shop', team, list: list ?? makeList(S, kind, team), got: [], pat: max, max, t: 0, rack: -1, stand: 0, look: 0, ask: 0, seen: [], laugh: 0, laughs: 0, hop: S.rng.range(0.9, 1.1) });
  n.yaw = look(spot, door);
  n.want = n.b.list[0] + 1;
  return n;
}
/** After a restore, or when a test puts somebody into the store: make up a mind that fits what we see. */
export function adoptShopper(S, n) {
  const team = S.layout.teams === 2 && n.x > S.layout.w / 2 ? 1 : 0, max = patienceOf(S, n.kind), till = S.tills.find((t) => t.npc === n.id || t.queue.includes(n.id));
  const got = till?.npc === n.id && till.goods ? till.goods.slice() : Array.from({ length: n.bag ?? 0 }, () => S.rng.weighted(assortment(S, team)));
  n.b = { mode: till ? (till.npc === n.id ? 'pay' : 'queue') : n.st === NS.STORM ? 'storm' : n.st === NS.HAPPY ? 'leave' : 'shop', nav: {}, team, list: [], got, pat: Math.max(6, ((n.mood ?? 5) / 7) * max), max, t: 0, rack: -1, stand: 0, look: 0, ask: 0, seen: [], laugh: 0, laughs: 0, hop: 1 };
  if (n.b.mode === 'shop' && !got.length) n.b.list = n.want ? [n.want - 1] : makeList(S, n.kind, team);
  return n.b;
}

// ------------------------------------------------------------------------------------------------ patience

/** How fast patience runs out here, 0 to 1. Hens are a distraction, Charmers a delight. */
function strain(S, n) {
  let k = 1;
  for (const c of S.clerks) {
    const d = dist(c, n);
    if (c.fx & 1 && d < TUNE.suit.happy) return 0; // FX.HEN
    const mod = APRON[c.apron]?.mod;
    if (mod?.calmR && d < mod.calmR) k = Math.min(k, mod.calm);
  }
  return k;
}
function wait(S, n, dt) {
  n.b.pat -= dt * strain(S, n);
  if (n.b.pat > 0) return false;
  angry(S, n);
  return true;
}
const refill = (b, seconds) => (b.pat = Math.min(b.max, b.pat + seconds));

/** Falling over is customer service. Everybody who sees it gets patience back, and it even ends a tantrum. */
export function laugh(S, x, z, { r = 7, all = false, seconds = 9 } = {}) {
  let n = 0;
  for (const p of shoppers(S)) {
    const b = p.b;
    if (!b || !npcFree(p) || b.mode === 'leave' || b.mode === 'storm' || (!all && (dist(p, { x, z }) > r || !sees(S, p, { x, z })))) continue;
    if (!all && S.t < b.laugh + 2500) continue;
    b.laughs = b.laugh && S.t - b.laugh < 20000 ? b.laughs + 1 : 0; // the fifth time in a row is not as funny
    b.pat = all ? b.max : Math.min(b.max, b.pat + seconds / (1 + b.laughs * 0.7));
    b.laugh = S.t;
    if (b.mode === 'rage') calm(S, p, []);
    n++;
  }
  if (n) fact(S, 'laugh', { x, z, r: all ? 30 : r, n });
  return n;
}

/** Patience is gone: half of them rage first, so that somebody can still say sorry. */
function angry(S, n) {
  const b = n.b;
  leaveQueue(S, n);
  n.ask = false;
  if (n.kind !== NPC.CRITIC && n.kind !== NPC.GOLDEN && !b.raged && isOpen(S) && S.rng.chance(SHIFT.rageShare)) {
    b.back = b.mode === 'wait' || b.mode === 'shop' ? 'shop' : 'till';
    b.raged = true;
    b.sorry = 0;
    b.next = 1.2;
    b.until = S.t + SHIFT.rage * 1000;
    go(b, 'rage');
    fact(S, 'rage', { npc: n.id, x: n.x, z: n.z });
  } else storm(S, n);
}
/** Out, and a slip lands on the spike. */
export function storm(S, n) {
  leaveQueue(S, n);
  go(n.b, 'storm');
  n.want = 0;
  n.ask = false;
  fact(S, 'storm', { npc: n.id, x: n.x, z: n.z });
  complain(S, n.b.team, NPCS[n.kind].slips ?? 1, n.x, n.z);
}
/** A complaint slip. flow.js looks at the number and closes the store when it is full. */
export function complain(S, team, n = 1, x = 0, z = 0) {
  if (!counts(S)) return;
  const L = S.life;
  S.slips[team] = Math.min(15, S.slips[team] + n);
  L.happy[team] = 0;
  L.rating[team] = clamp(L.rating[team] - RIVAL.angry, 0, 5);
  fact(S, 'paper', { team, n: S.slips[team], x, z });
}
function calm(S, n, by) {
  const b = n.b;
  b.pat = Math.max(b.pat, Math.min(b.max, SHIFT.calmed));
  go(b, b.list.length ? 'shop' : (b.back ?? 'till'));
  fact(S, 'calm', { npc: n.id, by, x: n.x, z: n.z });
}

function rage(S, n, dt) {
  const b = n.b;
  n.st = NS.RAGE;
  b.t += dt;
  const helpers = S.clerks.filter((c) => canHelp(S, c) && dist(c, n) < TUNE.sorry.reach);
  if (helpers.length) {
    const fast = Math.min(...helpers.map((c) => modOf(S, c).sorry ?? TUNE.sorry.alone));
    b.sorry += dt / (helpers.length > 1 ? Math.min(fast, TUNE.sorry.two) : fast);
    for (const c of helpers) (c.work = Math.min(1, b.sorry)), (c.act = ACT.SORRY), (c.actT = 0.3);
    n.yaw = look(n, helpers[0]);
    if (b.sorry >= 1) return calm(S, n, helpers.map((c) => c.id));
  } else b.sorry = Math.max(0, b.sorry - dt * 0.5);
  if (S.t >= b.until) return storm(S, n);
  if (helpers.length || (b.next -= dt) > 0) return;
  // Things fly.
  b.next = S.rng.range(2, 3.2);
  if ((b.thrown = (b.thrown ?? 0) + 1) > 5) return;
  const foe = closest(S.clerks, n, 7, (c) => sees(S, n, c)), yaw = foe && S.rng.chance(0.6) ? look(n, foe) : S.rng.range(-3.1, 3.1);
  n.yaw = yaw;
  const t = b.got.length ? b.got[b.got.length - 1] : S.rng.weighted(assortment(S, b.team));
  if (b.got.length) b.list.push(b.got.pop());
  addItem(S, { t, x: n.x + Math.sin(yaw) * 0.6, y: 1.1, z: n.z + Math.cos(yaw) * 0.6, vx: Math.sin(yaw) * 6.5, vy: 3.4, vz: Math.cos(yaw) * 6.5, by: -1 });
  fact(S, 'throw', { by: -1, t, x: n.x, z: n.z, yaw, w: 0.4 });
}

// ------------------------------------------------------------------------------------------------ shopping

const stockIn = (S, rack, t) => (isDown(S, rack) ? 0 : S.racks[rack].slots.reduce((n, s) => n + (s === t + 1 ? 1 : 0), 0));
/** The best shelf for a product: standing, filled, close. */
function chooseRack(S, n, t) {
  let best = -1, low = 1e9;
  for (const r of racksFor(S, t, n.b.team)) {
    const v = travel(S, n, r.stands[0] ?? r) + (isDown(S, r.i) ? 60 : stockIn(S, r.i, t) ? 0 : 30);
    if (v < low) (low = v), (best = r.i);
  }
  return best;
}
/** A free place in front of a shelf. The visible side first, and not where somebody else stands. */
function chooseStand(S, n, rack) {
  const spots = S.layout.racks[rack].stands;
  let best = 0, low = 1e9;
  spots.forEach((s, i) => {
    let v = i * 0.5 + dist(n, s) * 0.25 + (canStand(S, s) ? 0 : 50);
    for (const p of S.npcs) if (p !== n && p.b?.rack === rack && p.b.stand === i && (p.b.mode === 'shop' || p.b.mode === 'wait')) v += 4;
    for (const c of S.clerks) if (dist(c, s) < 0.6) v += 1.5;
    if (v < low) (low = v), (best = i);
  });
  return best;
}
function shop(S, n, dt) {
  const b = n.b;
  n.st = NS.WALK;
  if (!b.list.length) return go(b, 'till');
  const t = b.list[0];
  n.want = t + 1;
  if (b.rack < 0 || S.layout.racks[b.rack]?.good !== t) {
    b.rack = chooseRack(S, n, t);
    if (b.rack < 0) return void b.list.shift();
    b.stand = chooseStand(S, n, b.rack);
    b.look = 0;
    lose(b.nav);
  }
  const spot = S.layout.racks[b.rack].stands[b.stand] ?? S.layout.racks[b.rack], w = steer(S, n, spot, b.nav, { near: 0.3 });
  if (!w.there && b.nav.stuck > 3 && dist(n, S.layout.racks[b.rack]) < 2.6) w.there = true; // close enough, a crowd is in front
  if (!w.there) {
    if (b.look > 0 && dist(n, spot) > 1.2) b.look = 0; // carried away
    return walk(S, n, w, dt);
  }
  walk(S, n, null, dt, look(n, S.layout.racks[b.rack]));
  b.look += dt;
  if (b.look < 0.45 * b.hop) return;
  if (!b.seen.includes(b.rack) && !isDown(S, b.rack) && S.racks[b.rack].slots.some((s) => s && s !== t + 1)) {
    b.seen.push(b.rack); // the wrong goods on this shelf
    b.pat = Math.max(1, b.pat - SHIFT.wrongShelf);
  }
  if (!take(S, n)) go(b, 'wait');
}
function take(S, n) {
  const b = n.b, t = b.list[0];
  if (isDown(S, b.rack) || takeSlot(S, b.rack, t) < 0) return false;
  b.got.push(b.list.shift());
  b.rack = -1;
  b.ask = 0;
  n.ask = false;
  n.want = b.list.length ? b.list[0] + 1 : 0;
  go(b, b.list.length ? 'shop' : 'till');
  b.look = 0;
  return true;
}
/** In front of an empty shelf. After a moment they shout, and somebody may bring it. */
function waitHere(S, n, dt) {
  const b = n.b;
  n.st = NS.WAIT;
  b.t += dt;
  const rack = S.layout.racks[b.rack];
  if (!rack || !b.list.length) return go(b, 'shop');
  walk(S, n, null, dt, look(n, rack));
  if (wait(S, n, dt)) return;
  if (!n.ask && b.t > INCIDENTS.help.after) {
    n.ask = true;
    if (!b.ask++) fact(S, 'excuse', { npc: n.id, t: b.list[0], x: n.x, z: n.z });
  }
  b.next = (b.next ?? 0) - dt;
  if (b.next > 0) return;
  b.next = 0.25;
  if (take(S, n)) return void (n.st = NS.WALK);
  const other = chooseRack(S, n, b.list[0]); // it is on another shelf by now
  if (other !== b.rack && other >= 0 && stockIn(S, other, b.list[0])) (b.rack = -1), (n.ask = false), go(b, 'shop');
}

// ------------------------------------------------------------------------------------------------ the till

function toTill(S, n, dt) {
  const b = n.b;
  n.want = 0;
  n.ask = false;
  n.st = NS.WALK;
  if (!b.got.length) return go(b, 'leave');
  b.t += dt;
  b.next = (b.next ?? 0) - dt;
  if (b.next <= 0) {
    b.next = 0.5;
    const till = joinQueue(S, n, b.team);
    if (till) {
      if (n.kind === NPC.HURRY) pushIn(S, till, n);
      return go(b, 'queue');
    }
  }
  const t = closest(S.layout.tills, n, 99, (k) => k.team === b.team), tail = t?.queue[t.queue.length - 1];
  if (!tail) return go(b, 'leave');
  const w = steer(S, n, tail, b.nav, { near: 1.4 });
  walk(S, n, w.there ? null : w, dt, look(n, t));
  if (w.there) n.st = NS.WAIT, wait(S, n, dt);
}
/** People in a hurry do not queue, they shove. One place, once. */
function pushIn(S, till, n) {
  const k = till.queue.indexOf(n.id), other = k > 1 ? npcOf(S, till.queue[k - 1]) : null;
  if (!other || other.kind === NPC.HURRY || other.b?.mode !== 'queue' || !S.rng.chance(0.7)) return;
  till.queue[k - 1] = n.id;
  till.queue[k] = other.id;
  if (npcFree(other) && dist(other, n) < 3) stumble(S, other, 0.4);
}
function queue(S, n, dt) {
  const b = n.b, spot = queueSpot(S, n), till = S.tills.find((t) => t.queue.includes(n.id));
  if (!spot || !till) return go(b, 'till');
  const first = till.queue[0] === n.id, w = steer(S, n, spot, b.nav, { near: 0.12, others: dist(n, spot) > 1 }), L = S.layout.tills[till.i];
  b.t += dt;
  if (dist(n, spot) > 0.45) {
    n.st = NS.WALK;
    // Somebody blocks the line for good: patience runs even while walking.
    if (b.nav.stuck > 2 && wait(S, n, dt)) return;
    return walk(S, n, w, dt);
  }
  n.st = NS.QUEUE;
  walk(S, n, w.there ? null : w, dt, L.dir > 0 ? -Math.PI / 2 : Math.PI / 2);
  if (first && till.npc < 0) {
    const goods = b.got.slice(), forgot = isOpen(S) && n.kind <= NPC.BIG && S.rng.chance(TUNE.till.forget) && !S.life.noForget ? forgotten(S, b) : -1;
    b.need = forgot;
    startScan(S, till, n, goods, forgot);
    return go(b, 'pay');
  }
  wait(S, n, dt);
}
/** One in five forgets something that is on a shelf right now, so somebody can fetch it. */
function forgotten(S, b) {
  const have = assortment(S, b.team).filter(([t]) => S.layout.racks.some((r) => r.good === t && (r.team === b.team || r.team < 0) && stockIn(S, r.i, t)));
  return have.length ? S.rng.weighted(have) : -1;
}
function pay(S, n, dt) {
  const b = n.b, till = S.tills.find((t) => t.npc === n.id), spot = queueSpot(S, n);
  b.t += dt;
  if (!till || !spot) return go(b, b.got.length ? 'till' : 'leave');
  const w = steer(S, n, spot, b.nav, { near: 0.12, others: false });
  if (dist(n, spot) > 1.6) return leaveQueue(S, n), go(b, 'till'); // carried away: start again
  n.st = NS.PAY;
  n.want = till.need > 0 ? till.need : 0;
  n.ask = till.need > 0;
  walk(S, n, w.there ? null : w, dt, S.layout.tills[till.i].dir > 0 ? -Math.PI / 2 : Math.PI / 2);
  if (till.cashier < 0 || till.jam) wait(S, n, dt);
}

/** core: the last item is scanned. Price x (1 + half of the patience left), and Last Call pays more. */
export function charge(S, till, n, { by = -1, beeps = 0 } = {}) {
  const b = n.b ?? adoptShopper(S, n), L = S.life, spot = S.layout.tills[till.i], team = spot.team, def = NPCS[n.kind];
  const goods = b.got.length ? b.got : [0], base = goods.reduce((sum, t) => sum + (GOODS[t]?.price ?? 10), 0), part = clamp(b.pat / b.max, 0, 1), glad = part >= HAPPY;
  const boost = S.round.last ? SHIFT.lastCallPay : 1, cards = glad && has(S, 'loyalty', team) ? 1.12 : 1;
  const cash = Math.round(base * boost * cards);
  const tip = Math.round(base * SHIFT.sale * part * (glad ? (def.tip ?? 1) : 1) * boost) + (L.beeps?.[till.i] ?? 0) + (beeps >= 5 && !L.beeps ? 5 : 0);
  if (L.beeps) L.beeps[till.i] = 0;
  leaveQueue(S, n);
  go(b, 'leave');
  b.glad = glad;
  b.paid = true;
  n.want = 0;
  n.ask = false;
  if (glad) n.mood = 7;
  if (!L.v) return;
  cashIn(S, team, cash + tip, by, 'sale');
  fact(S, 'sale', { till: till.i, by, npc: n.id, cash, tip, team, x: spot.x, z: spot.z });
  fact(S, 'served', { npc: n.id, by });
  L.rating[team] = clamp(L.rating[team] + (glad ? RIVAL.happy : 0), 0, 5);
  if (!glad) return;
  L.happy[team]++;
  if (L.happy[team] >= SHIFT.happyRow) {
    L.happy[team] = 0;
    fact(S, 'happy', { n: SHIFT.happyRow, team });
    if (S.slips[team] > 0) fact(S, 'torn', { team, n: --S.slips[team] });
  }
}

/** core: somebody hands or throws a product to an npc. */
export function giveShopper(S, n, t, by) {
  const b = n.b ?? adoptShopper(S, n);
  if (!isGood(t) || b.mode === 'leave' || b.mode === 'storm') return false;
  const till = S.tills.find((k) => k.npc === n.id);
  if (till && till.need === t + 1) {
    b.got.push(t);
    b.need = -1;
    Object.assign(till, { need: 0, wants: -1 });
    helped(S, n, t, by);
    return true;
  }
  const k = b.list.indexOf(t);
  if (k < 0 || b.mode === 'pay') return false;
  const asked = b.mode === 'wait' || b.mode === 'rage';
  b.list.splice(k, 1);
  b.got.push(t);
  n.bag = Math.min(7, b.got.length);
  n.ask = false;
  b.rack = -1;
  b.look = 0;
  if (b.mode === 'rage') calm(S, n, [by]);
  else go(b, b.list.length ? 'shop' : 'till');
  if (asked) helped(S, n, t, by);
  return true;
}
function helped(S, n, t, by) {
  n.b.pat = n.b.max;
  n.b.laugh = S.t - 2000;
  if (by >= 0) cashIn(S, n.b.team, INCIDENTS.help.win, by, 'help');
  fact(S, 'helped', { npc: n.id, t, by, x: n.x, z: n.z });
}

// ------------------------------------------------------------------------------------------------ legs

const crowd = [];
/** One step of walking. w: result of steer, or null to stand. face: where to look while standing */
export function walk(S, n, w, dt, face = null, pace = 1) {
  const b = n.b, speed = NPCS[n.kind].speed * (b.hop ?? 1) * pace;
  if (!w) {
    moveNpc(S, n, 0, 0, speed, dt);
    if (face !== null) n.yaw += clamp(((((face - n.yaw) % 6.2832) + 9.4248) % 6.2832) - 3.1416, -10 * dt, 10 * dt);
  } else if (b.nav.stuck > 5 || b.climb > S.t) {
    // Nothing helps: climb over whatever it is. Shoppers always find the exit.
    if (!(b.climb > S.t)) b.climb = S.t + 900;
    const len = Math.hypot((b.nav.wx ?? n.x) - n.x, (b.nav.wz ?? n.z) - n.z) || 1;
    n.x += (((b.nav.wx ?? n.x) - n.x) / len) * 1.6 * dt;
    n.z += (((b.nav.wz ?? n.z) - n.z) / len) * 1.6 * dt;
    n.y = 0.5 * Math.sin((Math.PI * Math.max(0, b.climb - S.t)) / 900);
    if (b.climb - S.t < 40) (n.y = 0), (b.nav.stuck = 0);
    return;
  } else moveNpc(S, n, w.x, w.z, speed, dt);
  n.y = 0;
  if (w && !(n.st === NS.QUEUE)) {
    crowd.length = 0;
    for (const p of S.npcs) if (p !== n && Math.abs(p.x - n.x) < 0.7 && Math.abs(p.z - n.z) < 0.7 && p.st !== NS.CARRIED) crowd.push(p);
    if (crowd.length) pushApart(n, crowd, 0.28, 0.2);
  }
}
/** To the door and out. @returns true when gone */
export function exit(S, n, dt, pace = 1) {
  const b = n.b, door = doorOf(S, b.team ?? 0);
  if (!door) return removeNpc(S, n), true;
  const out = door.out, inside = n.x > 0.4 && n.x < S.layout.w - 0.4 && !(S.layout.street && Math.abs(n.x - out.x) < 1);
  b.t += dt;
  const w = steer(S, n, inside ? { x: door.x, z: door.z } : out, b.nav, { near: inside ? 0.7 : 0.4, others: inside });
  if (dist(n, out) < 0.6 || (dist(n, door) < 0.8 && w.there && !inside) || b.t > 40) return removeNpc(S, n), true;
  if (w.there && inside) return walk(S, n, { x: Math.sign(out.x - n.x), z: clamp(out.z - n.z, -0.3, 0.3) }, dt, null, pace), false;
  walk(S, n, w, dt, null, pace);
  return false;
}

/** One step of one shopper. */
export function stepShopper(S, n, dt) {
  const b = n.b ?? adoptShopper(S, n);
  n.bag = Math.min(7, b.got.length);
  n.mood = b.mode === 'leave' && b.glad ? 7 : Math.round(7 * clamp(b.pat / b.max, 0, 1));
  if (!npcFree(n)) {
    if (n.st === NS.CARRIED && (b.mode === 'queue' || b.mode === 'pay')) leaveQueue(S, n), go(b, 'till');
    b.forced = true;
    return;
  }
  if (b.forced) (b.forced = false), lose(b.nav);
  if (b.laugh && S.t - b.laugh < 1000 && S.t >= b.laugh && b.mode !== 'pay' && b.mode !== 'leave') {
    n.st = NS.LAUGH;
    return walk(S, n, null, dt);
  }
  if (n.kind === NPC.CLUMSY && b.got.length && (b.mode === 'shop' || b.mode === 'till') && isOpen(S) && S.rng.chance(NPCS[n.kind].drops * dt)) fumble(S, n);
  if (b.mode === 'shop') shop(S, n, dt);
  else if (b.mode === 'wait') waitHere(S, n, dt);
  else if (b.mode === 'till') toTill(S, n, dt);
  else if (b.mode === 'queue') queue(S, n, dt);
  else if (b.mode === 'pay') pay(S, n, dt);
  else if (b.mode === 'rage') rage(S, n, dt);
  else {
    n.st = b.mode === 'storm' ? NS.STORM : b.glad && b.t < 1.6 ? NS.HAPPY : NS.WALK;
    n.want = 0;
    n.ask = false;
    exit(S, n, dt, b.mode === 'storm' ? 1.15 : 1);
  }
}
/** Something slips out of their hands. They want another one. */
export function fumble(S, n, breaks = false) {
  const b = n.b, t = b.got.pop();
  if (t === undefined) return -1;
  b.list.push(t);
  if (b.mode === 'till') go(b, 'shop');
  const a = S.rng.range(-3, 3);
  addItem(S, { t, x: n.x + Math.sin(a) * 0.4, y: breaks ? 1.6 : 0.9, z: n.z + Math.cos(a) * 0.4, vx: Math.sin(a), vy: breaks ? 2.5 : 1.5, vz: Math.cos(a), by: -1 });
  fact(S, 'drop', { by: -1, t, x: n.x, z: n.z });
  return t;
}

/** Somebody bumped into, slipped or was thrown. Called with the facts of the step. */
export function hurt(S, n, hard) {
  if (!n.b) return;
  if (n.b.mode === 'leave' || n.b.mode === 'storm') return;
  n.b.pat = Math.max(0.5, n.b.pat - (hard ? 6 : 1.5));
  if (hard && n.b.got.length && isOpen(S)) fumble(S, n);
}
/** The doors close: whoever is not in a line goes home without a word. */
export function sendHome(S, all = false) {
  for (const n of shoppers(S)) {
    const b = n.b;
    if (!b || (!all && (b.mode === 'queue' || b.mode === 'pay'))) continue;
    if (b.mode === 'storm' || b.mode === 'leave') continue;
    leaveQueue(S, n);
    go(b, 'leave');
  }
}
/** Shoppers who want something from the crew right now. */
export const waiting = (S, team = 0) => shoppers(S).filter((n) => n.b?.team === team && (n.b.mode === 'wait' || n.b.mode === 'queue' || (n.b.mode === 'pay' && S.tills.some((t) => t.npc === n.id && t.cashier < 0))));
export const inside = (S, team = 0) => shoppers(S).filter((n) => n.b?.team === team && n.b.mode !== 'leave' && n.b.mode !== 'storm').length;
export const room = (S) => CREW.inStore[S.round.crew] ?? 12;
void aisleAt, clerkOf, PHASE;
