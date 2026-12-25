// The Break Room is a playground: boxes never run out, and the bin counts who scores.
import { PHASE } from '../protocol.js';
import { THING, isGood } from '../data/goods.js';
import { TUNE } from '../data/tune.js';
import { fact } from '../sim/emit.js';
import { GOOD } from '../data/goods.js';

/** Something landed: was it in the bin? */
export function scoreBin(S, item, by) {
  const bin = S.layout.props.find((p) => p.kind === 'bin');
  if (!bin || Math.hypot(item.x - bin.x, item.z - bin.z) > 1.15 || item.t === THING.MOP) return false;
  const P = (S.life.bin ??= { by: -1, n: 0, score: {} });
  P.n = by >= 0 && P.by === by ? P.n + 1 : 1;
  P.by = by;
  if (by >= 0) P.score[by] = (P.score[by] ?? 0) + 1;
  fact(S, 'swish', { by, t: item.t, n: 1, rack: -1, x: bin.x, z: bin.z, dist: 3 + P.n });
  return true;
}
/** Refill the pile, and put goods back on the one shelf, so there is always something to throw. */
export function breakThings(S) {
  if ((S.round.phase !== PHASE.BREAK && S.round.phase !== PHASE.VOTE) || S.layout.theme !== 'break') return;
  const L = S.life;
  if (S.t - (L.pileAt ?? 0) < 2500) return;
  L.pileAt = S.t;
  const boxes = S.items.filter((i) => i.t === THING.BOX).length + S.pallets.reduce((n, p) => n + p.stack.length, 0);
  const p = S.pallets.slice().sort((a, b) => a.stack.length - b.stack.length)[0];
  if (p && boxes < 12 && p.stack.length < TUNE.pallet.stack) p.stack.push([GOOD.cereal, GOOD.tp, GOOD.soda, GOOD.chips][S.rng.int(0, 3)]);
  for (const r of S.racks) if (Math.abs(r.tilt) < 5 && S.rng.chance(0.5)) {
    const k = r.slots.indexOf(0);
    if (k >= 0) r.slots[k] = S.layout.racks[r.i].good + 1;
  }
}
void isGood;
