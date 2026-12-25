// CORE. Winter: fires burn down, flocks eat, wolves come in three waves. Whatever stands in the fold at dawn counts double.
import { SPAN } from '../../data/seasons.js';
import { burnMs } from '../goods.js';
import { dismissWolves } from '../beasts.js';
import { flockIn } from '../score.js';
import { hop } from '../flock.js';
import { cue } from './common.js';

/** Even a lazy house finds this much hay under the roof */
const LEAST_HAY = 4;

function burn(g, home, p) {
  if (!home.fire || g.now < home.fireAt) return;
  home.fire--;
  home.fireAt = Math.round(g.now + burnMs(g));
  g.emit('fire', { p, logs: home.fire });
}
/** One bundle feeds five animals for twelve seconds. Nothing left for six seconds: every two seconds a sheep moves to the neighbour. */
function feed(g, home, p, dt) {
  const { m, now, ground } = g, herd = flockIn(g, p);
  if (!herd.length) return void (m.hungry[p] = 0);
  m.eat[p] += (dt * 1000 * herd.length) / 5 / SPAN.feed;
  if (m.eat[p] >= 1 && home.stack > 0) {
    home.stack--;
    m.eat[p] = 0;
  }
  if (home.stack > 0) return void (m.hungry[p] = 0);
  m.hungry[p] += dt * 1000;
  if (m.hungry[p] < SPAN.hungry) return;
  let to = -1, near = Infinity;
  m.homes.forEach((h, q) => {
    const d = q !== p && h.stack > 0 && !h.dark && h.house >= 0 ? Math.hypot(ground.map.homes[q].gate.x - ground.map.homes[p].gate.x, ground.map.homes[q].gate.z - ground.map.homes[p].gate.z) : Infinity;
    if (d < near) (near = d), (to = q);
  });
  const a = to < 0 ? null : herd.find((x) => x.mode !== 'sleep' && x.kind !== 'bato');
  if (!a) return;
  m.hungry[p] -= SPAN.hungryHop;
  Object.assign(a, { goal: to, goalUntil: now + 45000, hungry: true, last: -1 });
  hop(g, a, p);
  Object.assign(a, { goal: to, hungry: true });
  g.emit('call', { id: 'hungry', h: home.house });
}
export const winter = {
  enter(g) {
    const { m } = g;
    m.homes.forEach((h) => {
      if (h.house < 0 || h.dark) return;
      h.fire = SPAN.startLogs;
      h.fireAt = Math.round(g.now + burnMs(g));
      h.pile += SPAN.startPile;
      h.stack = Math.max(h.stack, LEAST_HAY);
    });
    m.eat = [0, 0, 0];
    m.hungry = [0, 0, 0];
  },
  cue,
  step(g, dt) {
    g.m.homes.forEach((home, p) => {
      if (home.house < 0 || home.dark) return;
      burn(g, home, p);
      feed(g, home, p, dt);
    });
  },
  bell(g) {
    dismissWolves(g);
    for (const a of g.m.animals) if (a.mode === 'sleep') Object.assign(a, { mode: 'graze', until: g.now + 1500 });
  },
};
