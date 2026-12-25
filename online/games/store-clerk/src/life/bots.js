// Helpers with the brain of a colleague: they see the same job list as the players, walk, press the same buttons, and make readable little mistakes.
// think() returns the same input a person sends. Memory: S.life.bots[clerk id] (plain data).
import { ACT, BTN, CS, FX, HOLD, NS, PHASE, TARGET, isFree } from '../protocol.js';
import { BIGS, GOODS, THING, WET, isGood } from '../data/goods.js';
import { APRON, CALLS, NPC, isAnimal, isBoss } from '../data/people.js';
import { BOTS } from '../data/shift.js';
import { TUNE } from '../data/tune.js';
import { isDown } from '../sim/api.js';
import { fact } from '../sim/emit.js';
import { inBox, rackSolid } from '../sim/layout.js';
import { clerkOf, dist, modOf, npcOf } from '../sim/state.js';
import { press } from '../sim/world.js';
import { aisleAt, clamp, closest, counts, doorOf, inCone, left, look, shoppers, teamAt } from './kit.js';
import { openJobs } from './jobs.js';
import { canStand, lose, sees, steer, travel } from './nav.js';
import { bossNpc } from './boss.js';
import { fuseSpot, vanSpot, wideWay } from './trouble.js';

const skillOf = (S) => BOTS[S.lobby?.opts?.skill] ?? BOTS.regular;
const fresh = () => ({ nav: {}, job: '', at: 0, since: 0, pause: 0, fail: {}, fling: null, wind: 0, call: null, trip: 0, next: 0, dare: 0, flee: 0, roam: null });
/** How many can sensibly work on one thing */
const ROOM = { till: 1, restock: 1, wrong: 1, spill: 1, help: 1, shelf: 2, thief: 2, rage: 2, fight: 2, animal: 2, truck: 3, big: 2, cake: 2, van: 3, leak: 2, fuse: 1 };

// The open jobs are the same for every bot, and ten times a second is often enough.
const board = new WeakMap();
function jobsNow(S) {
  let B = board.get(S);
  if (!B || S.t - B.t > 90 || S.t < B.t) board.set(S, (B = { t: S.t, list: openJobs(S), more: {} }));
  return B.list;
}
/** The same for the extra jobs of a team. */
const moreNow = (S, c) => (jobsNow(S), (board.get(S).more[c.team] ??= moreJobs(S, c)));

/** Input of a bot for this step, and its button presses. @returns {import('../protocol.js').Input} */
export function think(S, c, dt, ctx) {
  const m = (S.life.bots[c.id] ??= fresh()), out = { m: [0, 0], y: c.yaw, b: 0 }, A = { S, c, m, dt, ctx, out, K: skillOf(S), tell: (name, ...args) => press(S, c, name, [c.x, c.z, out.y, ...args], ctx) };
  if (S.round.phase === PHASE.CARD) return out;
  if (c.st === CS.BIG) return carryBig(A), out;
  if (c.st === CS.RIDE) return out;
  if (!isFree(c.st)) {
    if (!m.lost) (m.lost = true), lose(m.nav);
    m.wind = 0;
    m.pause = S.t + 250; // a moment to find out where up is
    return out;
  }
  m.lost = false;
  answer(A);
  if (!counts(S)) relax(A);
  else work(A);
  avoidPuddles(A);
  return out;
}

// ------------------------------------------------------------------------------------------------ legs and hands

/** Walk to a spot. @returns true when there */
function walkTo(A, spot, near = 0.3, pace = 1) {
  const { S, c, m, out } = A;
  const w = steer(S, c, spot, m.nav, { near });
  if (w.there) return true;
  out.m = [w.x * pace, w.z * pace];
  if (w.x || w.z) out.y = Math.atan2(w.x, w.z);
  return false;
}
const face = (A, spot) => (A.out.y = look(A.c, spot));
/** The job does not work out right now: try something else for a while. */
function giveUp(A, seconds = 7) {
  const { S, m } = A;
  if (m.job) m.fail[m.job] = S.t + seconds * 1000;
  m.job = '';
  m.at = 0;
  lose(m.nav);
}
function avoidPuddles(A) {
  const { S, c, out, K } = A;
  if (Math.hypot(...out.m) < 0.6 || c.hold?.k === THING.MOP || modOf(S, c).noSlip || c.fx & FX.HEN) return;
  for (const s of S.spills) {
    const dx = s.x - c.x, dz = s.z - c.z, d = Math.hypot(dx, dz);
    if (d > s.r + 1 || dx * out.m[0] + dz * out.m[1] < 0) continue;
    // Most of them see it in time. Some do not, and that is why people like them.
    if (((s.id * 13 + c.id * 7) % 10) / 10 < K.bungle * 4) continue;
    out.m = out.m.map((v) => v * 0.52);
    return;
  }
}
/** Throw what is in the hands at a spot, winding up like a person. @returns true once it flies */
function fling(A, spot, spread = 1) {
  const { S, c, m, K, out } = A;
  if (!m.wind) {
    const e = K.error * spread, mod = modOf(S, c), box = c.hold.k === THING.BOX, [a, b] = box ? TUNE.throw.box : TUNE.throw.goods, far = a + (b * (mod.range ?? 1) - a), d = dist(c, spot);
    m.aim = { x: spot.x + S.rng.gauss() * e * 0.45, z: spot.z + S.rng.gauss() * e * 0.45 };
    m.power = clamp((d - a) / (far - a), 0, 1);
    m.wind = S.t + 220 + m.power * 620;
  }
  face(A, m.aim);
  out.b |= BTN.WIND;
  if (S.t < m.wind) return false;
  m.wind = 0;
  A.tell('throw', m.power);
  return true;
}
const throwMax = (S, c) => (c.hold?.k === THING.BOX ? TUNE.throw.box[1] : TUNE.throw.goods[1] * (GOODS[c.hold?.k]?.mass >= 1.15 ? 0.75 : 1)) * (modOf(S, c).range ?? 1);
const boxOf = (h) => (h?.k === THING.BOX ? h.a & 31 : -1);

// ------------------------------------------------------------------------------------------------ choosing

const roomIn = (S, i) => (isDown(S, i) ? 0 : S.racks[i].slots.reduce((n, s) => n + (s ? 0 : 1), 0));
const ours = (S, c, spot) => S.layout.teams === 1 || spot.team === c.team || spot.team < 0;
/** Where could a box of this product come from? { kind, i, x, z } */
function boxSource(S, c, good, m) {
  let best = null, low = 99;
  const offer = (v, row) => { if (v < low && !(m.fail[row.kind + row.i] > S.t)) (low = v), (best = row); };
  for (const i of S.items) if (i.t === THING.BOX && i.a === good && !i.fly && teamOk(S, c, i)) offer(travel(S, c, i), { kind: 'item', i: i.id, x: i.x, z: i.z });
  for (const p of S.pallets) {
    const spot = S.layout.pallets[p.i];
    if (!ours(S, c, spot) || !p.stack.includes(good)) continue;
    const depth = p.stack.length - 1 - p.stack.lastIndexOf(good); // buried: whatever is on top has to go first
    offer(travel(S, c, spot) + 0.5 + depth * 5, { kind: 'pallet', i: p.i, x: spot.x, z: spot.z });
  }
  return best;
}
const teamOk = (S, c, spot) => S.layout.teams === 1 || teamAt(S, spot.x) === c.team;
/** Where to get a single unit */
function unitSource(S, c, good, m) {
  let best = null, low = 99;
  const offer = (v, row) => { if (v < low && !(m.fail[row.kind + row.i] > S.t)) (low = v), (best = row); };
  for (const i of S.items) if (i.t === good && !i.fly && teamOk(S, c, i)) offer(travel(S, c, i), { kind: 'item', i: i.id, x: i.x, z: i.z });
  for (const spot of S.layout.racks) {
    if (!ours(S, c, spot) || isDown(S, spot.i) || !S.racks[spot.i].slots.includes(good + 1)) continue;
    const at = spot.stands.filter((s) => canStand(S, s)).sort((a, b) => dist(a, c) - dist(b, c))[0];
    if (at) offer(travel(S, c, at) + 0.4, { kind: 'rack', i: spot.i, x: at.x, z: at.z });
  }
  return best;
}
/** What the bots see besides the public list: shelves that are getting thin, loose goods, the till that will be needed in a moment. */
function moreJobs(S, c) {
  const out = [], day = S.layout, team = c.team;
  for (const r of S.racks) {
    const spot = day.racks[r.i];
    if (!ours(S, c, spot) || isDown(S, r.i)) continue;
    const free = roomIn(S, r.i);
    if (free >= 4 && free < 7) out.push({ key: 'restock' + r.i, k: 'restock', ref: r.i, pri: 10 + free * 3, x: spot.x, z: spot.z, p: spot.good, team, on: () => false });
  }
  const loose = S.items.filter((i) => !i.fly && (isGood(i.t) || i.t === THING.BOX) && teamOk(S, c, i));
  for (const i of loose) out.push({ key: 'tidy' + i.id, k: 'tidy', ref: i.id, pri: (i.t === THING.BOX ? 40 : 24) + (S.life.boss ? 24 : 0) + (loose.length > 12 ? 12 : 0), x: i.x, z: i.z, p: -1, team, on: () => false });
  // The till: its row disappears from the public list as soon as somebody stands there. For whoever does, it is still their job.
  const buyers = shoppers(S).filter((n) => n.b?.team === team && (n.b.mode === 'till' || (n.b.got?.length && n.b.mode !== 'leave' && n.b.mode !== 'storm'))).length;
  for (const t of S.tills) {
    const spot = day.tills[t.i], line = t.queue.length;
    if (spot.team !== team || (!line && !buyers) || (t.cashier < 0 && line)) continue;
    out.push({ key: 'till' + t.i, k: 'till', ref: t.i, pri: line ? 58 + line * 6 : (t.i ? 14 : 24) + 5 * Math.min(4, buyers), x: spot.clerk.x, z: spot.clerk.z, p: -1, team, on: (o) => t.cashier === o.id });
  }
  // Rival Stores: a shopper in the street is worth a walk.
  if (day.street) for (const n of shoppers(S)) if (n.b?.role === 'street' && n.y < 0.5 && n.b.think > 0.6) out.push({ key: 'pull' + n.id, k: 'pull', ref: n.id, pri: 40, x: n.x, z: n.z, p: -1, team, on: () => false });
  return out;
}
const mopFor = (S, c) => closest(S.items, c, 60, (i) => i.t === THING.MOP && !i.fly && teamOk(S, c, i));

function choose(A) {
  const { S, c, m, K } = A, h = c.hold;
  let best = null, top = 6;
  const at = S.tills.find((t) => t.cashier === c.id), calls = m.call && S.t < m.call.until ? m.call : null;
  const seen = new Set();
  for (const j of moreNow(S, c).concat(jobsNow(S))) {
    if (seen.has(j.key) || (j.team !== c.team && S.layout.teams === 2)) continue;
    seen.add(j.key);
    if (m.fail[j.key] > S.t) continue;
    let way = travel(S, c, j), v = j.pri;
    if (j.k === 'spill') {
      if (h?.k !== THING.MOP) {
        const mop = mopFor(S, c);
        if (!mop) continue;
        way = travel(S, c, mop) + travel(S, mop, j);
      }
      if (APRON[c.apron]?.mod.mop > 1) v += 22;
    } else if (j.k === 'restock' || (j.k === 'help' && !String(j.key).startsWith('helpt'))) {
      if (!isGood(j.p)) continue;
      const src = boxSource(S, c, j.p, m);
      if (!src) continue;
      way = travel(S, c, src) + travel(S, src, j) * 0.6;
      if (c.apron === 'stocker') v += 6;
    } else if (j.k === 'help') {
      const src = unitSource(S, c, j.p, m);
      if (!src) continue;
      way = travel(S, c, src) + travel(S, src, j) * 0.7;
    } else if (j.k === 'till') {
      if (c.apron === 'cashier') v += 16;
      if (at && at.i === j.ref) v += at.npc >= 0 ? 34 : 12; // nobody leaves in the middle of the milk
      if (left(S) < 0 && S.tills[j.ref].queue.length) v += 60;
    } else if (j.k === 'van') {
      if (!vanHelp(A, j)) continue;
      way *= 1.4;
    } else if (j.k === 'truck') {
      const box = closest(S.items, j, 6, (i) => i.t === THING.BOX && !i.fly);
      if (!box) continue;
    } else if (j.k === 'big' || j.k === 'cake') {
      const b = S.bigs.find((o) => o.id === j.ref);
      if (!b || c.fx & FX.HEN) continue;
      way = travel(S, c, b);
      if ((b.a >= 0) !== (b.b >= 0)) v += 45; // somebody is pulling at it alone
    } else if (j.k === 'thief') way *= 0.6;
    else if (j.k === 'leak' && at) continue;
    if (way >= 60) continue;
    const others = S.clerks.filter((o) => o !== c && o.team === c.team && o.st !== CS.AWAY && o.st !== CS.NAP && (S.life.bots[o.id]?.job === j.key || (!S.life.bots[o.id] && (j.on(o) || S.life.jobs.claims[o.id]?.[0] === S.life.jobs.ids[j.key])))).length;
    if (others >= (ROOM[j.k] ?? 1)) v *= j.k === 'till' ? 0.05 : 0.3;
    if (calls && wants(S, calls, j)) v = v * 1.8 + 30;
    if (at?.npc >= 0 && j.key !== 'till' + at.i && S.t - m.since > 3000) v -= 12;
    const score = v - way * 2.1 + (m.job === j.key ? 14 : 0) + ((c.id * 31 + S.life.dir?.i * 7) % 5);
    if (score > top) (top = score), (best = j);
  }
  void K;
  return best;
}
/** Does this job answer the call? */
function wants(S, call, j) {
  const k = CALLS[call.k]?.id;
  if (k === 'till') return j.k === 'till' && (call.n <= 0 || j.ref === call.n - 1);
  if (k === 'mop') return j.k === 'spill';
  if (k === 'thief') return j.k === 'thief' || j.k === 'animal' || j.k === 'fight';
  if (k === 'stock') return (j.k === 'restock' || j.k === 'help' || j.k === 'truck') && (!isGood(call.t) || j.p === call.t);
  if (k === 'smart') return isGood(call.t) ? j.p === call.t : dist(j, call) < 3.5;
  return false;
}

/** 'ONIT!' The free helper who is closest answers, a moment later, like a person. */
export function botFact(S, name, d) {
  if (name !== 'call' || !(d.by >= 0)) return;
  const who = clerkOf(S, d.by), id = CALLS[d.k]?.id;
  if (!who || who.bot) return;
  const list = S.clerks.filter((c) => c.bot && c.team === who.team && isFree(c.st)).sort((a, b) => busy(S, a) - busy(S, b) || dist(a, who) - dist(b, who));
  const n = id === 'five' ? 1 : id === 'dance' ? list.length : 1;
  for (const c of list.slice(0, n)) {
    const m = (S.life.bots[c.id] ??= fresh());
    m.call = { k: d.k, t: d.t ?? -1, n: d.n ?? 0, by: d.by, x: d.x, z: d.z, until: S.t + (id === 'dance' || id === 'five' ? 6000 : 12000), at: S.t + S.rng.int(300, 600), said: false };
    m.at = 0;
  }
}
const busy = (S, c) => (S.tills.some((t) => t.cashier === c.id && t.npc >= 0) ? 3 : 0) + (c.hold ? 1 : 0) + (S.life.bots[c.id]?.call ? 1 : 0);
function answer(A) {
  const { S, c, m } = A, call = m.call;
  if (!call || S.t < call.at) return;
  if (!call.said) (call.said = true), fact(S, 'bot', { by: c.id, w: 'onit' });
  if (S.t > call.until) m.call = null;
}

// ------------------------------------------------------------------------------------------------ working

function work(A) {
  const { S, c, m, K, out } = A, h = c.hold;
  if (blameLine(A)) return;
  const call = m.call && S.t > m.call.at ? CALLS[m.call.k]?.id : '';
  if (call === 'five' && highFive(A)) return;
  if (call === 'dance' && !h && S.t < m.call.at + 3500 && !S.life.boss) return void dance(A);
  if (S.t < m.pause) return idle(A);

  // Hands first: whatever is in them has to go somewhere.
  if (h?.k === HOLD.NPC) return haul(A);
  if (h?.k === HOLD.CLERK || h?.k === HOLD.CART) return void A.tell('drop');
  if (S.t >= m.at) {
    m.at = S.t + BOTS.think * 1000 + ((c.id * 37) % 120);
    const old = m.job, held = S.t - m.since < BOTS.stick * 1000 || !!m.src, j = choose(A), full = h && h.k !== THING.MOP, still = old && jobOf(A, old);
    // With full hands only an emergency counts, and only what is in the hands of somebody changes it.
    if (!full && j && j.key !== old && !(held && still && still.pri > j.pri - 25)) start(A, j);
    else if (!full && !j) m.job = '';
    if (full && j && (j.k === 'thief' || j.k === 'rage') && j.key !== old && dist(c, j) < 7) start(A, j);
  }
  const j = m.job ? jobOf(A, m.job) : null;
  if (m.nav.stuck > 6) {
    // Never stuck for long: put it down, go somewhere else.
    if (h && S.rng.chance(0.4)) A.tell('drop');
    return giveUp(A, 9);
  }
  if (h?.k === THING.MOP) return j?.k === 'spill' ? mop(A, j) : void (A.tell('drop'), (m.at = 0));
  if (h && j?.k !== 'thief') return deliver(A, j);
  if (!j) {
    if (m.job) (m.job = ''), (m.at = Math.min(m.at, S.t + K.pause * 250));
    return idle(A);
  }
  DO[j.k]?.(A, j);
  void out;
}
const jobOf = (A, key) => jobsNow(A.S).find((o) => o.key === key) ?? moreNow(A.S, A.c).find((o) => o.key === key);
function start(A, j) {
  const { S, m, K } = A;
  // A person needs a moment between two things.
  if (m.job || S.rng.chance(0.3)) m.pause = Math.max(m.pause, S.t + (j.pri > 80 ? K.react * 500 : K.pause * 1000 * S.rng.range(0.3, 0.8)));
  Object.assign(m, { job: j.key, since: S.t, fling: null, wind: 0, src: null, silly: null });
  lose(m.nav);
}

/** Get a thing into the empty hands. */
function fetch(A, src) {
  const { S, c, m } = A;
  if (!src) return giveUp(A, 4);
  const R = TUNE.grab.reach;
  // Cannot get there after all: another one will do.
  if (m.nav.stuck >= 3) return (m.fail[src.kind + src.i] = S.t + 8000), (m.src = null), lose(m.nav);
  if (src.kind === 'item') {
    const i = S.items.find((o) => o.id === src.i);
    if (!i || i.fly) return void (m.src = null);
    if (!walkTo(A, i, R * 0.7) && dist(c, i) > R * 0.85) return;
    face(A, i);
    if (!A.tell('grab', TARGET.ITEM, i.id)) m.fail['item' + src.i] = S.t + 6000, (m.src = null);
  } else if (src.kind === 'pallet') {
    const s = S.layout.pallets[src.i], d = gapTo(s, c);
    if (d > 0.62 && !walkTo(A, s, 0.5)) return;
    face(A, s);
    if (d > R || !A.tell('grab', TARGET.PALLET, src.i)) (m.fail['pallet' + src.i] = S.t + 9000), (m.src = null);
  } else {
    const s = S.layout.racks[src.i];
    if (!walkTo(A, src, 0.3) && gapTo(s, c) > 0.6) return;
    face(A, s);
    if (!A.tell('grab', TARGET.SLOT, src.i)) (m.fail['rack' + src.i] = S.t + 5000), (m.src = null);
  }
}
const gapTo = (b, p) => Math.hypot(Math.max(0, Math.abs(p.x - b.x) - (b.w ?? 1) / 2), Math.max(0, Math.abs(p.z - b.z) - (b.d ?? 1) / 2));

/** Where should the thing in my hands go? { k: TARGET, i, x, z, at (where to stand), v } */
function placeFor(A) {
  const { S, c } = A, h = c.hold, box = h.k === THING.BOX, good = box ? boxOf(h) : h.k;
  let best = null, top = -99;
  const offer = (v, row) => { const s = v - travel(S, c, row.at) * 2; if (s > top) (top = s), (best = row); };
  if (!isGood(good)) return null;
  if (!box) {
    for (const t of S.tills) if (t.need === good + 1 && ours(S, c, S.layout.tills[t.i])) offer(95, { k: TARGET.BELT, i: t.i, x: S.layout.tills[t.i].x, z: S.layout.tills[t.i].z, at: S.layout.tills[t.i].clerk });
    for (const n of S.npcs) if (n.ask && n.want === good + 1 && n.b?.team === c.team) offer(85, { k: TARGET.NPC, i: n.id, x: n.x, z: n.z, at: n });
  }
  for (const v of S.life.vans) if (v.team === c.team && v.want.includes(good)) offer(box ? 50 + 12 * v.want.filter((t) => t === good).length : 62, { k: TARGET.VAN, i: S.life.jobs.ids['van' + v.id] ?? 0, ...vanSpot(S, v.team), at: S.layout.doors.find((d) => d.team === v.team) ?? vanSpot(S, v.team) });
  for (const spot of S.layout.racks) {
    if (spot.good !== good || !ours(S, c, spot)) continue;
    const free = roomIn(S, spot.i);
    if (!free || S.racks[spot.i].fall) continue;
    const at = spot.stands.filter((s) => canStand(S, s)).sort((a, b) => dist(a, c) - dist(b, c))[0];
    const asking = S.npcs.some((n) => n.b?.rack === spot.i && n.b.mode === 'wait');
    if (at) offer(box ? 18 + 4 * Math.min(free, h.n || 5) + (asking ? 25 : 0) : 40, { k: TARGET.SLOT, i: spot.i, x: spot.x, z: spot.z, at });
  }
  if (box) for (const p of S.pallets) {
    const spot = S.layout.pallets[p.i];
    if (ours(S, c, spot) && p.stack.length < 3) offer(8, { k: TARGET.PALLET, i: p.i, x: spot.x, z: spot.z, at: spot });
  }
  return best;
}
/** Bring what is in the hands to where it belongs, on foot or through the air. */
function deliver(A) {
  const { S, c, m, K, out } = A, h = c.hold;
  if (!m.to || S.t > (m.toT ?? 0)) (m.to = placeFor(A)), (m.toT = S.t + 700);
  const to = m.to, box = h.k === THING.BOX;
  if (!to) {
    // Nobody wants it. Out of the way with it, but not in front of a till.
    if (S.t - (m.since || 0) > 1500 || !m.job) A.tell('drop');
    m.fail['item'] = 0;
    m.since ||= S.t;
    const spot = S.items.at(-1);
    if (spot && !c.hold) m.fail['tidy' + spot.id] = S.t + 25000;
    return;
  }
  // Oops. One in twelve trips has a story.
  if (m.trip !== h.k * 100 + h.a + S.round.n * 1e4) {
    m.trip = h.k * 100 + h.a + S.round.n * 1e4;
    m.fling = null;
    m.silly = S.rng.chance(K.bungle) ? S.rng.pick(box ? ['sneeze', 'lost'] : ['lost', 'lost', 'wrong']) : null;
    m.sillyAt = S.t + S.rng.int(700, 1800);
  }
  if (m.silly && S.t > m.sillyAt && bungle(A, m)) return;
  const d = Math.hypot(to.x - c.x, to.z - c.z), near = to.k === TARGET.VAN ? 1.3 : to.k === TARGET.NPC ? 1.2 : 0.3;
  // Near enough for a throw, and somebody feels lucky?
  if (to.k !== TARGET.PALLET && d > 2.9 && d < throwMax(S, c) * 0.96 && sees(S, c, to.at)) {
    m.fling ??= S.rng.chance(K.throws * (GOODS[box ? boxOf(h) : h.k]?.breaks && box ? 0.5 : 1)) && laneFree(S, c, to);
    if (m.fling || m.wind) return void (fling(A, to, box ? 0.7 : 1) && (m.to = null));
  } else if (m.wind) m.wind = 0;
  const there = walkTo(A, to.at, near);
  const gap = to.k === TARGET.SLOT ? gapTo(S.layout.racks[to.i], c) : to.k === TARGET.BELT ? gapTo(S.layout.tills[to.i], c) : to.k === TARGET.PALLET ? gapTo(S.layout.pallets[to.i], c) : d;
  if (!there && gap > (to.k === TARGET.VAN ? 1.5 : to.k === TARGET.NPC ? 1.4 : 0.55)) return;
  face(A, to);
  A.tell('place', to.k, to.i);
  m.to = null;
  m.at = Math.min(m.at, S.t + 150);
  if (c.hold === h) (m.stubborn = (m.stubborn ?? 0) + 1) > 4 && (A.tell('drop'), (m.stubborn = 0));
  else (m.stubborn = 0), (m.job = ''), (m.since = 0);
  void out;
}
/** Nobody in the way of a flying box who did not ask for it. */
function laneFree(S, c, to) {
  const dx = to.x - c.x, dz = to.z - c.z, len = Math.hypot(dx, dz);
  return ![...S.clerks, ...S.npcs].some((p) => {
    if (p === c || (to.k === TARGET.NPC && p.id === to.i)) return false;
    const k = ((p.x - c.x) * dx + (p.z - c.z) * dz) / len;
    return k > 0.3 && k < len - 0.4 && Math.abs((p.x - c.x) * dz - (p.z - c.z) * dx) / len < 0.55;
  });
}
/** Small mistakes that one can see coming. @returns true while it takes the whole bot */
function bungle(A, m) {
  const { S, c } = A, act = (what, seconds) => ((c.act = what), (c.actT = seconds));
  if (m.silly === 'sneeze') {
    if (!m.sneeze) (m.sneeze = S.t + 650), act(ACT.SNEEZE, 0.8);
    if (S.t < m.sneeze) return true;
    m.sneeze = 0;
    m.silly = null;
    A.tell('drop');
    m.pause = S.t + 500;
    return true;
  }
  // The wrong shelf. A long look at it, a scratch on the head.
  const h = c.hold, own = boxOf(h) >= 0 ? boxOf(h) : h.k;
  if (!m.odd) {
    const list = S.layout.racks.filter((r) => ours(S, c, r) && r.good !== own && !isDown(S, r.i) && roomIn(S, r.i) && dist(r, c) < 9), r = list.length ? S.rng.pick(list) : null;
    if (!r) return (m.silly = null), false;
    m.odd = { i: r.i, at: r.stands[0], t: 0 };
    lose(m.nav);
  }
  if (!walkTo(A, m.odd.at, 0.35) && !(m.nav.stuck > 2)) return true;
  face(A, S.layout.racks[m.odd.i]);
  if (!m.odd.t) (m.odd.t = S.t + 1100), act(ACT.SCRATCH, 1);
  if (S.t < m.odd.t) return true;
  if (m.silly === 'wrong') A.tell('place', TARGET.SLOT, m.odd.i);
  m.odd = null;
  m.silly = null;
  lose(m.nav);
  return true;
}

/** Can I bring something to the van? */
function vanHelp(A, j) {
  const { S, c, m } = A, v = S.life.vans.find((o) => o.id === j.ref);
  if (!v) return null;
  let best = null, low = 99;
  for (const good of new Set(v.want)) {
    const n = v.want.filter((t) => t === good).length, box = boxSource(S, c, good, m), unit = unitSource(S, c, good, m);
    if (box) { const w = travel(S, c, box) - n * 4; if (w < low) (low = w), (best = box); }
    // The last two of a kind stay on the shelf for the customers.
    if (unit && (unit.kind === 'item' || S.racks[unit.i].slots.filter((s) => s === good + 1).length > 2)) { const w = travel(S, c, unit); if (w < low) (low = w), (best = unit); }
  }
  return best;
}

const DO = {
  till(A, j) {
    const { S, c, m, K } = A, t = S.tills[j.ref], spot = S.layout.tills[j.ref];
    if (t.cashier >= 0 && t.cashier !== c.id && dist(c, spot.clerk) < 1.6) return giveUp(A, 3);
    if (!walkTo(A, spot.clerk, 0.22)) return;
    face(A, { x: spot.x, z: spot.z });
    if (t.cashier !== c.id || t.npc < 0 || t.need || !t.left) return void (m.beep = 0);
    if (m.beep !== t.n + 1) (m.beep = t.n + 1), (m.beepAt = S.t);
    const time = modOf(S, c).scan ?? TUNE.till.item, line = (TUNE.till.line / TUNE.till.item) * time;
    if (S.t - m.beepAt < K.scan * (time / TUNE.till.item) * 1000 || t.p * time < line) return;
    // The rhythm of its skill: a veteran hits the line now and then.
    if (A.tell('scan', t.i, t.n, S.rng.chance(K.scan < 1 ? 0.45 : K.scan < 1.3 ? 0.2 : 0.05) ? 2 : 1)) m.beep = 0;
    else m.beepAt = S.t - 1000 * K.scan + 150;
  },
  help(A, j) {
    const { S, c, m } = A;
    if (String(j.key).startsWith('helpt')) return fetch(A, (m.src ??= unitSource(S, c, j.p, m)));
    fetch(A, (m.src ??= boxSource(S, c, j.p, m)));
  },
  restock(A, j) {
    fetch(A, (A.m.src ??= boxSource(A.S, A.c, j.p, A.m)));
  },
  tidy(A, j) {
    fetch(A, { kind: 'item', i: j.ref });
    if (A.m.src === null && !A.c.hold) giveUp(A, 6);
  },
  truck(A, j) {
    const box = closest(A.S.items, j, 6, (i) => i.t === THING.BOX && !i.fly);
    if (box) fetch(A, { kind: 'item', i: box.id });
    else walkTo(A, { x: j.x + 0.9, z: j.z + 0.9 }, 0.6);
  },
  van(A, j) {
    fetch(A, (A.m.src ??= vanHelp(A, j)));
  },
  wrong(A, j) {
    const { S, m } = A, spot = S.layout.racks[j.ref], at = closest(spot.stands, A.c, 99, (s) => canStand(S, s)) ?? spot;
    fetch(A, { kind: 'rack', i: j.ref, x: at.x, z: at.z });
    if (A.c.hold) m.job = '';
  },
  spill(A) {
    const { S, c, m } = A, mop = mopFor(S, c);
    if (!mop) return giveUp(A, 5);
    if (!walkTo(A, mop, 0.7) && dist(c, mop) > 0.95) return;
    face(A, mop);
    if (!A.tell('grab', TARGET.ITEM, mop.id)) giveUp(A, 5);
    void m;
  },
  shelf(A, j) {
    const { S, c, out } = A, r = S.racks[j.ref], spot = S.layout.racks[j.ref];
    if (Math.abs(r.tilt) <= 45) return giveUp(A, 1);
    const lying = rackSolid(spot, r.tilt);
    if (inBox(lying, c.x, c.z, TUNE.heave.reach - 0.25)) return face(A, { x: (lying.x0 + lying.x1) / 2, z: (lying.z0 + lying.z1) / 2 }), void (out.b |= BTN.GRAB);
    walkTo(A, { x: clamp(c.x, lying.x0, lying.x1), z: clamp(c.z, lying.z0, lying.z1) }, 0.5);
  },
  thief(A, j) {
    const { S, c, m, K } = A, n = npcOf(S, j.ref);
    if (!n || n.b?.done) return giveUp(A, 1);
    const run = n.b.mode === 'run', d = dist(c, n), door = doorOf(S, n.b.team);
    // Cut off the way to the door instead of running after.
    const lead = run ? clamp(d / 6, 0.1, 1.2) : 0, to = { x: n.x + n.vx * lead, z: n.z + n.vz * lead };
    if (c.hold && d > 1.8 && d < throwMax(S, c) * 0.9 && sees(S, c, n) && c.hold.k !== THING.MOP) return void fling(A, { x: n.x + n.vx * 0.55, z: n.z + n.vz * 0.55 }, 0.9);
    m.wind = 0;
    if (c.hold && d < 2) return void A.tell('drop');
    if (d < 1.45 && S.t > (m.dare ?? 0) && sees(S, c, n)) {
      face(A, { x: n.x + n.vx * 0.1, z: n.z + n.vz * 0.1 });
      m.dare = S.t + 750 + K.react * 400;
      return void A.tell('shove');
    }
    const goal = run && dist(n, door) > 3 && dist(c, door) < dist(n, door) + 2 ? { x: (to.x + door.x) / 2, z: (to.z + door.z) / 2 } : to;
    walkTo(A, dist(c, goal) < 0.6 ? n : goal, 0.3);
  },
  rage(A, j) {
    const { S, c, out } = A, n = npcOf(S, j.ref);
    if (!n) return giveUp(A, 1);
    if (!walkTo(A, n, 1.25) && dist(c, n) > TUNE.sorry.reach - 0.2) return;
    out.m = [0, 0];
    face(A, n);
    out.b |= BTN.GRAB;
  },
  fight(A, j) {
    const { S, c, m, K } = A, f = S.life.fights.find((o) => o.a === j.ref), n = f && [f.a, f.b].map((id) => npcOf(S, id)).filter((o) => o && o.st !== NS.CARRIED && o.b?.role === 'fighter').sort((a, b) => dist(a, c) - dist(b, c))[0];
    if (!n) return giveUp(A, 2);
    grabHim(A, n, m, K);
  },
  animal(A, j) {
    const { S, c, m, K } = A, n = npcOf(S, j.ref);
    if (!n || n.st === NS.CARRIED) return giveUp(A, 2);
    // Never in front of a goat.
    const front = n.kind === NPC.GOAT && inCone(n, c, 110, 2.4);
    if (front && dist(c, n) < 2.4) {
      const a = n.yaw + Math.PI + (((c.x - n.x) * Math.cos(n.yaw) - (c.z - n.z) * Math.sin(n.yaw)) > 0 ? -0.9 : 0.9);
      return void walkTo(A, { x: n.x + Math.sin(a) * 1.7, z: n.z + Math.cos(a) * 1.7 }, 0.3);
    }
    grabHim(A, n, m, K);
  },
  big(A, j) {
    const { S, c, m } = A, b = S.bigs.find((o) => o.id === j.ref);
    if (!b) return giveUp(A, 1);
    const out = BIGS[b.k].size[0] / 2 + 0.42, ends = [[-1, b.a], [1, b.b]].filter(([, id]) => id < 0).map(([s]) => ({ x: b.x + Math.cos(b.yaw) * out * s, z: b.z - Math.sin(b.yaw) * out * s }));
    if (!ends.length) return giveUp(A, 4);
    const at = closest(ends, c);
    if (!walkTo(A, at, 0.35) && dist(c, at) > 0.9) return;
    face(A, b);
    if (!A.tell('grab', TARGET.BIG, b.id)) giveUp(A, 6);
    m.big = S.t;
  },
  leak(A, j) {
    hold(A, closest(A.S.layout.racks[j.ref].stands, A.c, 99, (s) => canStand(A.S, s)) ?? j, A.S.layout.racks[j.ref]);
  },
  fuse(A) {
    hold(A, fuseSpot(A.S), fuseSpot(A.S));
  },
  /** Rival Stores: help an undecided shopper to make up their mind. */
  pull(A, j) {
    const { S, c, m, K } = A, n = npcOf(S, j.ref);
    if (!n || n.b?.role !== 'street') return giveUp(A, 1);
    grabHim(A, n, m, K);
    void c;
  },
};
DO.cake = DO.big;
function hold(A, spot, at) {
  if (!walkTo(A, spot, 0.45)) return;
  face(A, at);
  A.out.b |= BTN.GRAB;
}
function grabHim(A, n, m, K) {
  const { S, c } = A;
  if (dist(c, n) > 0.98) {
    walkTo(A, n, 0.75);
    if (dist(c, n) > 1.05) return;
  }
  face(A, n);
  if (S.t < m.dare) return;
  m.dare = S.t + 400 + K.react * 500;
  A.tell('lift', TARGET.NPC, n.id);
}
/** Somebody is on my shoulders: to the door, and out. */
function haul(A) {
  const { S, c, m, out } = A, n = npcOf(S, c.hold.a);
  if (!n) return void A.tell('drop');
  const street = n.b?.role === 'street', door = street ? doorOf(S, c.team) : doorOf(S, n.b?.team ?? c.team), to = street ? { x: door.x + (door.x < S.layout.w / 2 ? -2.2 : 2.2), z: door.z } : { x: door.x, z: door.z }, d = dist(c, to);
  if (street ? d < 1 : d < 3.6 && sees(S, c, to)) {
    face(A, { x: door.out.x, z: door.out.z });
    if (street) return void A.tell('drop');
    if (!m.wind) m.wind = S.t + 200;
    out.b |= BTN.WIND;
    if (S.t < m.wind) return;
    m.wind = 0;
    A.tell('throw', clamp((d - 1.6) / 3, 0, 1));
    m.pause = S.t + 300;
    return;
  }
  walkTo(A, to, 0.4);
  if (m.nav.stuck > 5) A.tell('drop');
}
/** Two people, one fridge. Follow the wide way to the outline. */
const ways = new WeakMap();
function carryBig(A) {
  const { S, c, m, out } = A, b = S.bigs.find((o) => o.a === c.id || o.b === c.id);
  if (!b?.goal) return void A.tell('drop');
  let W = ways.get(b);
  if (!W || S.t > W.t) {
    W = { t: S.t + 6000, map: new Map() };
    for (const p of wideWay(S, b.goal)) W.map.set(Math.round(p.x * 2) + Math.round(p.z * 2) * 100, p.d);
    ways.set(b, W);
  }
  let best = null, low = 1e9;
  const X = Math.round(b.x * 2), Z = Math.round(b.z * 2);
  for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
    const v = W.map.get(X + dx + (Z + dz) * 100);
    if (v !== undefined && v + Math.hypot(dx, dz) * 0.1 < low) (low = v + Math.hypot(dx, dz) * 0.1), (best = { x: (X + dx) / 2, z: (Z + dz) / 2 });
  }
  const to = dist(b, b.goal) < 1.5 || !best ? b.goal : best, d = Math.hypot(to.x - b.x, to.z - b.z) || 1, other = clerkOf(S, b.a === c.id ? b.b : b.a);
  // With a human at the other end: they lead, unless they stand still.
  const lead = other && !other.bot ? (S.inputs[other.id]?.m ?? [0, 0]) : [0, 0], led = Math.hypot(lead[0], lead[1]) > 0.3;
  out.m = led ? [lead[0] * 0.9, lead[1] * 0.9] : [((to.x - b.x) / d) * 0.86, ((to.z - b.z) / d) * 0.86];
  out.y = look(c, b);
  if (!other && S.t - (m.big ?? 0) > 9000 && !S.clerks.some((k) => k.bot && k !== c && S.life.bots[k.id]?.job === m.job)) return void (A.tell('drop'), giveUp(A, 12));
}
function mop(A, j) {
  const { S, c, m, out } = A, s = closest(S.spills, c, 99, (o) => o.k !== WET && (dist(o, j) < 3 || o.id === j.ref));
  if (!s) return void (m.at = 0);
  const d = dist(c, s);
  if (d > 1.1) return void walkTo(A, s, 0.5);
  // Back and forth, that is faster than standing.
  const a = S.t / 260 + c.id;
  out.m = [Math.cos(a) * 0.4 + (s.x - c.x) * 0.5, Math.sin(a) * 0.4 + (s.z - c.z) * 0.5];
  if (d > 0.25) face(A, s);
}

// ------------------------------------------------------------------------------------------------ being looked at

/** The red line points at me! Half a second late they remember that it can point at somebody else. */
function blameLine(A) {
  const { S, c, m, K, out } = A, P = S.point;
  if (P?.who === c.id && !m.flee) m.flee = S.t + K.react * 1000;
  if (!P || P.who < 0) m.flee = P ? m.flee : 0;
  if (!m.flee || S.t < m.flee || !P) return false;
  if (c.hold?.k === HOLD.NPC) A.tell('drop');
  let dx = c.x - P.x, dz = c.z - P.z;
  const n = Math.hypot(dx, dz) || 1, far = { x: clamp(c.x + (dx / n) * 5, 1, S.layout.w - 1), z: clamp(c.z + (dz / n) * 5, 1, S.layout.d - 1) };
  const w = steer(S, c, far, (m.away ??= {}), { near: 0.6 });
  out.m = [w.x, w.z];
  if (w.x || w.z) out.y = Math.atan2(w.x, w.z);
  (dx = 0), (dz = 0);
  return true;
}
/** Nothing to do. Mr. Crumb must not see that. */
function idle(A) {
  const { S, c, m, out } = A, boss = bossNpc(S);
  if (S.t < m.pause && !(boss && inCone(boss, c, 90, 8))) return;
  if (!m.roam || S.t > m.roam.t || (boss && m.roam.t - S.t > 2500)) {
    const list = S.layout.racks.filter((r) => ours(S, c, r) && !isDown(S, r.i)), r = list.length ? S.rng.pick(list) : null, at = r ? S.rng.pick(r.stands) : S.layout.spawns[0];
    m.roam = { x: at.x, z: at.z, i: r?.i ?? -1, t: S.t + (boss ? 2000 : S.rng.int(3000, 6000)) };
    lose(m.nav);
  }
  if (walkTo(A, m.roam, 0.4, 0.75) && m.roam.i >= 0) {
    face(A, S.layout.racks[m.roam.i]);
    if (!c.act && S.rng.chance(0.004) && !boss) (c.act = S.rng.pick([ACT.WAVE, ACT.SCRATCH, ACT.CHEER])), (c.actT = 1);
  }
  void out;
}
function highFive(A) {
  const { S, c, m } = A, who = clerkOf(S, m.call.by);
  if (!who || dist(c, who) > 14 || c.hold?.k >= HOLD.CLERK) return false;
  if (dist(c, who) > 1.25) return walkTo(A, who, 1.1), true;
  face(A, who);
  if (S.t < (m.fiveAt ?? 0)) return true;
  m.fiveAt = S.t + 900;
  A.tell('call', m.call.k);
  if (S.t > m.call.at + 4500) m.call = null;
  return true;
}
function dance(A) {
  const { S, c, out } = A;
  if (c.act !== ACT.DANCE) (c.act = ACT.DANCE), (c.actT = 1.2);
  out.y = S.t / 300 + c.id;
}

// ------------------------------------------------------------------------------------------------ Break Room, results and the vote

function relax(A) {
  const { S, c, m, out } = A, r = S.round, h = c.hold;
  if (r.phase === PHASE.RESULTS) {
    // The day is over: cheer or look at the floor.
    if (!c.act && S.rng.chance(0.02)) (c.act = r.result?.stars === 0 ? ACT.SCRATCH : S.rng.pick([ACT.CHEER, ACT.DANCE, ACT.WAVE])), (c.actT = 1.4);
    return;
  }
  const call = m.call && S.t > m.call.at ? CALLS[m.call.k]?.id : '';
  if (call === 'five' && highFive(A)) return;
  if (call === 'dance') return dance(A);
  if (h?.k >= HOLD.CLERK) return void A.tell('drop');
  if (r.phase === PHASE.VOTE && r.mats.length) {
    // First an opinion, then the opinion of the people.
    const people = r.mats.map((k) => [k, S.clerks.filter((o) => !o.bot && dist(o, k) < 1.1).length]).sort((a, b) => b[1] - a[1])[0];
    if (!m.mat || S.t > m.matT) (m.mat = S.rng.pick(r.mats).id), (m.matT = S.t + S.rng.int(5000, 11000));
    const mat = r.until - S.t < 5500 && people[1] ? people[0] : r.mats.find((k) => k.id === m.mat) ?? r.mats[0], a = c.id * 1.1;
    if (h) return void A.tell('drop');
    if (walkTo(A, { x: mat.x + Math.cos(a) * 0.55, z: mat.z + Math.sin(a) * 0.4 }, 0.3) && !c.act && S.rng.chance(0.01)) (c.act = S.rng.pick([ACT.CHEER, ACT.WAVE, ACT.DANCE])), (c.actT = 1);
    return;
  }
  // The Break Room: pick up a box, throw it at the bin or at a colleague, dance, look out of the window.
  if (h) {
    if (!m.aimAt || S.t > m.aimAt.t) {
      const bin = S.layout.props.find((p) => p.kind === 'bin'), free = S.clerks.filter((o) => o !== c && !o.hold && isFree(o.st) && dist(o, c) > 2.4 && dist(o, c) < 7);
      const to = free.length && S.rng.chance(0.45) ? S.rng.pick(free) : (bin ?? S.layout.spawns[0]);
      m.aimAt = { x: to.x, z: to.z, t: S.t + 3500 };
    }
    const d = dist(c, m.aimAt), max = throwMax(S, c) * 0.92;
    if (d > max || !sees(S, c, m.aimAt)) return void walkTo(A, m.aimAt, max * 0.8, 0.7);
    if (d < 2.3) return void walkTo(A, { x: S.layout.w / 2, z: S.layout.d / 2 }, 0.4, 0.7);
    return void (fling(A, m.aimAt, 1) && ((m.aimAt = null), (m.next = S.t + S.rng.int(1500, 5000))));
  }
  if (S.t < m.next) {
    if (m.mood === 'dance') dance(A);
    else if (m.roam && !walkTo(A, m.roam, 0.4, 0.6)) return;
    return;
  }
  const loose = closest(S.items, c, 9, (i) => (i.t === THING.BOX || isGood(i.t)) && !i.fly), pal = closest(S.pallets.filter((p) => p.stack.length).map((p) => ({ ...S.layout.pallets[p.i], i: p.i })), c, 14);
  if (!m.mood || S.t > (m.moodT ?? 0)) (m.mood = S.rng.pick(['box', 'box', 'box', 'roam', 'dance'])), (m.moodT = S.t + 9000), (m.roam = { x: S.rng.range(3, S.layout.w - 2), z: S.rng.range(5, S.layout.d - 2) });
  if (m.mood === 'box' && (loose || pal)) return void fetch(A, loose ? { kind: 'item', i: loose.id } : { kind: 'pallet', i: pal.i });
  m.next = S.t + S.rng.int(1500, 3500);
  void out;
}
void [aisleAt, isAnimal, isBoss];
