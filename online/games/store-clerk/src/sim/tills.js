// The till machine: a belt, a red line, and a shopper who forgot something.
import { ACT, isFree, NS, CS } from '../protocol.js';
import { charge, giveNpc } from '../life/index.js';
import { TUNE } from '../data/tune.js';
import { fact } from './emit.js';
import { clerkOf, dist, has, mem, modOf, npcOf } from './state.js';
import { act } from './people.js';
import { addItem } from './items.js';

const T = TUNE.till;
/** Metres from a point to the counter of a till, 0 on top of it */
export const tillGap = (S, i, x, z) => {
  const s = S.layout.tills[i];
  return Math.hypot(Math.max(0, Math.abs(x - s.x) - s.w / 2), Math.max(0, Math.abs(z - s.z) - s.d / 2));
};
/** Seconds one item needs on its own */
export const scanTime = (S, clerk) => (clerk ? modOf(S, clerk).scan ?? T.item : T.item);

export function stepTills(S, dt) {
  const manned = new Set();
  for (const t of S.tills) {
    const spot = S.layout.tills[t.i];
    // Whoever stood there first keeps the till. A till never serves two and nobody serves two tills.
    const ok = (c) => c && isFree(c.st) && !c.hold && dist(c, spot.clerk) < T.reach && !manned.has(c.id);
    const old = t.cashier >= 0 ? clerkOf(S, t.cashier) : null;
    t.cashier = ok(old) ? old.id : S.clerks.filter(ok).sort((a, b) => dist(a, spot.clerk) - dist(b, spot.clerk))[0]?.id ?? -1;
    if (t.cashier >= 0) manned.add(t.cashier);
    if (t.npc < 0) continue;
    const npc = npcOf(S, t.npc);
    if (!npc) {
      clearTill(t);
      continue;
    }
    // Somebody carried or shoved the customer away: the belt waits.
    if (npc.st === NS.CARRIED || npc.st === NS.FLY || dist(npc, spot.head) > 2.6) continue;
    if (t.need) {
      t.waited = (t.waited ?? 0) + dt;
      if (t.waited > 12) finish(S, t, npc);
      continue;
    }
    if (t.cashier < 0) continue;
    if (!t.left) {
      if ((t.wants ?? -1) >= 0) forgot(S, t, npc);
      else finish(S, t, npc);
      continue;
    }
    t.p += dt / scanTime(S, clerkOf(S, t.cashier));
    if (t.p >= 1) scanned(S, t, 0);
  }
}
export function clearTill(t) {
  Object.assign(t, { npc: -1, left: 0, cur: 0, p: 0, need: 0, wants: -1, goods: [], waited: 0, misses: 0, beeps: 0, row: 0 });
}
function forgot(S, t, npc) {
  t.need = t.wants + 1;
  t.waited = 0;
  fact(S, 'forgot', { till: t.i, npc: npc.id, t: t.wants, x: npc.x, z: npc.z });
}
/** One item crossed the scanner. q: 0 slow, 1 good, 2 perfect. late: seconds since it crossed the red line, they count for the next item */
export function scanned(S, t, q, late = 0) {
  const spot = S.layout.tills[t.i], c = clerkOf(S, t.cashier), time = scanTime(S, c);
  t.row = q === 2 ? (t.row ?? 0) + 1 : q === 1 ? t.row ?? 0 : 0;
  t.beeps = (t.beeps ?? 0) + (q === 2 ? 1 : 0);
  t.left = Math.max(0, t.left - 1);
  t.n = (t.n + 1) & 7;
  t.at = S.t;
  t.p = Math.min(0.3, Math.max(0, late / time));
  const good = t.goods?.shift() ?? -1;
  t.cur = (t.goods?.[0] ?? -1) + 1;
  if (!t.left) t.p = 0;
  if (c) act(c, ACT.SCAN, 0.22);
  fact(S, 'scan', { till: t.i, by: t.cashier, q, n: t.row, t: good, x: spot.x, z: spot.z });
}
function finish(S, t, npc) {
  const by = t.cashier, beeps = t.beeps ?? 0;
  charge(S, t, npc, { by, beeps });
  if (t.npc === npc.id) clearTill(t);
  else t.need = 0;
}

/** GRAB at the red line. n: the item the cashier saw (0 to 7), q: 0 to 2 as judged on their own screen. */
export function tapScan(S, c, i, n, q) {
  const t = S.tills[i];
  if (!t || t.cashier !== c.id || !t.left) return false;
  q = Math.max(0, Math.min(2, q | 0));
  const time = scanTime(S, c), seconds = t.p * time;
  if (n === ((t.n + 7) & 7) && q > 0) {
    // Their tap was in time, but the item had gone through on its own meanwhile. The beep counts, and the time comes back.
    if (S.t - (t.at ?? 0) > 500 || t.lastTap === n) return false;
    t.lastTap = n;
    if (q === 2) (t.beeps = (t.beeps ?? 0) + 1), (t.row = (t.row ?? 0) + 1);
    t.p = Math.min(0.45, t.p + 0.4);
    fact(S, 'scan', { till: i, by: c.id, q, n: t.row ?? 0, t: -1, x: S.layout.tills[i].x, z: S.layout.tills[i].z });
    return true;
  }
  if (n !== t.n) return false;
  if (!q) {
    t.row = 0;
    t.misses = (t.misses ?? 0) + 1;
    // The turbo belt does not forgive: two misses and the goods take off.
    if (t.misses >= 2 && has(S, 'belt', S.layout.tills[i].team) && t.goods?.length) {
      t.misses = 0;
      const good = t.goods.shift(), spot = S.layout.tills[i];
      t.left--;
      t.n = (t.n + 1) & 7;
      t.cur = (t.goods[0] ?? -1) + 1;
      t.p = 0;
      addItem(S, { t: good, by: c.id, x: spot.x + spot.dir * 1.2, y: 1.2, z: spot.z, vx: spot.dir * 6, vy: 3, vz: S.rng.range(-3, 3) });
      fact(S, 'throw', { by: c.id, t: good, x: spot.x, z: spot.z, yaw: (spot.dir * Math.PI) / 2, w: 0.5 });
      if (!t.need && (t.wants ?? -1) < 0) t.wants = good;
    }
    return true;
  }
  if (seconds < Math.min(T.fastest, time * 0.34)) return false;
  t.misses = 0;
  scanned(S, t, q, Math.max(0, seconds - time * (T.line / T.item)));
  return true;
}
/** The forgotten thing arrives: brought, thrown or caught at the till. @returns {boolean} taken */
export function feedTill(S, t, good, by) {
  const npc = npcOf(S, t.npc);
  if (!npc || t.need !== good + 1) return false;
  const spot = S.layout.tills[t.i], waited = t.waited ?? 0;
  giveNpc(S, npc, good, by); // life thanks for it, the belt still has to scan it
  t.need = 0;
  t.wants = -1;
  t.waited = 0;
  t.goods = [good];
  t.left = 1;
  t.cur = good + 1;
  t.p = 0;
  fact(S, 'give', { by, npc: npc.id, t: good, x: spot.x, z: spot.z, till: t.i, wait: waited });
  return true;
}
/** The first in the line puts the goods on the belt. Called by life. need: product this shopper forgot, or -1. */
export function startScan(S, till, npc, goods, need = -1) {
  clearTill(till);
  Object.assign(till, { npc: npc.id, left: goods.length, cur: (goods[0] ?? -1) + 1, goods: goods.slice(), wants: need });
}
void [CS, mem];
