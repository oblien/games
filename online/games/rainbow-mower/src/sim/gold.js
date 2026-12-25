// Golden patches, and the timetable of Turf Rumble: gold, Rent Day, goose, Rainbow Rush. Systems, see Hooks in world.js. OWNER: core.
import { RUMBLE } from '../tune.js';
import { cellsOf } from './arenas.js';
import { GOLDEN } from './lawn.js';
import { emit, earn, live } from './world.js';
import { wakeGoose } from './goose.js';

/** True in exactly one step: the clock passes `at`. */
export const due = (w, dt, at) => w.t >= at && w.t - dt < at;

/** Announce a golden patch. It grows RUMBLE.goldWarn seconds later. One at a time. spot: one of arena.golds */
export function plantGold(w, spot, r = RUMBLE.goldRadius) {
  w.gold = { x: spot.x, z: spot.z, r, at: Math.round(w.t0 + (w.t + RUMBLE.goldWarn) * 1000) };
  w.m.gold = { at: w.t + RUMBLE.goldWarn, grown: false };
  emit(w, 'gold', { x: spot.x, z: spot.z, state: 0 });
}
/** Grows the announced patch and takes the beam away when it is gone. */
export const gold = {
  id: 'gold',
  step(w) {
    const g = w.m.gold;
    if (!w.gold || !g || w.t < g.at) return;
    const { x, z, r } = w.gold;
    if (!g.grown) {
      g.grown = true;
      for (const i of cellsOf(w.arena, { x, z, rx: r, rz: r, oval: true })) if (!w.lawn.home[i]) w.lawn.set(i, GOLDEN, w.t);
      emit(w, 'gold', { x, z, state: 1 });
    } else if (!w.lawn.count[GOLDEN]) {
      w.gold = null;
      emit(w, 'gold', { x, z, state: 2 });
    }
  },
  save: (w) => w.gold && w.m.gold && [w.gold.x, w.gold.z, w.gold.r, Math.round(w.m.gold.at * 10) / 10, w.m.gold.grown ? 1 : 0],
  load(w, data) {
    if (!Array.isArray(data) || !data.every(Number.isFinite)) return;
    const [x, z, r, at, grown] = data;
    w.gold = { x, z, r, at: Math.round(w.t0 + at * 1000) };
    w.m.gold = { at, grown: !!grown };
  },
};
export const timetable = {
  id: 'timetable',
  step(w, dt) {
    for (const at of RUMBLE.goldAt) if (due(w, dt, at - RUMBLE.goldWarn)) plantGold(w, forTheLast(w));
    for (const at of RUMBLE.rentAt)
      if (due(w, dt, at)) {
        const coins = w.mowers.map((m) => (m ? Math.round(w.lawn.share(m.value) * 100 * RUMBLE.rent) : 0));
        for (const m of live(w)) earn(w, m, coins[m.slot]);
        emit(w, 'rent', { coins });
      }
    for (const at of RUMBLE.gooseAt) if (due(w, dt, at)) wakeGoose(w);
    if (due(w, dt, w.len - RUMBLE.rushFor)) {
      w.rush = true;
      for (const m of live(w)) m.stat.late = w.lawn.share(m.value); // Last-Second Larry is measured from here
      emit(w, 'rush');
    }
  },
};
/** The spot closest to the two players in last place. */
function forTheLast(w) {
  const last = live(w).sort((a, b) => w.lawn.count[a.value] - w.lawn.count[b.value]).slice(0, 2);
  const far = (s) => last.reduce((sum, m) => sum + Math.hypot(m.x - s.x, m.z - s.z), 0);
  return [...w.arena.golds].sort((a, b) => far(a) - far(b))[0];
}
