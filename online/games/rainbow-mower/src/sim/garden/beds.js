// Seven beds: how much of each is mown, gates, the last tufts, tufts that grow back. Everything that changes the garden's grass goes through here.
import { BEDS, GARDEN } from '../../content-garden.js';
import { setProp } from '../arenas.js';
import { MOWN, WILD } from '../lawn.js';
import { emit } from '../world.js';

/** @typedef {{total:number[], mown:number[], open:boolean[], finished:boolean[], gates:number[], waves:object[], by:number, last:number[]}} Beds  index = bed id, 0 is unused */

export function setupBeds(w) {
  const { arena } = w, b = (w.m.beds = { total: Array(8).fill(0), mown: Array(8).fill(0), open: Array(8).fill(false), finished: Array(8).fill(false), gates: [], waves: [], by: -1, last: [] });
  b.open[1] = true;
  for (let i = 0; i < arena.N; i++) if (arena.grass[i]) b.total[arena.bed[i]]++;
  arena.props.forEach((p, k) => p.kind === 'gate' && (b.gates[p.bed] = k));
}
/** After a checkpoint: the lawn and the props are right, everything else follows from them. */
export function recount(w) {
  const { arena, lawn, m } = w, b = m.beds;
  b.mown.fill(0);
  for (let i = 0; i < arena.N; i++) if (arena.grass[i] && lawn.own[i] === MOWN) b.mown[arena.bed[i]]++;
  for (const { id } of BEDS) b.finished[id] = b.mown[id] >= b.total[id];
}
export const share = (w, bed) => w.m.beds.mown[bed] / Math.max(1, w.m.beds.total[bed]);
export const isOpen = (w, bed) => !!w.m.beds.open[bed];

/** A tuft falls. by: slot, -1 nobody */
export function fall(w, i, by = -1) {
  if (w.lawn.own[i] === MOWN) return false;
  const b = w.m.beds, bed = w.arena.bed[i];
  w.lawn.set(i, MOWN, w.t);
  b.mown[bed]++;
  b.last[bed] = i;
  if (by >= 0) b.by = by;
  return true;
}
/** A mown tuft stands again, at full height. */
export function regrow(w, i) {
  const bed = w.arena.bed[i], b = w.m.beds;
  if (w.lawn.own[i] !== MOWN || b.finished[bed]) return false;
  w.lawn.set(i, WILD, w.t);
  b.mown[bed]--;
  return true;
}
/** Everything that matches falls in a wave that starts at (x, z). */
export function pop(w, x, z, match) {
  const { lawn, arena } = w, cells = [];
  for (let i = 0; i < lawn.N; i++) if (arena.grass[i] && lawn.own[i] !== MOWN && match(i)) cells.push({ i, at: w.t + Math.hypot(lawn.x(i) - x, lawn.z(i) - z) / GARDEN.popSpeed });
  w.m.beds.waves.push(...cells);
  w.m.beds.waves.sort((a, b) => b.at - a.at); // the next one is at the end
}

/** Open gates, finish beds, run waves. @returns {boolean} true when a gate or a bed changed, so the pages should know now */
export function stepBeds(w) {
  const b = w.m.beds;
  let news = false;
  while (b.waves.length && b.waves.at(-1).at <= w.t) fall(w, b.waves.pop().i);
  for (const { id } of BEDS) {
    if (!b.open[id] || b.finished[id]) continue;
    const s = share(w, id);
    if (s >= GARDEN.gateAt && id < BEDS.length && !b.open[id + 1]) (news = true), openBed(w, id + 1);
    if (s < GARDEN.popAt || id === BEDS.length) continue; // the Prism heart falls with Old Bramble
    news = b.finished[id] = true;
    const from = b.last[id] ?? 0;
    pop(w, w.lawn.x(from), w.lawn.z(from), (i) => w.arena.bed[i] === id);
    emit(w, 'gate', { bed: 0, by: b.by });
  }
  return news;
}
/** The gate in front of a bed swings open and the crew gets extra time. */
export function openBed(w, bed) {
  const b = w.m.beds, index = b.gates[bed], hard = GARDEN.hard[w.opts.hard] ?? GARDEN.hard.proper;
  b.open[bed] = true;
  if (index !== undefined && setProp(w.arena, index, false)) emit(w, 'prop', { index, solid: 0, by: b.by });
  emit(w, 'gate', { bed, by: b.by });
  const extra = Math.min(GARDEN.perBed, GARDEN.most + hard.time - w.len);
  if (extra > 0) (w.len += extra), emit(w, 'clock', { seconds: extra });
}
