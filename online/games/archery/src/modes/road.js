// Rival Road: Showdown on the Aqueduct against one hero after the other, each with a twist. The number of the rival is the lobby option "rival" (0 to 7).
// People are always blue. If friends come along they fight side by side, and the rival brings company.
import { HERO } from '../data/heroes.js';
import { ROAD } from '../data/modes.js';
import { addZone } from '../sim/abilities.js';
import { pushOut } from '../sim/collide.js';
import { SPECIAL } from '../data/heroes.js';
import { dress } from '../bots/cast.js';
import { setDecree } from './decrees.js';
import { showdown } from './showdown.js';

const DECREE = { boom: 'boom', heads: 'heads', ice: 'ice', moon: 'moon' };

/** Rules of the twist, set again in every round because a fresh field knows nothing about it. */
function twist(w, kind) {
  if (DECREE[kind]) setDecree(w, DECREE[kind], true);
  if (kind === 'onehit') w.mods.oneHit = true;
  if (kind === 'fake') for (const a of w.archers) if (!a.free && a.team === 1 && a.hero === 'hawk') a.ult = 100; // Monkey Business, right away
}
export default {
  ...showdown,
  id: 'road',
  start(w, opts = {}) {
    const i = Math.max(0, Math.min(ROAD.length - 1, Math.round(opts.rival) || 0)), rival = ROAD[i], cast = w.archers.filter((a) => !a.free), people = cast.filter((a) => a.person);
    if (people.length) for (const a of cast) a.team = a.person ? 0 : 1;
    const boss = cast.find((a) => a.team === 1);
    if (boss && !boss.person) dress(boss, rival.hero);
    for (const a of cast) if (!a.person) a.level = rival.level;
    showdown.start(w, { ...opts, level: rival.level, road: { i, twist: rival.twist ?? '' } });
    // The start fills up the sides and gives doubles another hero: the rival himself must stay who he is.
    const his = w.archers.find((a) => !a.free && a.team === 1 && !a.person);
    if (his && his.hero !== rival.hero) dress(his, rival.hero);
    twist(w, rival.twist);
  },
  step(w, dt) {
    const m = w.m, round = m.round, kind = m.road.twist;
    showdown.step(w, dt);
    if (m.round !== round) twist(w, kind);
    if (kind === 'onehit' && m.phase === 'fight') (w.mods.oneHit = true), (m.onehit = 1);
    if (kind === 'brambles' && m.phase === 'fight' && w.time - m.t0 > 15000 && w.time >= (m.thorns ?? 0)) {
      // The bridge overgrows. Thorns belong to nobody and prick everybody.
      m.thorns = Math.round(w.time + 5000);
      const p = { x: w.rng.range(-6, 6), y: 0, z: w.rng.range(-2.6, 2.6) };
      pushOut(w.map, w.cut, p, 1);
      addZone(w, 'bramble', p.x, 0, p.z, 2, 9, null, { slow: SPECIAL.bramble.slow, warn: 1 });
    }
    if (w.result && !w.result.road) w.result = { ...w.result, road: { i: m.road.i, won: w.result.win === 0 ? 1 : 0 }, sub: w.result.win === 0 ? HERO[ROAD[m.road.i].hero].name + ' is bald. His hat is yours.' : HERO[ROAD[m.road.i].hero].name + ' keeps the road closed.' };
  },
  load(w, json) {
    showdown.load(w, json);
    const kind = w.m.road.twist;
    if (DECREE[kind]) setDecree(w, DECREE[kind], true);
    if (kind === 'onehit') w.mods.oneHit = true;
  },
};
