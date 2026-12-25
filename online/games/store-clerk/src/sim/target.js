// "What would GRAB do right now?" The same answer on the host, for bots and on the player's screen (button label, highlight, ring).
// Works on the Sim and on client/model.js, because both use the same field names.
import { TARGET, HOLD, CS, NS, FX, TWO_BOXES, isFree } from '../protocol.js';
import { BIGS, GOOD, GOODS, THING, isGood, massOf } from '../data/goods.js';
import { NPC, isAnimal, isBoss } from '../data/people.js';
import { TUNE } from '../data/tune.js';
import { has, modOf } from './state.js';
import { rackSolid, slotSpot } from './layout.js';

/**
 * @typedef {{kind:string, k:number, i:number, x:number, y:number, z:number}} Target
 *   kind: key of LABELS in data/strings.js (take lift place wrong give drop scan sorry heave hold fix cart hop out big letgo mash none). k: TARGET. i: id or index. x y z: where to draw the highlight
 */
const down = (r) => Math.abs(r.tilt) > 45;
const gap = (b, x, z) => Math.hypot(Math.max(0, Math.abs(x - b.x) - (b.w ?? 1) / 2), Math.max(0, Math.abs(z - b.z) - (b.d ?? 1) / 2));
const find = (list, id) => (list instanceof Map ? list.get(id) : list.find((e) => e.id === id));
const rowOf = (list, i) => list[i];
const room = (r) => r.slots.some((s) => !s);
/** World position of a slot. Fallen shelves have none. */
export function slotPos(spot, slot) {
  const p = slotSpot(spot, slot);
  return { x: spot.x + p.x, y: p.y, z: spot.z + p.z };
}
/** The filled slot a person would take: the wrong thing first, then whatever is closest to the hand, upper row before lower. want: only this product */
export function pickSlot(spot, r, x, z, want = -1) {
  let best = -1, near = 99;
  for (let k = 0; k < 10; k++) {
    if (!r.slots[k] || (want >= 0 && r.slots[k] !== want + 1)) continue;
    const p = slotPos(spot, k), d = Math.hypot(p.x - x, p.z - z) - (k > 4 ? 0.25 : 0) - (r.slots[k] !== spot.good + 1 ? 1 : 0);
    if (d < near) (near = d), (best = k);
  }
  return best;
}
const cartWeight = (k) => k.load.reduce((n, v) => n + (v >= 16 ? 3 : 2), 0);
const fits = (k, box) => !k.tip && k.load.length < 6 && cartWeight(k) + (box ? 3 : 2) <= (k.rider >= 0 ? 4 : 12);
export const villain = (n) => n.kind === NPC.THIEF || isAnimal(n.kind) || n.st === NS.FIGHT;
const rivals = (W, a, b) => (a.team ?? 0) !== (b.team ?? 0) || W.round?.mode === 'month';

/** @param {any} W Sim or model @param {any} clerk @param {any} layout @returns {Target} */
export function bestTarget(W, c, layout) {
  const none = { kind: 'none', k: TARGET.NONE, i: -1, x: c.x, y: 0, z: c.z };
  if (c.st === CS.BIG) return { ...none, kind: 'letgo', k: TARGET.FLOOR };
  if (c.st === CS.CARRIED || c.st === CS.TUG || c.st === CS.DOWN || c.st === CS.SLIP) return { ...none, kind: 'mash' };
  if (!isFree(c.st) && c.st !== CS.RIDE) return none;
  if (c.hold) return putTarget(W, c, layout, none);
  const t = takeTarget(W, c, layout, none);
  return c.st === CS.RIDE && t.kind !== 'take' ? { ...none, kind: 'out', k: TARGET.FLOOR } : t;
}

/** Empty hands: what is worth grabbing? Close and in front wins, see the scores. */
function takeTarget(W, c, layout, none) {
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), R = TUNE.grab.reach, mod = modOf(W, c), hen = c.fx & FX.HEN, ride = c.st === CS.RIDE;
  let best = none, score = 9;
  const offer = (s, kind, k, i, x, y, z) => { if (s < score) (score = s), (best = { kind, k, i, x, y, z }); };
  const ahead = (x, z) => { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz); return d < 0.05 ? 1 : (dx * fx + dz * fz) / d; };
  // The cashier's GRAB is the scanner.
  if (!ride)
    for (const t of W.tills)
      if (t.cashier === c.id && t.npc >= 0 && t.left > 0 && !t.need) {
        const s = layout.tills[t.i];
        return { kind: 'scan', k: TARGET.TILL, i: t.i, x: s.x, y: 1, z: s.z };
      }
  for (const it of W.items.values()) {
    const d = Math.hypot(it.x - c.x, it.z - c.z);
    if (d > R || it.y > 1.1 || it.t === THING.COIN || (hen && it.t === THING.BOX) || (it.fly && it.y > 0.5)) continue;
    offer(d - 0.35 * ahead(it.x, it.z) + (it.t === THING.MOP ? 0.3 : 0), 'take', TARGET.ITEM, it.id, it.x, it.y, it.z);
  }
  for (const spot of layout.racks) {
    const r = rowOf(W.racks, spot.i);
    if (!r) continue;
    if (down(r)) {
      const box = rackSolid(spot, r.tilt);
      const px = Math.max(box.x0, Math.min(box.x1, c.x)), pz = Math.max(box.z0, Math.min(box.z1, c.z)), d = Math.hypot(px - c.x, pz - c.z);
      if (d < TUNE.heave.reach && !ride) offer(0.3 + d * 0.3, 'heave', TARGET.SLOT, spot.i, px, 0.5, pz);
      continue;
    }
    const d = gap(spot, c.x, c.z);
    if (d > R - 0.25 || Math.abs(r.tilt) > 20) continue;
    if (Math.abs(W.env?.deck ?? 0) > 0.5 && !ride) offer(d * 0.3, 'hold', TARGET.SLOT, spot.i, spot.x, 1, spot.z);
    const k = pickSlot(spot, r, c.x + fx * 0.6, c.z + fz * 0.6);
    if (k < 0) continue;
    const p = slotPos(spot, k), nx = Math.max(spot.x - spot.w / 2, Math.min(spot.x + spot.w / 2, c.x)), nz = Math.max(spot.z - spot.d / 2, Math.min(spot.z + spot.d / 2, c.z));
    offer(d + 0.5 - 0.35 * ahead(nx, nz), 'take', TARGET.SLOT, spot.i, p.x, p.y, p.z);
  }
  if (!hen)
    for (const p of W.pallets) {
      const s = layout.pallets[p.i];
      if (!s || !p.stack.length) continue;
      const d = gap(s, c.x, c.z);
      if (d < R - 0.2) offer(d + 0.3 - 0.35 * ahead(s.x, s.z), 'take', TARGET.PALLET, p.i, s.x, 0.15 + (p.stack.length - 1) * 0.5, s.z);
    }
  for (const k of W.carts.values()) {
    const d = Math.hypot(k.x - c.x, k.z - c.z);
    if (ride && k.rider === c.id) {
      if (k.load.length) offer(0.8, 'take', TARGET.CARTLOAD, k.id, k.x, 0.7, k.z);
      continue;
    }
    if (d > 1.9 || ride) continue;
    const hx = k.x - Math.sin(k.yaw) * 0.85, hz = k.z - Math.cos(k.yaw) * 0.85, h = Math.hypot(hx - c.x, hz - c.z);
    if (k.by < 0 && h < TUNE.cart.reach) offer(h + (k.tip ? 0.1 : 0.35) - 0.35 * ahead(k.x, k.z), 'cart', TARGET.CART, k.id, hx, 0.9, hz);
    if (k.load.length && d < 1.35 && k.by !== c.id) offer(d - 0.15 - 0.35 * ahead(k.x, k.z), 'take', TARGET.CARTLOAD, k.id, k.x, 0.7, k.z);
    if (k.rider < 0 && !k.tip && !hen && d < 1.15 && cartWeight(k) <= 4) offer(d + (k.by >= 0 ? 0.15 : 0.6) - 0.35 * ahead(k.x, k.z), 'hop', TARGET.CART, -1 - k.id, k.x, 0.6, k.z);
  }
  if (!hen && !ride)
    for (const b of W.bigs.values()) {
      if (b.a >= 0 && b.b >= 0) continue;
      const out = BIGS[b.k].size[0] / 2 + 0.42;
      for (const side of [-1, 1]) {
        if ((side < 0 ? b.a : b.b) >= 0) continue;
        const x = b.x + Math.cos(b.yaw) * out * side, z = b.z - Math.sin(b.yaw) * out * side, d = Math.hypot(x - c.x, z - c.z);
        if (d < TUNE.big.reach) offer(d + 0.1 - 0.35 * ahead(b.x, b.z), 'big', TARGET.BIG, b.id, x, 0.7, z);
      }
    }
  if (ride) return best;
  // People, last: a lift needs a held button, so it must not get in the way of a quick grab.
  const far = mod.personReach ?? TUNE.grab.person;
  for (const p of W.clerks.values()) {
    if (p.id === c.id || p.y > 0.7 || p.st === CS.CARRIED || p.st === CS.FLY || p.st === CS.ENTER || p.st === CS.AWAY || p.st === CS.TUG) continue;
    const d = Math.hypot(p.x - c.x, p.z - c.z), cos = ahead(p.x, p.z);
    if (d > far || cos < 0.15) continue;
    if (p.hold && p.hold.k < HOLD.CLERK && rivals(W, c, p) && p.st !== CS.DOWN) offer(d + 0.05 - 0.35 * cos, 'take', TARGET.CLERK, p.id, p.x, 1.4, p.z);
    else offer(d + 0.25 - 0.35 * cos, 'lift', TARGET.CLERK, p.id, p.x, 1.2, p.z);
  }
  for (const n of W.npcs.values()) {
    if (isBoss(n.kind) || n.y > 0.7 || n.st === NS.CARRIED || n.st === NS.FLY) continue;
    const d = Math.hypot(n.x - c.x, n.z - c.z), cos = ahead(n.x, n.z);
    if (n.st === NS.RAGE && d < TUNE.sorry.reach) offer(d * 0.3 - 0.35, 'sorry', TARGET.NPC, n.id, n.x, 1.2, n.z);
    if (d > far + (villain(n) ? 0.2 : 0) || cos < 0.1) continue;
    offer(d + (villain(n) ? -0.4 : 0.25) - 0.35 * cos, 'lift', TARGET.NPC, n.id, n.x, 1.2, n.z);
  }
  for (const j of W.jobs ?? []) {
    const s = j.k === 'leak' ? layout.racks[j.ref]?.stands ?? [j] : j.k === 'fuse' ? [j] : null;
    if (s?.some((p) => Math.hypot(p.x - c.x, p.z - c.z) < 1.3)) offer(-0.2, 'fix', TARGET.NONE, j.id, j.x, 1, j.z);
  }
  return best;
}

/** Full hands: where would it go? The order is the one a good colleague would choose. */
function putTarget(W, c, layout, none) {
  const h = c.hold, floor = { ...none, k: TARGET.FLOOR, x: c.x + Math.sin(c.yaw) * 0.6, z: c.z + Math.cos(c.yaw) * 0.6 };
  if (h.k === HOLD.CART) return { ...floor, kind: 'letgo' };
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), box = h.k === THING.BOX, good = box ? h.a & 31 : h.k;
  const ahead = (x, z) => { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz); return d < 0.05 ? 1 : (dx * fx + dz * fz) / d; };
  if (h.k >= HOLD.CLERK) {
    // A friend belongs into a cart.
    for (const k of W.carts.values()) if (k.rider < 0 && !k.tip && cartWeight(k) <= 4 && h.k === HOLD.CLERK && Math.hypot(k.x - c.x, k.z - c.z) < 1.3 && ahead(k.x, k.z) > 0.4) return { kind: 'place', k: TARGET.CART, i: k.id, x: k.x, y: 0.7, z: k.z };
    return { ...floor, kind: 'letgo' };
  }
  if (!isGood(good) && !box) return { ...floor, kind: 'drop' };
  let best = null, score = 9;
  const offer = (s, kind, k, i, x, y, z) => { if (s < score) (score = s), (best = { kind, k, i, x, y, z }); };
  // 1. The right shelf
  for (const spot of layout.racks) {
    const r = rowOf(W.racks, spot.i);
    if (!r || spot.good !== good || down(r) || Math.abs(r.tilt) > 20 || !room(r)) continue;
    const d = gap(spot, c.x, c.z);
    if (d < 0.95) offer(d - 0.3 * ahead(spot.x, spot.z), 'place', TARGET.SLOT, spot.i, spot.x, 0.9, spot.z);
  }
  if (best) return best;
  // 2. Somebody who is waiting for exactly this, 3. the belt, 4. the van
  if (!box)
    for (const n of W.npcs.values()) {
      const d = Math.hypot(n.x - c.x, n.z - c.z);
      if (n.ask && n.want === good + 1 && d < 1.6) offer(d, 'give', TARGET.NPC, n.id, n.x, 1.6, n.z);
    }
  if (!box)
    for (const t of W.tills) {
      const s = layout.tills[t.i], d = gap(s, c.x, c.z);
      if (t.need === good + 1 && d < 1.2) offer(d - 1, 'give', TARGET.BELT, t.i, s.x, 1, s.z);
    }
  for (const j of W.jobs ?? []) if (j.k === 'van' && Math.hypot(j.x - c.x, j.z - c.z) < 1.9) offer(0.4, 'place', TARGET.VAN, j.id, j.x, 0.8, j.z);
  if (best) return best;
  // A second box of the same kind goes on top
  if (box && !(h.a & TWO_BOXES) && (modOf(W, c).boxes ?? 1) > 1) {
    for (const it of W.items.values()) if (it.t === THING.BOX && it.a === good && !it.fly && Math.hypot(it.x - c.x, it.z - c.z) < TUNE.grab.reach) offer(1, 'take', TARGET.ITEM, it.id, it.x, it.y, it.z);
    for (const p of W.pallets) {
      const s = layout.pallets[p.i];
      if (s && p.stack.at(-1) === good && gap(s, c.x, c.z) < TUNE.grab.reach - 0.2) offer(0.8 + gap(s, c.x, c.z), 'take', TARGET.PALLET, p.i, s.x, 0.15 + (p.stack.length - 1) * 0.5, s.z);
    }
    if (best) return best;
  }
  // 5. A colleague with empty hands, right in front
  for (const p of W.clerks.values()) {
    if (p.id === c.id || p.hold || !(isFree(p.st) || p.st === CS.RIDE) || (box && p.fx & FX.HEN) || (p.team ?? 0) !== (c.team ?? 0)) continue;
    const d = Math.hypot(p.x - c.x, p.z - c.z);
    if (d < 1.25 && ahead(p.x, p.z) > 0.6 && !W.tills.some((t) => t.cashier === p.id && t.npc >= 0)) offer(d, 'give', TARGET.CLERK, p.id, p.x, 1.4, p.z);
  }
  if (best) return best;
  // 6. A cart, a pallet
  for (const k of W.carts.values()) if (fits(k, box) && k.rider !== c.id && Math.hypot(k.x - c.x, k.z - c.z) < 1.3 && ahead(k.x, k.z) > 0.3) offer(Math.hypot(k.x - c.x, k.z - c.z), 'place', TARGET.CARTLOAD, k.id, k.x, 0.7, k.z);
  if (box)
    for (const p of W.pallets) {
      const s = layout.pallets[p.i], most = s && has(W, 'pallets', Math.max(0, s.team)) ? TUNE.pallet.big : TUNE.pallet.stack;
      if (s && p.stack.length < most && gap(s, c.x, c.z) < 0.9) offer(gap(s, c.x, c.z) - 0.3 * ahead(s.x, s.z), 'place', TARGET.PALLET, p.i, s.x, 0.15 + p.stack.length * 0.5, s.z);
    }
  if (best) return best;
  // 7. The wrong shelf. Only when facing it.
  for (const spot of layout.racks) {
    const r = rowOf(W.racks, spot.i);
    if (!r || down(r) || Math.abs(r.tilt) > 20 || !room(r) || spot.good === good) continue;
    const d = gap(spot, c.x, c.z), nx = Math.max(spot.x - spot.w / 2, Math.min(spot.x + spot.w / 2, c.x)), nz = Math.max(spot.z - spot.d / 2, Math.min(spot.z + spot.d / 2, c.z));
    if (d < 0.7 && ahead(nx, nz) > 0.6) offer(d, 'wrong', TARGET.SLOT, spot.i, spot.x, 0.9, spot.z);
  }
  return best ?? { ...floor, kind: 'drop' };
}

/** Metres a throw goes at no and at full wind-up, for whatever is in the hands. */
export function throwRange(W, c) {
  const h = c.hold, mod = modOf(W, c), T = TUNE.throw;
  if (h?.k === HOLD.CLERK || h?.k === HOLD.NPC) return T.person;
  const box = h?.k === THING.BOX, [a, b] = box ? T.box : T.goods, k = (mod.range ?? 1) * (box ? mod.boxRange ?? 1 : 1) * (h && massOf(h.k) >= 1.15 ? 0.75 : 1);
  return [a, a + (b * k - a)];
}
/**
 * Where a throw lands: { x, z, y, ok, snap: Target|null }. ok: it snaps to something useful. Used for the ring on the floor and by press throw.
 * spin: 1 to 1.6 for people who were whirled around first. want: { k, i } what the thrower's own screen had snapped to, it wins when it is still near.
 */
export function throwSpot(W, c, layout, yaw, wind, spin = 1, want = null) {
  const [a, b] = throwRange(W, c), h = c.hold, person = h && (h.k === HOLD.CLERK || h.k === HOLD.NPC);
  let d = (a + (b - a) * Math.max(0, Math.min(1, wind))) * spin;
  const body = person ? find(h.k === HOLD.CLERK ? W.clerks : W.npcs, h.a) : null;
  if (body && h.k === HOLD.CLERK && body.fx & FX.HEN) d *= TUNE.throw.suit;
  const at = { x: c.x + Math.sin(yaw) * d, z: c.z + Math.cos(yaw) * d };
  at.x = Math.max(-1, Math.min(layout.w + 1, at.x));
  at.z = Math.max(0.3, Math.min(layout.d - 0.3, at.z));
  let best = null, near = 9;
  const offer = (dist, kind, k, i, x, y, z, r = TUNE.throw.snap) => {
    if (want && want.k === k && want.i === i) dist -= 1.8;
    if (dist <= r && dist < near) (near = dist), (best = { kind, k, i, x, y, z });
  };
  if (person) {
    for (const s of layout.doors) if (body && body.kind !== undefined && (villain(body) || body.st === NS.CARRIED)) offer(Math.hypot(s.x - at.x, s.z - at.z) * 0.8, 'out', TARGET.FLOOR, -1, s.x, 0, s.z);
    if (h.k === HOLD.CLERK) for (const k of W.carts.values()) if (k.rider < 0 && !k.tip && cartWeight(k) <= 4) offer(Math.hypot(k.x - at.x, k.z - at.z), 'place', TARGET.CART, k.id, k.x, 0.4, k.z, 1);
    return { ...at, y: 0, ok: !!best, snap: best, ...(best ? { x: best.x, z: best.z } : {}) };
  }
  const box = h?.k === THING.BOX, good = box ? h.a & 31 : h?.k ?? -1;
  if (isGood(good)) {
    for (const spot of layout.racks) {
      const r = rowOf(W.racks, spot.i);
      if (!r || spot.good !== good || down(r) || !room(r)) continue;
      const x = Math.max(spot.x - spot.w / 2 + 0.25, Math.min(spot.x + spot.w / 2 - 0.25, at.x)), z = Math.max(spot.z - spot.d / 2 + 0.25, Math.min(spot.z + spot.d / 2 - 0.25, at.z));
      offer(gap(spot, at.x, at.z), 'place', TARGET.SLOT, spot.i, x, 0.75, z);
    }
    if (!box) {
      for (const t of W.tills) if (t.need === good + 1) offer(gap(layout.tills[t.i], at.x, at.z) * 0.8, 'give', TARGET.BELT, t.i, layout.tills[t.i].x, 0.95, layout.tills[t.i].z);
      for (const n of W.npcs.values()) if (n.want === good + 1 && n.ask) offer(Math.hypot(n.x - at.x, n.z - at.z), 'give', TARGET.NPC, n.id, n.x, 1.1, n.z);
      // A thief on the run is worth a melon.
      for (const n of W.npcs.values()) if (n.kind === NPC.THIEF && n.st === NS.STORM && n.bag) offer(Math.hypot(n.x - at.x, n.z - at.z) * 0.7, 'throw', TARGET.NPC, n.id, n.x + (n.vx || 0) * 0.4, 0.8, n.z + (n.vz || 0) * 0.4);
    }
    for (const j of W.jobs ?? []) if (j.k === 'van') offer(Math.hypot(j.x - at.x, j.z - at.z) * 0.8, 'place', TARGET.VAN, j.id, j.x, 0, j.z);
    if (box)
      for (const p of W.pallets) {
        const s = layout.pallets[p.i], most = s && has(W, 'pallets', Math.max(0, s.team)) ? TUNE.pallet.big : TUNE.pallet.stack;
        if (s && p.stack.length < most) offer(Math.hypot(s.x - at.x, s.z - at.z) + 0.3, 'place', TARGET.PALLET, p.i, s.x, 0.2, s.z);
      }
    for (const k of W.carts.values()) if (fits(k, box)) offer(Math.hypot(k.x - at.x, k.z - at.z) + 0.2, 'place', TARGET.CARTLOAD, k.id, k.x + (k.vx || 0) * 0.4, 0.7, k.z + (k.vz || 0) * 0.4, 0.9);
  }
  // Colleagues with empty hands. They are led a little when they run.
  for (const p of W.clerks.values()) {
    if (p.id === c.id || p.hold || !(isFree(p.st) || p.st === CS.RIDE) || (box && p.fx & FX.HEN) || ((p.team ?? 0) !== (c.team ?? 0))) continue;
    const x = p.x + (p.vx || 0) * 0.35, z = p.z + (p.vz || 0) * 0.35;
    offer(Math.hypot(x - at.x, z - at.z) + 0.1, 'give', TARGET.CLERK, p.id, x, 1.1, z, 1.7);
  }
  if (!best) return { ...at, y: 0, ok: false, snap: null };
  return { x: best.x, z: best.z, y: best.y, ok: true, snap: best };
}
void [GOOD, GOODS];
