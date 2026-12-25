// CORE. Autumn: 53 bundles stand in three meadows. Thunder, four gusts, then rain eats what still lies on the ground.
import { STARS } from '../../data/rules.js';
import { newMown } from '../state.js';
import { bank, removeItem } from '../acts.js';
import { bundles, tallest } from '../score.js';
import { cue } from './common.js';

export const autumn = {
  enter(g) {
    g.m.mown = newMown();
    g.m.swath = [0, 0, 0];
    g.waved = false;
  },
  cue(g, row) {
    cue(g, row);
  },
  step(g, dt) {
    const { m, el, rng } = g;
    // The wave in the grass is the warning, one call for each.
    if (el.wave >= 0 && !g.waved) g.emit('call', { id: 'gust' });
    g.waved = el.wave >= 0;
    if (el.rain < 0.5) return;
    const loose = m.items.filter((i) => i.kind === 'hay' && i.up < 0.2), left = Math.max(0.5, (m.t1 - g.now) / 1000 - 0.5);
    if (loose.length && rng.chance(Math.min(1, (loose.length / left) * dt))) removeItem(g, rng.pick(loose));
  },
  bell(g) {
    const { m, ground } = g, top = tallest(g);
    for (const i of m.items.filter((o) => o.kind === 'hay')) removeItem(g, i);
    m.mown = null;
    // sim.js adds this to the count of the folds
    g.stacks = m.houseList.map((_, h) => (h < m.houses && m.mode !== 'thieves' ? bundles(g, h) * STARS.bundle : 0));
    g.stacks.forEach((n, h) => {
      const p = m.homes.findIndex((x) => x.house === h), at = ground.map.homes[Math.max(0, p)].stack;
      if (n) bank(g, h, n, 'stack', at.x, at.z);
      if (n && top.includes(h)) {
        bank(g, h, STARS.tallest, 'stack', at.x, at.z);
        g.stacks[h] += STARS.tallest;
      }
    });
  },
};
