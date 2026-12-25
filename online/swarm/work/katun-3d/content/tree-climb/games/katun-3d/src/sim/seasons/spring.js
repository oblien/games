// CORE. Spring: everything stands loose on the commons, lambs drop out of ewes, then the brook comes.
import { FLOCK } from '../../data/rules.js';
import { lamb } from '../state.js';
import { toFold } from '../flock.js';
import { cue } from './common.js';

function born(g) {
  const { m, rng } = g, limit = FLOCK.lambs[m.houses === 2 ? 1 : 0], n = m.animals.filter((a) => a.kind === 'lamb').length;
  if (n >= limit) return;
  const mothers = m.animals.filter((a) => a.kind === 'ewe' && ['graze', 'walk', 'follow', 'flee', 'stare'].includes(a.mode) && !m.animals.some((l) => l.kind === 'lamb' && Math.hypot(l.x - a.x, l.z - a.z) < 1.5));
  const id = [0, 1, 2, 3, 4, 5].find((i) => !m.animals.some((a) => a.id === 20 + i));
  if (!mothers.length || id === undefined) return;
  const ewe = rng.pick(mothers), a = Object.assign(lamb(id), { x: ewe.x, z: ewe.z, yaw: ewe.yaw + 3.1, mode: 'hop', up: 0.6, vx: -Math.sin(ewe.yaw) * 1.6, vz: -Math.cos(ewe.yaw) * 1.6, vy: 3.2, until: g.now + 3000 });
  m.animals.push(a);
  g.emit('born', { a: a.id, x: Math.round(a.x * 100) / 100, z: Math.round(a.z * 100) / 100 });
}
export const spring = {
  enter(g) {
    const { m } = g;
    for (const h of m.homes) h.open = h.house >= 0;
    // Grandpa Joko does not play, but he has four tempting ewes behind a closed gate.
    const joko = m.homes.findIndex((h) => h.house < 0);
    if (joko >= 0 && m.mode !== 'thieves') m.animals.filter((a) => a.kind === 'ewe').slice(-4).forEach((a) => toFold(g, a, joko));
  },
  cue(g, row) {
    if (row.id === 'lambs') {
      for (let i = 0; i < (g.m.houses === 2 ? 2 : row.n); i++) born(g);
      g.emit('call', { id: 'lambs' });
    } else cue(g, row);
  },
  step() {},
  bell() {},
};
