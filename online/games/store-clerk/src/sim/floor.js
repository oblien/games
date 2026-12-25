// The floor: mops, puddles that dry, and the pallets that fill up again.
import { ACT, CS, PHASE, isFree } from '../protocol.js';
import { THING, WET, isGood } from '../data/goods.js';
import { TUNE } from '../data/tune.js';
import { fact } from './emit.js';
import { has, mem, modOf, nextId, palletGoods } from './state.js';
import { canStack } from './items.js';

export function stepFloor(S, dt) {
  for (const c of S.clerks) {
    if (c.hold?.k !== THING.MOP || !(isFree(c.st) || c.st === CS.RIDE)) continue;
    const mod = modOf(S, c), reach = TUNE.mop.reach * (mod.mopR ?? 1);
    // The head of the mop is a step ahead.
    const x = c.x + Math.sin(c.yaw) * 0.35, z = c.z + Math.cos(c.yaw) * 0.35;
    let best = null, near = 9;
    for (const s of S.spills) {
      const d = Math.hypot(s.x - x, s.z - z) - s.r * 0.5;
      if (!s.dry && d < reach && d < near) (near = d), (best = s);
    }
    if (!best) continue;
    best.mop = (best.mop ?? 0) + (dt * (Math.hypot(c.vx, c.vz) > 0.8 ? TUNE.mop.moving : TUNE.mop.standing) * (mod.mop ?? 1)) / TUNE.mop.work;
    c.work = Math.min(1, best.mop);
    if (c.act === ACT.NONE || c.act === ACT.MOP) (c.act = ACT.MOP), (c.actT = 0.2);
    if (best.mop < 1) continue;
    S.spills.splice(S.spills.indexOf(best), 1);
    fact(S, 'mopped', { k: best.k, by: c.id, x: best.x, z: best.z, of: best.by ?? -1 });
    // What stays is clean, wet, and just as slippery for five seconds.
    if (best.k !== WET) S.spills.push({ id: nextId(S, 'spill'), k: WET, x: best.x, z: best.z, r: best.r, by: c.id, byT: S.t, mop: 0, dry: S.t + TUNE.mop.wet * 1000 });
  }
  if (S.spills.some((s) => s.dry && S.t > s.dry)) S.spills = S.spills.filter((s) => !(s.dry && S.t > s.dry));
}

/** A new box now and then, always the product with the fewest units. Every team has its own supply, unless they share a stockroom. */
export function stepPallets(S, dt) {
  if (S.round.phase !== PHASE.OPEN && S.round.phase !== PHASE.BREAK) return;
  const L = S.layout, teams = L.teams === 2 && L.pallets.every((p) => p.team >= 0) ? [0, 1] : [-1];
  const timer = (S.core.pallet ??= {});
  for (const team of teams) {
    const mine = S.pallets.filter((p) => team < 0 || L.pallets[p.i].team === team);
    if (!mine.length) continue;
    const T = TUNE.pallet, every = L.twist === 'shared' ? T.sharedEvery / 2 : L.teams === 2 ? T.every * 1.5 : has(S, 'pallets', Math.max(0, team)) ? T.bigEvery : T.every;
    timer[team] = (timer[team] ?? 0) + dt;
    if (timer[team] < every / Math.max(1, mine.length / 4)) continue;
    const p = mine.filter((k) => canStack(S, k)).sort((a, b) => a.stack.length - b.stack.length)[0];
    if (!p) continue; // the next box waits outside until there is room
    timer[team] = 0;
    const goods = S.round.phase === PHASE.BREAK ? palletGoods(L) : [...new Set(L.racks.filter((r) => team < 0 || r.team === team || r.team < 0).map((r) => r.good))].filter(isGood);
    if (goods.length) p.stack.push(goods.map((g) => [g, stockLeft(S, g, team)]).sort((a, b) => a[1] - b[1])[0][0]);
  }
}
/** Units per shelf of a product that a team still has, boxes included */
function stockLeft(S, good, team) {
  const ours = (spot) => team < 0 || spot.team === team || spot.team < 0, racks = S.layout.racks.filter((r) => r.good === good && ours(r));
  const units = racks.reduce((n, r) => n + S.racks[r.i].slots.filter((s) => s === good + 1).length, 0);
  const boxes = S.pallets.reduce((n, k) => n + (ours(S.layout.pallets[k.i]) ? k.stack.filter((s) => s === good).length : 0), 0) + S.items.filter((i) => i.t === THING.BOX && i.a === good).length;
  return (units + 5 * boxes) / Math.max(1, racks.length);
}
void mem;
