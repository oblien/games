// Pies and Royal Crates on their marks. w.pickups = [{ id, k: 'pie'|'crate', x, z, on, back }], public in shared.pickups.
import { CFG } from '../config.js';
import { CRATE_SPECIALS, HERO } from '../data/heroes.js';
import { emit, heal } from '../sim/combat.js';

export function placePickups(w, { pies = true, crates = true } = {}) {
  const row = (k) => (p) => ({ k, x: p.x, z: p.z, on: true, back: 0 });
  w.pickups = [...(pies ? w.map.pies.map(row('pie')) : []), ...(crates ? w.map.crates.map(row('crate')) : [])].map((p, id) => ({ id, ...p }));
}
/** A random special of somebody else. */
export function lend(w, a) {
  a.lent = w.rng.pick(CRATE_SPECIALS.filter((id) => id !== HERO[a.hero].special.id));
  a.coolAt = Math.min(a.coolAt, w.time); // ready at once, and the own special waits behind it
  return a.lent;
}
export function stepPickups(w) {
  for (const p of w.pickups) {
    if (!p.on) {
      if (w.time >= p.back) p.on = true;
      continue;
    }
    const pie = p.k === 'pie', reach = pie ? CFG.PIE.REACH : CFG.CRATE.REACH;
    if (p.x > w.map.bounds.x1 || (w.map.segment && Math.abs(p.x) > w.map.bounds.x1 - w.map.segment * w.cut)) continue;
    for (const a of w.archers) {
      if (!a.alive || a.out || a.y > 1 || (a.x - p.x) ** 2 + (a.z - p.z) ** 2 > reach * reach) continue;
      if (pie ? a.hp >= w.rules.hp : a.lent) continue;
      p.on = false;
      p.back = Math.round(w.time + (pie ? CFG.PIE.BACK : CFG.CRATE.BACK) * 1000);
      if (pie) heal(w, a, CFG.PIE.HEAL);
      emit(w, 'take', { i: a.slot, k: p.k, ...(pie ? {} : { s: lend(w, a) }) });
      break;
    }
  }
}
/** For the checkpoint: when each one comes back, 0 when it lies there. */
export const savePickups = (w) => w.pickups.map((p) => (p.on ? 0 : p.back));
export function loadPickups(w, list, options) {
  placePickups(w, options);
  w.pickups.forEach((p, i) => list?.[i] && ((p.on = false), (p.back = list[i])));
}
