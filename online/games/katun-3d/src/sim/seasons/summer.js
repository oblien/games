// CORE. Summer: clover, milk, cheese and a bear. At dusk the flocks trot home by themselves and wolves look at what is left.
import { spawnBear, spawnWolves } from '../beasts.js';
import { toFold } from '../flock.js';
import { cue } from './common.js';

/** Collared sheep know the way home */
function dusk(g) {
  const { m, ground } = g;
  for (const a of m.animals) {
    a.full = false;
    a.fill = 0;
    if (!a.collar || a.kind === 'bato') continue;
    let near = Infinity;
    m.homes.forEach((h, p) => {
      const d = h.house === a.collar - 1 && !h.dark ? Math.hypot(ground.map.homes[p].gate.x - a.x, ground.map.homes[p].gate.z - a.z) : Infinity;
      if (d < near) (near = d), (a.goal = p);
    });
    a.goalUntil = m.t1 + 1000;
  }
}
export const summer = {
  enter(g) {
    const { m } = g;
    // The shepherds open all gates in the morning, otherwise the flocks would stand in front of the clover and starve.
    m.homes.forEach((h, p) => {
      if (h.house >= 0 && !h.open && !h.dark) {
        h.open = true;
        g.emit('gate', { p, open: true });
      }
    });
    for (const a of m.animals) Object.assign(a, { full: false, fill: a.id % 5 * 300, fed: false });
    // A short year that starts here: everybody owns four ewes already.
    if (!m.counted) m.animals.filter((a) => a.kind === 'ewe').forEach((a, i) => {
      const own = m.homes.map((h, p) => p).filter((p) => m.homes[p].house >= 0);
      if (i >= own.length * 4) return;
      toFold(g, a, own[i % own.length]);
      a.collar = m.homes[own[i % own.length]].house + 1;
    });
    g.fat = false;
  },
  cue(g, row) {
    if (row.id === 'bear') {
      spawnBear(g);
      g.emit('call', { id: 'bear' });
    } else if (row.id === 'wolves') {
      spawnWolves(g, row.n, { wild: true });
      g.emit('call', { id: 'wolves' });
    } else {
      cue(g, row);
      if (row.id === 'dusk') dusk(g);
    }
  },
  step(g) {
    if (!g.fat && g.t > 4000 && g.t < 40000 && g.m.animals.some((a) => a.full)) {
      g.fat = true;
      g.emit('call', { id: 'clover' });
    }
  },
  bell(g) {
    for (const a of g.m.animals) a.full = false;
  },
};
