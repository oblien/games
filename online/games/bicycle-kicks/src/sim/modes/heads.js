// HEADS & VOLLEYS: everybody together against the clock, one goal, five keepers. Owned by the street package.
// Baseline: a running clock with one keeper. See DESIGN.md 3.4 and HEADS in data.js for the full mode.
import { HEADS, STRIKE } from '../../data.js';
import { attack, drop, emit, everyone, neighbour, setKeeper, setState, stepWorld } from '../world.js';

/** @type {import('./index.js').Mode} */
export const heads = {
  id: 'heads',
  start(W) { W.mode = { goals: 0, points: 0, until: 0, out: null }; W.clock = HEADS.clock; W.phase = 'live'; setKeeper(W, 0, null); setKeeper(W, 1, HEADS.ladder[0]); drop(W, 2, 0); emit(W, 'whistle', { k: 'start' }); },
  step(W, dt) {
    const S = W.mode;
    if (W.phase === 'live') W.clock = Math.max(0, W.clock - dt);
    for (const m of stepWorld(W, dt)) {
      if (m.kind === 'goal' && m.side > 0 && W.phase === 'live') {
        const kind = W.ball.launch.kind, k = W.kids[W.ball.last], air = kind in HEADS && kind !== 'clock';
        if (air) { S.goals++; S.points += STRIKE[kind].pts; W.clock += HEADS[kind]; if (k) { k.stats.goals++; k.stats.points += STRIKE[kind].pts; } emit(W, 'goal', { side: 0, by: W.ball.last, assist: 15, k: kind, pts: STRIKE[kind].pts, value: STRIKE[kind].pts, score: [S.points, 0], x: m.x, y: m.y, z: m.z }); } else emit(W, 'void', { by: W.ball.last });
        W.phase = 'goal'; S.until = W.time + 1800;
      } else if (m.kind === 'out') { W.ball.dead = true; W.ball.back = W.time + 1200; S.out = { x: m.x, z: m.z }; }
    }
    if (W.ball.dead && W.ball.back && W.time >= W.ball.back) { W.ball.back = 0; neighbour(W, S.out); }
    if (W.phase === 'goal' && W.time >= S.until) { W.phase = 'live'; for (const k of everyone(W)) setState(W, k, 'move'); drop(W, attack(0) * 3, 0); }
    if (W.phase === 'live' && W.clock <= 0) { W.phase = 'over'; S.until = W.time + 1200; emit(W, 'whistle', { k: 'end' }); }
  },
  press: () => false,
  extra: (W) => ({ taken: W.mode.goals, keeper: 0, best: 0 }),
  over: (W) => (W.phase === 'over' && W.time >= W.mode.until ? { title: W.mode.goals + ' GOALS!', win: 0, score: [W.mode.points, 0], rows: everyone(W).map((k) => ({ i: k.i, side: 0, style: k.stats.style, points: k.stats.points, goals: k.stats.goals })), awards: [] } : null),
};
