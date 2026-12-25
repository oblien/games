// CORE. What every season shares: the timetable's ordinary rows, the caravan, the good cousins of the last house.
import { COUSINS, MAX_BODIES, MOBA } from '../../data/rules.js';
import { arrive } from '../caravan.js';
import { spawnWolves } from '../beasts.js';
import { spill } from '../acts.js';
import { last } from '../score.js';
import { newBody } from '../state.js';

const CALLED = new Set(['brown', 'flood', 'thunder', 'rain', 'horn', 'dusk']);
/** One row of the timetable */
export function cue(g, row) {
  if (CALLED.has(row.id)) g.emit('call', { id: row.id });
  if (row.id === 'caravan') arrive(g, g.m.t0 + row.to);
  if (row.id === 'wolves') {
    spawnWolves(g, row.n, { grey: row.grey ?? 0 });
    g.emit('call', { id: row.grey ? 'grey' : 'wolves' });
  }
}
/** Moba, many hands: the last house, eight stars or more behind, gets three cousins for 25 seconds. */
export function moba(g) {
  const { m, rng } = g;
  if (m.houses < 2 || m.mode === 'thieves') return;
  const l = last(g);
  if (!l.alone || l.behind < MOBA.behind) return;
  const home = m.homes.findIndex((h) => h.house === l.house), level = m.bodies.find((b) => b.level)?.level ?? 'neighbour';
  let n = 0;
  for (; n < MOBA.cousins && m.bodies.length < MAX_BODIES; n++) {
    const id = Array.from({ length: MAX_BODIES }, (_, i) => i).find((i) => !m.bodies.some((b) => b.id === i));
    const name = rng.shuffle(COUSINS).find((c) => !m.bodies.some((b) => b.name === c)) ?? 'Cousin', at = g.ground.doorstep(home, n + 3);
    m.bodies.push(newBody({ id, name, house: l.house, home, v: rng.int(0, 5), level, ...at, temp: Math.round(g.now + MOBA.ms), bigAt: g.now + 60000 }));
  }
  if (n) g.emit('moba', { h: l.house });
}
/** Cousins with a cart leave again */
export function stepMoba(g) {
  const { m, now } = g;
  for (const b of [...m.bodies]) if (b.temp && now >= b.temp && !b.seat) {
    spill(g, b);
    m.bodies.splice(m.bodies.indexOf(b), 1);
  }
}
