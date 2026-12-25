// CONTENT. Contests on the threshing floor, one file each:
//   { id, enter(g, c), go(g, c), step(g, c, dt), press(g, c, b, verb, data) -> boolean, score(g, c) -> number per house, hero(g, c, house) -> body, exit(g, c), bot(g, c, b, mind, L, dt) }
// c is m.contest, public and JSON: { id, phase: 'title'|'play'|'end', t0, data, run, rank, pay, done? }. data is for the screens (docs/notes/content.md), run is what a new host needs.
import { CLOCK, STARS } from '../../data/rules.js';
import { PAR } from '../../data/contests.js';
import { bank, count, free, mode, spill } from '../acts.js';
import * as acts from '../acts.js';
import { ring } from './ring.js';
import { stone } from './stone.js';
import { shear } from './shear.js';
import { cheese } from './cheese.js';

export const CONTEST_RULES = { ring, stone, shear, cheese };
const putDown = acts.putDown ?? ((g, b) => spill(g, b));

/** Equal results share what their places are worth together. @returns {number[]} stars by house */
export function payFor(score, table) {
  const order = score.map((s, h) => [s, h]).sort((a, b) => b[0] - a[0]), pay = score.map(() => 0);
  for (let i = 0; i < order.length; ) {
    let j = i;
    while (j + 1 < order.length && Math.abs(order[j + 1][0] - order[i][0]) < 1e-6) j++;
    const share = Math.ceil(table.slice(i, j + 1).reduce((n, v) => n + (v ?? 0), 0) / (j - i + 1));
    for (; i <= j; i++) pay[order[i][1]] = share;
  }
  return pay;
}
/** The horn: order of the houses, stars, faces */
function settle(g) {
  const { m } = g, c = m.contest, rule = CONTEST_RULES[c.id], score = rule.score(g, c), { floor } = g.ground.map;
  Object.assign(c, { phase: 'end', t0: Math.round(g.now), rank: score.map((_, h) => h).sort((a, b) => score[b] - score[a]) });
  if (m.houses === 1) {
    c.won = score[0] >= (PAR[c.id] ?? 0.5);
    c.pay = [c.won ? STARS.contest[0][0] : STARS.contest[0][2]];
    g.bonus = c.won;
  } else c.pay = payFor(score, STARS.contest[m.houses === 2 ? 1 : 0]);
  const top = Math.max(...c.pay);
  c.pay.forEach((n, h) => {
    const hero = rule.hero(g, c, h) ?? null;
    bank(g, h, n, 'contest', hero?.x ?? floor.x, hero?.z ?? floor.z, hero);
    for (const b of m.bodies) if (b.house === h) {
      count(b, 'contests', b === hero ? n : Math.ceil(n / 2));
      if (free(b) || b.mode === 'shear' || b.mode === 'swing') mode(g, b, n === top && (m.houses > 1 || c.won) ? 'cheer' : 'sulk', CLOCK.contestEndMs - 300);
    }
  });
  g.emit('contest', { what: 'end', id: c.id, rank: c.rank, pay: c.pay, ...(m.houses === 1 ? { won: c.won } : {}) });
}
/** Segment `contest`: 2 s title, at most 11 s play, 3 s end. A contest that is decided early ends early. */
export const CONTEST_SEGMENT = {
  enter(g, row) {
    const { m } = g, id = CONTEST_RULES[row.contest] ? row.contest : 'ring';
    for (const b of m.bodies) {
      putDown(g, b, true);
      if (b.mode === 'lifted' || b.mode !== 'go') mode(g, b, 'go', 0);
      Object.assign(b, { up: 0, vx: 0, vz: 0, vy: 0, safeAt: 0, input: { x: 0, z: 0, hold: 0 } });
    }
    g.bonus = false;
    const c = (m.contest = { id, phase: 'title', t0: Math.round(g.now), data: {}, run: {}, rank: null, pay: null });
    CONTEST_RULES[id].enter(g, c);
    g.emit('contest', { what: 'title', id });
  },
  step(g, dt) {
    const c = g.m.contest, rule = CONTEST_RULES[c?.id];
    if (!rule) return;
    if (c.phase === 'title') {
      // Everybody waits at his place for the horn
      for (const b of g.m.bodies) if (free(b) || b.mode === 'swing') {
        b.mode = 'swing';
        b.until = c.t0 + CLOCK.contestTitleMs;
        b.prog = 0;
        b.vx = b.vz = 0;
      }
      if (g.now - c.t0 < CLOCK.contestTitleMs) return;
      for (const b of g.m.bodies) if (b.mode === 'swing') mode(g, b, 'go', 0);
      Object.assign(c, { phase: 'play', t0: Math.round(g.now) });
      rule.go(g, c);
      g.emit('contest', { what: 'go', id: c.id });
    }
    if (c.phase !== 'play') return;
    rule.step(g, c, dt);
    if (c.done || g.now - c.t0 >= CLOCK.contestPlayMs) {
      settle(g);
      g.m.t1 = Math.round(Math.min(g.m.t1, g.now + CLOCK.contestEndMs));
    }
  },
  exit(g) {
    const { m } = g, c = m.contest;
    if (!c) return;
    if (c.phase !== 'end') settle(g);
    CONTEST_RULES[c.id].exit(g, c);
    for (const b of m.bodies) if (b.mode === 'swing' || b.mode === 'serve' || b.mode === 'shear') mode(g, b, 'go', 0);
    m.contest = null;
  },
};
export function contestPress(g, b, verb, data) {
  const c = g.m.contest;
  if (!c) return false;
  if (c.phase !== 'play') return true;
  return CONTEST_RULES[c.id].press(g, c, b, verb, data);
}
