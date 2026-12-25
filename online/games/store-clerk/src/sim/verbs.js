// The one-shot buttons: what a press does, for people and for bots. Everything here must feel instant and forgiving.
import { ACT, CS, FX, HOLD, NS, PHASE, TARGET, TWO_BOXES, isFree } from '../protocol.js';
import { giveNpc, takeItem } from '../life/index.js';
import { THING, isGood } from '../data/goods.js';
import { NPC } from '../data/people.js';
import { TUNE } from '../data/tune.js';
import { fact } from './emit.js';
import { cellAt } from './layout.js';
import { clerkOf, dist, itemOf, mem, modOf, npcOf } from './state.js';
import { addItem, canStack, isDown, putSlot, rackGap, removeItem, roomFor, throwItem } from './items.js';
import { act, canLift, dropHold, launch, leaveCart, letGo, lift, settleBody } from './people.js';
import { bestTarget, pickSlot, throwSpot, villain } from './target.js';
import { feedTill, tapScan, tillGap } from './tills.js';
import { cartOf, cartRoom, hopIn, launchCart, loadCart, takeCart, unloadCart } from './carts.js';
import { takeBig } from './bigs.js';
import { slap, startShove, wake } from './clerks.js';
import { pull, startTug } from './tugs.js';

const G = TUNE.grab, REACH = G.reach, SLACK = G.slack;
const unitsOf = (S, c) => modOf(S, c).units ?? TUNE.box.units;

/**
 * A one-shot button of a person or a bot. name: key of PRESS, args as described there (bots pass their own position). The position was already checked.
 * @returns {boolean} false: not possible right now
 */
export function press(S, c, name, args = [], ctx) {
  if (name === 'emote') return emote(S, c, args[0] | 0);
  if (name === 'mash') return mash(S, c);
  if (S.round.phase === PHASE.CARD || c.st === CS.AWAY || c.st === CS.ENTER) return false;
  if (c.st === CS.NAP) wake(S, c);
  const [, , yaw, k, i, q] = args;
  if (!isFree(c.st) && c.st !== CS.RIDE && c.st !== CS.BIG) return false;
  if (Number.isFinite(yaw) && c.st !== CS.BIG) c.yaw = yaw;
  switch (name) {
    case 'grab': return grab(S, c, k, i);
    case 'place': return place(S, c, k, i);
    case 'drop': return c.st === CS.RIDE && !c.hold ? hopOut(S, c) : (dropHold(S, c), true);
    case 'throw': return throwIt(S, c, Math.max(0, Math.min(1, args[3] ?? 0.5)), args[4], args[5]);
    case 'lift': return liftSomebody(S, c, k, i);
    case 'scan': return tapScan(S, c, k, i, q);
    case 'shove': return shove(S, c, k ?? -1, i ?? -1);
    case 'slap': return slapIt(S, c, k ?? -1, i ?? -1);
    case 'call': return call(S, c, k | 0);
    default: return false;
  }
  void ctx;
}

// ------------------------------------------------------------------------------------------------ picking up

function hold(S, c, what, from, more = {}) {
  c.hold = what;
  c.wind = 0;
  mem(c).fish = S.t;
  act(c, ACT.CATCH, 0.2);
  fact(S, 'take', { by: c.id, t: what.k, a: what.k === THING.BOX ? what.a & 31 : 0, from, x: c.x, z: c.z, ...more });
  return true;
}
function grab(S, c, k, i) {
  if (c.st === CS.BIG) return letGo(S, c), true;
  if (c.st === CS.RIDE && !c.hold && k !== TARGET.CARTLOAD && k !== TARGET.ITEM && k !== TARGET.SLOT) return hopOut(S, c);
  if (k === TARGET.TILL) return tapScan(S, c, i, S.tills[i]?.n, 1);
  if (tryTake(S, c, k, i, SLACK)) return true;
  // The wanted thing is gone. Whatever else is right here, but only things: nobody wants to hop into a cart by accident.
  const t = bestTarget(S, c, S.layout);
  return t.kind === 'take' && tryTake(S, c, t.k, t.i, 0);
}
function tryTake(S, c, k, i, slack) {
  const second = c.hold?.k === THING.BOX && !(c.hold.a & TWO_BOXES) && (modOf(S, c).boxes ?? 1) > 1;
  if (c.hold && !second) return false;
  const hen = c.fx & FX.HEN, foot = isFree(c.st);
  if (k === TARGET.ITEM) {
    const it = itemOf(S, i);
    if (!it || dist(it, c) > REACH + slack || it.y > 1.6 || (hen && it.t === THING.BOX) || (second && (it.t !== THING.BOX || it.a !== (c.hold.a & 31)))) return false;
    removeItem(S, it.id);
    if (second) return hold(S, c, { k: THING.BOX, a: it.a | TWO_BOXES, n: (c.hold.n || TUNE.box.units) + (it.n || TUNE.box.units) }, 'floor');
    return hold(S, c, { k: it.t, a: it.a, n: it.n }, 'floor', { of: it.by });
  }
  if (k === TARGET.PALLET) {
    const p = S.pallets[i], s = S.layout.pallets[i];
    if (!p?.stack.length || hen || gapTo(s, c) > REACH - 0.2 + slack || (second && p.stack.at(-1) !== (c.hold.a & 31))) return false;
    const a = p.stack.pop(), n = unitsOf(S, c);
    return hold(S, c, second ? { k: THING.BOX, a: a | TWO_BOXES, n: (c.hold.n || n) + n } : { k: THING.BOX, a, n }, 'pallet', { pallet: i });
  }
  if (second) return false;
  if (k === TARGET.SLOT) {
    const r = S.racks[i], spot = S.layout.racks[i];
    if (!r || isDown(S, i) || Math.abs(r.tilt) > 25 || rackGap(spot, c.x, c.z) > REACH - 0.25 + slack) return false;
    const slot = pickSlot(spot, r, c.x + Math.sin(c.yaw) * 0.6, c.z + Math.cos(c.yaw) * 0.6);
    if (slot < 0) return false;
    const good = r.slots[slot] - 1;
    r.slots[slot] = 0;
    return hold(S, c, { k: good, a: 0 }, 'shelf', { rack: i });
  }
  if (k === TARGET.CARTLOAD) {
    const cart = cartOf(S, i);
    if (!cart || dist(cart, c) > 1.35 + slack) return false;
    const h = cart.load.length && !(hen && cart.load.at(-1) >= 16) ? unloadCart(cart) : null;
    return !!h && hold(S, c, h, 'cart', { cart: i });
  }
  if (!foot) return false;
  if (k === TARGET.CART && i >= 0) {
    const cart = cartOf(S, i);
    return !!cart && dist(cart, c) < 1.6 + slack && takeCart(S, c, cart);
  }
  if (k === TARGET.CART) {
    const cart = cartOf(S, -1 - i);
    return !!cart && dist(cart, c) < 1.15 + slack && hopIn(S, c, cart);
  }
  if (k === TARGET.BIG) {
    const b = S.bigs.find((o) => o.id === i);
    return !!b && !hen && dist(b, c) < TUNE.big.reach + 1 + slack && takeBig(S, c, b);
  }
  if (k === TARGET.CLERK || k === TARGET.NPC) {
    const b = k === TARGET.CLERK ? clerkOf(S, i) : npcOf(S, i);
    return !!b && dist(b, c) < (modOf(S, c).personReach ?? G.person) + slack && startTug(S, c, b);
  }
  return false;
}
const gapTo = (s, p) => Math.hypot(Math.max(0, Math.abs(p.x - s.x) - 0.5), Math.max(0, Math.abs(p.z - s.z) - 0.5));
function hopOut(S, c) {
  const cart = S.carts.find((k) => k.rider === c.id);
  leaveCart(S, c);
  if (cart) (c.x = cart.x + Math.cos(cart.yaw) * 0.75), (c.z = cart.z - Math.sin(cart.yaw) * 0.75);
  settleBody(S, c);
  return true;
}
function liftSomebody(S, c, k, i) {
  if (!isFree(c.st) || c.hold) return false;
  const reach = modOf(S, c).personReach ?? G.person, v = k === TARGET.CLERK ? clerkOf(S, i) : npcOf(S, i);
  if (v && dist(v, c) < reach + SLACK + 0.2 && canLift(S, c, v)) return lift(S, c, v);
  const t = bestTarget(S, c, S.layout), o = t.kind === 'lift' ? (t.k === TARGET.CLERK ? clerkOf(S, t.i) : npcOf(S, t.i)) : null;
  return !!o && canLift(S, c, o) && lift(S, c, o);
}

// ------------------------------------------------------------------------------------------------ putting down

function place(S, c, k, i) {
  const h = c.hold;
  if (c.st === CS.BIG) return letGo(S, c), true;
  if (!h) return false;
  if (h.k >= HOLD.CLERK) {
    const cart = k === TARGET.CART ? cartOf(S, i) : null, v = h.k === HOLD.CLERK ? clerkOf(S, h.a) : null;
    letGo(S, c);
    if (v && cart && dist(cart, c) < 1.3 + SLACK) hopIn(S, v, cart);
    return true;
  }
  if (tryPut(S, c, k, i, SLACK)) return true;
  const t = bestTarget(S, c, S.layout);
  if ((t.kind === 'place' || t.kind === 'give') && tryPut(S, c, t.k, t.i, 0.1)) return true;
  if (takeItem(S, { t: h.k, a: h.a & 31, n: h.n, x: c.x + Math.sin(c.yaw) * 0.5, z: c.z + Math.cos(c.yaw) * 0.5 }, c.id)) return done(c);
  dropHold(S, c);
  act(c, ACT.PLACE, 0.2);
  return true;
}
const done = (c) => ((c.hold = null), act(c, ACT.PLACE, 0.25), true);
/** One box less in the hands. @returns the one that leaves, { k, a, n } */
function topBox(S, c) {
  const h = c.hold;
  if (h.k !== THING.BOX || !(h.a & TWO_BOXES)) return (c.hold = null), { k: h.k, a: h.a & 31, n: h.n };
  const all = h.n || TUNE.box.units * 2, n = Math.min(unitsOf(S, c), all - 1);
  c.hold = { k: THING.BOX, a: h.a & 31, n };
  return { k: THING.BOX, a: h.a & 31, n: all - n };
}
function tryPut(S, c, k, i, slack) {
  const h = c.hold, box = h.k === THING.BOX, good = box ? h.a & 31 : h.k;
  if (!box && !isGood(h.k) && k !== TARGET.CLERK) return false;
  if (k === TARGET.SLOT) {
    const r = S.racks[i], spot = S.layout.racks[i];
    if (!r || isDown(S, i) || r.fall || !roomFor(r) || rackGap(spot, c.x, c.z) > 0.95 + slack) return false;
    const all = box ? h.n || TUNE.box.units : 1;
    let n = 0;
    while (n < all && putSlot(S, i, good) >= 0) n++;
    if (all > n) c.hold = { k: THING.BOX, a: all - n > unitsOf(S, c) ? h.a : good, n: all - n };
    else c.hold = null;
    act(c, ACT.PLACE, 0.25);
    fact(S, 'place', { by: c.id, t: good, n, ok: spot.good === good ? 1 : 0, rack: i, x: c.x, z: c.z, box: box ? 1 : 0 });
    return true;
  }
  if (k === TARGET.NPC && !box) {
    const n = npcOf(S, i);
    if (!n || dist(n, c) > 1.6 + slack || n.want !== good + 1 || !giveNpc(S, n, good, c.id)) return false;
    fact(S, 'give', { by: c.id, npc: n.id, t: good, x: n.x, z: n.z });
    return done(c);
  }
  if (k === TARGET.BELT && !box) return !!S.tills[i] && tillGap(S, i, c.x, c.z) < 1.2 + slack && feedTill(S, S.tills[i], good, c.id) && done(c);
  if (k === TARGET.CLERK) {
    const p = clerkOf(S, i);
    if (!p || p === c || p.hold || !(isFree(p.st) || p.st === CS.RIDE) || (box && p.fx & FX.HEN) || dist(p, c) > 1.25 + slack) return false;
    const it = topBox(S, c);
    p.hold = it;
    Object.assign(mem(p), { fish: S.t });
    act(p, ACT.CATCH, 0.25);
    act(c, ACT.PLACE, 0.25);
    fact(S, 'give', { by: c.id, who: p.id, npc: -1, t: it.k, x: p.x, z: p.z });
    return true;
  }
  if (k === TARGET.VAN) return takeItem(S, { t: h.k, a: good, n: h.n, x: c.x + Math.sin(c.yaw) * 0.5, z: c.z + Math.cos(c.yaw) * 0.5 }, c.id) && done(c);
  if (k === TARGET.CARTLOAD) {
    const cart = cartOf(S, i);
    if (!cart || dist(cart, c) > 1.3 + slack || !cartRoom(cart, h.k)) return false;
    const it = topBox(S, c);
    loadCart(cart, { t: it.k, a: it.a, n: it.n });
    act(c, ACT.PLACE, 0.25);
    fact(S, 'place', { by: c.id, t: good, n: 1, ok: 1, rack: -1, cart: cart.id, x: cart.x, z: cart.z });
    return true;
  }
  if (k === TARGET.PALLET && box) {
    const p = S.pallets[i];
    if (!p || !canStack(S, p) || gapTo(S.layout.pallets[i], c) > 0.9 + slack || (h.n || 5) < TUNE.box.units) return false;
    const it = topBox(S, c);
    p.stack.push(it.a);
    act(c, ACT.PLACE, 0.25);
    fact(S, 'place', { by: c.id, t: THING.BOX, a: it.a, n: 1, ok: 1, rack: -1, pallet: i, x: c.x, z: c.z });
    return true;
  }
  return false;
}

// ------------------------------------------------------------------------------------------------ throwing

/** k, i: what the ring on the thrower's screen had snapped to, if it had */
function throwIt(S, c, w, k = 0, i = -1) {
  const h = c.hold;
  if (!h || h.k === HOLD.BIG) return false;
  if (h.k === HOLD.CART) return letGo(S, c), true;
  c.wind = 0;
  act(c, ACT.THROW, 0.35);
  if (h.k < HOLD.CLERK) {
    const spot = throwSpot(S, c, S.layout, c.yaw, w, 1, { k, i }), it = topBox(S, c);
    throwItem(S, c, it, spot, w);
    return true;
  }
  const v = h.k === HOLD.CLERK ? clerkOf(S, h.a) : npcOf(S, h.a), m = mem(c);
  if (!v) return (c.hold = null), false;
  const whirl = Math.min(1, m.spin / (Math.PI * 1.6)), spin = 1 + TUNE.throw.spin * whirl, spot = throwSpot(S, c, S.layout, c.yaw, w, spin, { k, i });
  const dx = spot.x - c.x, dz = spot.z - c.z, d = Math.max(0.8, Math.hypot(dx, dz)), a = Math.atan2(dx, dz), time = TUNE.throw.flight * Math.max(0.85, Math.min(1.35, Math.sqrt(d / 4.5)));
  c.yaw = a;
  c.hold = null;
  Object.assign(v, { x: c.x + Math.sin(a) * 0.35, z: c.z + Math.cos(a) * 0.35, y: 1.25, yaw: a });
  launch(S, v, (Math.sin(a) * d) / time, (TUNE.throw.gravity * time * time * 0.5 - 1.25) / time, (Math.cos(a) * d) / time, c.id);
  mem(v).to = spot.snap?.k === TARGET.CART ? spot.snap.i : -1;
  m.spin = 0;
  fact(S, 'yeet', { by: c.id, who: h.k === HOLD.CLERK ? v.id : -1, npc: h.k === HOLD.CLERK ? -1 : v.id, x: c.x, z: c.z, yaw: a, spin: whirl > 0.5 ? 1 : 0, dist: d });
  return true;
}

// ------------------------------------------------------------------------------------------------ hands and mouths

function shove(S, c, who, npc) {
  const m = mem(c);
  if (S.t < m.shoveAt - 70 || c.st === CS.BIG) return false;
  m.shoveAt = S.t + TUNE.shove.cd * 1000;
  c.wind = 0;
  act(c, ACT.SHOVE, 0.32);
  fact(S, 'shove', { by: c.id, x: c.x, z: c.z, yaw: c.yaw });
  if (c.st === CS.RIDE) {
    // Nobody pushes? Then push yourself off.
    const k = S.carts.find((o) => o.rider === c.id);
    if (k && k.by < 0) (k.vx += Math.sin(c.yaw) * 3.4), (k.vz += Math.cos(c.yaw) * 3.4);
    return true;
  }
  if (c.hold?.k === HOLD.CART) {
    const k = cartOf(S, c.hold.a);
    if (k) launchCart(S, c, k);
    return true;
  }
  if (c.hold?.k === HOLD.CLERK || c.hold?.k === HOLD.NPC) {
    // Down with you.
    const v = c.hold.k === HOLD.CLERK ? clerkOf(S, c.hold.a) : npcOf(S, c.hold.a);
    c.hold = null;
    if (v) Object.assign(v, { x: c.x + Math.sin(c.yaw) * 0.4, z: c.z + Math.cos(c.yaw) * 0.4, y: 1.1 }), launch(S, v, Math.sin(c.yaw) * 4.5, 1.6, Math.cos(c.yaw) * 4.5, c.id);
    return true;
  }
  startShove(S, c, who, npc);
  return true;
}
function slapIt(S, c, who, npc) {
  const m = mem(c);
  if (S.t < m.slapAt - 70 || c.st === CS.BIG) return false;
  m.slapAt = S.t + TUNE.slap.cd * 1000;
  c.wind = 0;
  act(c, ACT.SLAP, 0.26);
  fact(S, 'slap', { by: c.id, x: c.x, z: c.z, yaw: c.yaw });
  slap(S, c, who, npc);
  return true;
}
/** At most ten per second count. A few may arrive together when the line is bad. */
function mash(S, c) {
  const m = mem(c);
  m.mash = Math.min(3, (m.mash ?? 3) + (S.t - (m.mashAt ?? 0)) / 100);
  m.mashAt = S.t;
  if (m.mash < 1) return false;
  m.mash--;
  if (c.st === CS.CARRIED) return (m.esc += TUNE.held.mash), true;
  if (c.st === CS.TUG) return pull(S, c);
  if (c.st === CS.DOWN || c.st === CS.SLIP) return (c.stT = Math.max(0.12, c.stT - TUNE.held.mash)), true;
  return false;
}
function emote(S, c, e) {
  const m = mem(c);
  if (S.t < (m.emoteAt ?? 0)) return false;
  m.emoteAt = S.t + 600;
  fact(S, 'emote', { by: c.id, e: Math.max(0, Math.min(15, e)) });
  if (isFree(c.st) && c.act === ACT.NONE) act(c, e === 6 ? ACT.CHEER : e === 4 ? ACT.SORRY : ACT.WAVE, 1);
  return true;
}
/** Voice without a voice chat. 0 is the smart one: what I hold, or where I stand. */
function call(S, c, k) {
  const m = mem(c);
  if (S.t < (m.callAt ?? 0)) return false;
  m.callAt = S.t + 500;
  let t = -1, n = 0;
  const h = c.hold, near = (list, r) => list.filter((o) => dist(o, c) < r).sort((a, b) => dist(a, c) - dist(b, c))[0], aisle = near(S.layout.racks, 4)?.aisle ?? 0;
  if (k === 0) {
    const till = S.tills.find((o) => dist(S.layout.tills[o.i].clerk, c) < 1.5), thief = near(S.npcs.filter((o) => o.kind === NPC.THIEF && o.st !== NS.DOWN), 6);
    const rack = S.layout.racks.map((r) => [rackGap(r, c.x, c.z), r]).filter(([d]) => d < 1.1).sort((a, b) => a[0] - b[0])[0]?.[1], spill = near(S.spills.filter((s) => !s.dry), 1.8);
    if (h && h.k < HOLD.CLERK) t = h.k === THING.BOX ? h.a & 31 : h.k;
    else if (till) till.need ? (t = till.need - 1) : ((k = 2), (n = till.i + 1));
    else if (thief) k = 4;
    else if (spill) (k = 3), (n = aisle);
    else if (rack) (t = rack.good), (n = rack.aisle);
  } else if (k === 2) n = (near(S.tills.map((o) => ({ ...S.layout.tills[o.i].clerk, i: o.i })), 99)?.i ?? 0) + 1;
  else n = aisle;
  fact(S, 'call', { by: c.id, k, t, n, x: c.x, z: c.z });
  if (k === 5) highFive(S, c);
  else if (isFree(c.st) && c.act === ACT.NONE) act(c, k === 6 ? ACT.DANCE : k === 4 ? ACT.POINT : ACT.WAVE, k === 6 ? 2.4 : 0.7);
  return true;
}
/** Two clerks, two hands, eight seconds of speed. A helper never leaves you hanging. */
function highFive(S, c) {
  const m = mem(c), T = TUNE.highFive;
  m.five = S.t;
  act(c, ACT.FIVE, 0.9);
  const p = S.clerks.find((o) => o !== c && isFree(o.st) && dist(o, c) < T.r + (o.bot ? 0.6 : 0) && (o.bot || S.t - mem(o).five < 3000));
  if (!p || !isFree(c.st)) return;
  c.yaw = Math.atan2(p.x - c.x, p.z - c.z);
  p.yaw = c.yaw + Math.PI;
  act(p, ACT.FIVE, 0.6);
  for (const o of [c, p]) if (S.t - mem(o).fived > T.every * 1000) Object.assign(mem(o), { fived: S.t, fast: S.t + TUNE.walk.fastFor * 1000 });
  m.five = mem(p).five = -1e9;
  fact(S, 'five', { a: c.id, b: p.id, x: (c.x + p.x) / 2, z: (c.z + p.z) / 2 });
}
void [addItem, cellAt, villain];
