// When a bot uses its skill or ultimate: only when it changes something. One roll per situation, so "75 %" means three of four chances. Owner: powers.
import { ARENAS } from '../../data/arenas.js';
import { heroOf } from '../../data/heroes.js';
import { ULT } from '../../data/tuning.js';
import { STATUS, attackZ, yawOf } from '../../protocol.js';
import { ballOf, clamp, goalOf, mainBall } from '../state.js';
import { foesIn, ready } from './common.js';
import { landing } from './zones.js';

const near = (w, b, r, keepers = false) => foesIn(w, b.team, b.x, b.z, r, keepers).filter(({ o }) => ready(o));
const closest = (list, x, z) => list.reduce((m, { o }) => Math.min(m, Math.hypot(o.x - x, o.z - z)), 99);
/** Smallest distance of rivals to a straight way. */
function clearance(list, x, z, dx, dz, long) {
  let m = 99;
  for (const { o } of list) { const t = clamp((o.x - x) * dx + (o.z - z) * dz, 0, long); m = Math.min(m, Math.hypot(o.x - x - dx * t, o.z - z - dz * t)); }
  return m;
}
const TURNS = [0, 0.5, -0.5, 1, -1, 1.55, -1.55];
/** Best way out for the carrier: towards the goal, past the rivals, not into a wall. */
function wayOut(w, b, long, jump) {
  const goal = goalOf(w, b.team), home = yawOf(goal.x - b.x, goal.z - b.z), list = foesIn(w, b.team, b.x, b.z, long + 5, false);
  let best = null, score = -1e9;
  for (const t of TURNS) {
    const a = home + t, dx = Math.sin(a), dz = Math.cos(a), x = b.x + dx * long, z = b.z + dz * long, end = landing(x, z, w.arena, 0.9);
    const lost = Math.hypot(end.x - x, end.z - z), free = jump ? closest(list, end.x, end.z) : clearance(list, b.x, b.z, dx, dz, long);
    const s = Math.min(3.5, free) * 1.2 - Math.abs(t) * 1.3 - lost * 1.5;
    if (free > (jump ? 1.7 : 1.05) && s > score) { score = s; best = a; }
  }
  return best;
}
const ballAt = (o, t) => ({ x: o.x + o.vx * t, z: o.z + o.vz * t });
const go = (kind, why, a, d = 1) => ({ kind, why, a, d });
/** Loose ball that a rival reaches first, but not with this skill. */
function race(w, b, ball, from, to, t) {
  if (ball.owner >= 0 || ball.y > 1.6 || Math.hypot(ball.vx, ball.vz) > 12) return null;
  const at = ballAt(ball, t), d = Math.hypot(at.x - b.x, at.z - b.z);
  if (d < from || d > to) return null;
  const foe = closest(foesIn(w, b.team, at.x, at.z, 12, false).filter(({ o }) => ready(o)), at.x, at.z);
  return foe < d + 1.5 && foe > 0.9 ? { at, d } : null;
}

const SKILL = {
  kira(w, b, own, ball) {
    if (own) { if (closest(near(w, b, 2.9), b.x, b.z) < 2.9) { const a = wayOut(w, b, 7.5, false); if (a !== null) return go('skill', 'out', a); } return null; }
    const r = race(w, b, ball, 4.5, 8.5, 0.5);
    return r && go('skill', 'race', yawOf(r.at.x - b.x, r.at.z - b.z));
  },
  nova(w, b, own, ball) {
    if (own) { if (closest(near(w, b, 2.6), b.x, b.z) < 2.6) { const a = wayOut(w, b, 5.5, true); if (a !== null) return go('skill', 'out', a); } return null; }
    const c = w.bodies[ball.owner];
    if (c && c.team !== b.team && !c.keeper && ready(c)) { const at = ballAt(ball, 0.25), d = Math.hypot(at.x - b.x, at.z - b.z); return d > 1.9 && d < 6.3 ? go('skill', 'rob' + c.slot, yawOf(at.x - b.x, at.z - b.z), d / 5.5) : null; }
    const r = race(w, b, ball, 2.6, 6, 0.1);
    return r && go('skill', 'race', yawOf(r.at.x - b.x, r.at.z - b.z), r.d / 5.5);
  },
  zane(w, b, own, ball) {
    const goal = goalOf(w, b.team);
    if (own) return Math.hypot(goal.x - b.x, goal.z - b.z) > 13 && near(w, b, 4.5).length ? go('skill', 'run', wayOut(w, b, 6, false) ?? yawOf(goal.x - b.x, goal.z - b.z)) : null;
    const c = w.bodies[ball.owner];
    if (c && c.team !== b.team && !c.keeper && ready(c) && c.y < 0.3) { const at = ballAt(ball, 0.35), d = Math.hypot(at.x - b.x, at.z - b.z); return d > 2.2 && d < 11 ? go('skill', 'hunt' + c.slot, yawOf(at.x - b.x, at.z - b.z)) : null; }
    const r = race(w, b, ball, 5, 13, 0.6);
    return r && go('skill', 'race', yawOf(r.at.x - b.x, r.at.z - b.z));
  },
  brax(w, b, own, ball) {
    // A wall between a rival who comes with the ball and the own goal, or to shake off a chaser.
    const c = w.bodies[ball.owner], home = goalOf(w, 1 - b.team);
    if (c && c.team !== b.team && !c.keeper && ready(c)) { const d = Math.hypot(c.x - b.x, c.z - b.z); return d > 3 && d < 8 && Math.hypot(c.x - home.x, c.z - home.z) < 20 ? go('skill', 'wall' + c.slot, yawOf(c.x - b.x, c.z - b.z)) : null; }
    if (own) { const c2 = near(w, b, 3.4)[0]?.o; return c2 ? go('skill', 'out', yawOf(c2.x - b.x, c2.z - b.z)) : null; }
    return null;
  },
  pip(w, b, own) {
    if (!own) return null;
    const goal = goalOf(w, b.team);
    return near(w, b, 4.2).length ? go('skill', 'trick', yawOf(goal.x - b.x, goal.z - b.z)) : null;
  },
  ayla(w, b, own, ball) {
    const goal = goalOf(w, b.team), dist = Math.hypot(goal.x - b.x, goal.z - b.z);
    if (own && dist < 19) return go('skill', 'dunk', yawOf(goal.x - b.x, goal.z - b.z), 0.9);
    const c = near(w, b, 4)[0]?.o;
    return c && ball.owner === c.slot ? go('skill', 'lift' + c.slot, yawOf(c.x + c.vx * 0.3 - b.x, c.z + c.vz * 0.3 - b.z), Math.hypot(c.x - b.x, c.z - b.z) / 3.5) : null;
  },
  warden(w, b, own, ball) {
    if (own) return null;
    const c = w.bodies[ball.owner], out = attackZ(b.team);
    if (c && (c.team === b.team || !ready(c))) return null;
    const d0 = Math.hypot(ball.x - b.x, ball.z - b.z), at = ballAt(ball, 0.2 + d0 / 26), d = Math.hypot(at.x - b.x, at.z - b.z);
    if (d < 1.8 || d > 8.4 || ball.y > 2.2 || ((at.z - b.z) / d) * out < 0.15) return null;
    if (!c && (Math.hypot(ball.vx, ball.vz) > 16 || closest(foesIn(w, b.team, at.x, at.z, 9, false), at.x, at.z) > d)) return null;
    return go('skill', 'fist' + ball.owner, yawOf(at.x - b.x, at.z - b.z));
  },
};
/** Distance of the ball to the goal this team defends. */
const danger = (w, b, ball) => ARENAS[w.arena].halfL - ball.z * attackZ(1 - b.team);
const ULTIMATE = {
  kira(w, b, own, ball) {
    const foes = near(w, b, 6.4).filter(({ o }) => o.y < 0.3), c = w.bodies[ball.owner], loose = ball.owner < 0 && Math.hypot(ball.x - b.x, ball.z - b.z) < 5.5;
    const robs = c && c.team !== b.team && foes.some(({ o }) => o === c);
    return foes.length >= 2 || (robs && (danger(w, b, ball) < 18 || foes.length >= 1)) || (loose && foes.length) ? go('ult', 'freeze', b.yaw) : null;
  },
  nova(w, b, own, ball) {
    const c = w.bodies[ball.owner], theirs = c && c.team !== b.team && !c.keeper, spots = [ballAt(ball, 0.4), ...foesIn(w, b.team, b.x, b.z, 14, false).map(({ o }) => ({ x: o.x + o.vx * 0.4, z: o.z + o.vz * 0.4 }))];
    let best = null, score = own ? 2 : 1.5;
    for (const s of spots) {
      const d = Math.hypot(s.x - b.x, s.z - b.z);
      if (d > 12.5) continue;
      const v = foesIn(w, b.team, s.x, s.z, 6, false).filter(({ o }) => ready(o)).length + (!own && Math.hypot(ball.x - s.x, ball.z - s.z) < 5 ? (theirs ? 1.2 + (danger(w, b, ball) < 16 ? 0.6 : 0) : ball.owner < 0 ? 0.7 : 0) : 0);
      if (v > score) { score = v; best = s; }
    }
    return best && go('ult', 'hole', yawOf(best.x - b.x, best.z - b.z), clamp(Math.hypot(best.x - b.x, best.z - b.z) / 12, 0.1, 1));
  },
  zane(w, b, own, ball) {
    const goal = goalOf(w, b.team), dist = Math.hypot(goal.x - b.x, goal.z - b.z), c = w.bodies[ball.owner];
    return (own && dist < 25) || (c && c.team === b.team && dist < 18) ? go('ult', 'thunder', b.yaw) : null;
  },
  brax(w, b, own, ball) {
    const foes = near(w, b, 9).filter(({ o }) => o.y < 0.3), c = w.bodies[ball.owner];
    return foes.length >= 2 || (c && foes.some(({ o }) => o === c)) ? go('ult', 'slam', b.yaw) : null;
  },
  pip(w, b, own, ball) {
    return Math.hypot(ball.x - b.x, ball.z - b.z) < 5 && danger(w, b, ball) > 18 ? go('ult', 'giant', yawOf(0, attackZ(b.team))) : null;
  },
  ayla(w, b, own, ball) {
    const c = w.bodies[ball.owner];
    return own || (c && c.team === b.team) || danger(w, b, ball) < 16 ? go('ult', 'storm', b.yaw) : null;
  },
  warden(w, b, own, ball) {
    const c = w.bodies[ball.owner], d = danger(w, b, ball);
    return !own && c && c.team !== b.team && (d < 15 || (ball.charge >= 2 && d < 21)) ? go('ult', 'mitts', b.yaw) : null;
  },
};
/** Phases in which magic matters. */
const PLAYING = new Set(['play', 'golden', 'warmup']);

/** @returns {{kind:'skill'|'ult',a:number|null,d:number}|null} */
export function decide(w, b, level) {
  if (!PLAYING.has(w.phase) || b.status !== STATUS.none || b.casting || b.dash || b.slide) return null;
  const canSkill = w.time >= b.skillAt, canUlt = b.ult >= ULT.max, ball = mainBall(w), m = b.bot;
  if (!ball || (!canSkill && !canUlt) || ball.r > 0.4) return null;
  const own = !!ballOf(w, b);
  const want = (canUlt && ULTIMATE[b.hero]?.(w, b, own, ball)) || (canSkill && SKILL[b.hero]?.(w, b, own, ball)) || null;
  if (!want) { if (m.idea && w.time > (m.ideaEnd ?? 0)) m.idea = null; return null; }
  if (m.idea !== want.why || w.time > m.ideaEnd) {
    m.idea = want.why;
    m.ideaGo = w.rng.chance(level.power);
    m.ideaAt = w.time + level.notice * 1000 * w.rng.range(0.5, 1.3);
    m.ideaEnd = w.time + 2200;
  }
  if (!m.ideaGo || w.time < m.ideaAt) return null;
  m.idea = null;
  return { kind: want.kind, a: want.a, d: clamp(want.d ?? 1, 0, 1) };
}
export { heroOf };
