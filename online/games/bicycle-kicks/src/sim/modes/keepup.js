// B.I.K.E.: the horse game of the playground. Owned by the street package.
// Baseline: kids stand on the circle and the ball goes round once. See DESIGN.md 3.2 and KEEPUP in data.js for the full mode.
import { KEEPUP } from '../../data.js';
import { drop, emit, everyone, setKeeper, setState, stepWorld } from '../world.js';

/** @type {import('./index.js').Mode} */
export const keepup = {
  id: 'keepup',
  start(W) {
    const list = everyone(W);
    W.mode = { letters: {}, alive: list.map((k) => k.i), turn: list[0]?.i ?? 0, set: 1, until: W.time + 30000 };
    setKeeper(W, 0, null); setKeeper(W, 1, null);
    list.forEach((k, n) => { const a = (n / list.length) * Math.PI * 2; Object.assign(k, { x: Math.cos(a) * KEEPUP.ring, z: Math.sin(a) * KEEPUP.ring, yaw: a + Math.PI }); setState(W, k, 'move'); });
    W.phase = 'serve';
    drop(W, 0, 0);
    emit(W, 'whistle', { k: 'start' });
  },
  step(W, dt) { stepWorld(W, dt); if (W.time >= W.mode.until) W.phase = 'over'; },
  press: () => false,
  extra: (W) => ({ letters: W.mode.letters, alive: W.mode.alive, turn: W.mode.turn, set: W.mode.set }),
  over: (W) => (W.phase === 'over' ? { title: 'B.I.K.E.', win: W.mode.alive[0] ?? -1, score: [0, 0], rows: everyone(W).map((k) => ({ i: k.i, side: k.side, style: k.stats.style, points: 0, goals: 0 })), awards: [] } : null),
};
