// A blade of the crew meets a tuft on the host: damage, bales, NEEDS POWER.
import { GARDEN } from '../../content-garden.js';
import { BALE_GRASS } from '../../content.js';
import { clippings, emit } from '../world.js';
import { chew, damage, toughness, hitsLeft } from './grass.js';
import { fall } from './beds.js';

export const hard = (w) => (GARDEN.hard[w.opts.hard] ?? GARDEN.hard.proper).hits;
export const strength = (w, m) => damage(w.m.crew.level[0], m.frenzy > 0);

/** @returns {number} like chew(): 0 nothing, 1 it fell into the pack of m, 2 it stands */
export function harvest(w, m, i, power = strength(w, m)) {
  const { lawn, arena } = w, hits = toughness(arena, i, hard(w)), what = chew(lawn, i, w.t, power, hits);
  if (what === 1) {
    fall(w, i, m.slot);
    m.stat.cut++;
    m.tint = BALE_GRASS + arena.grass[i] - 1;
    clippings(w, m, 1, GARDEN.clippings);
  } else if (what === 2 && w.t >= (m.toughAt ?? 0) && hitsLeft(lawn, i, power, hits) > GARDEN.needsPower) {
    m.toughAt = w.t + GARDEN.toughEvery;
    emit(w, 'tough', { slot: m.slot, x: lawn.x(i), z: lawn.z(i), bed: arena.bed[i] });
  }
  return what;
}
