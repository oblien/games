import { createWorld, stepWorld, report } from '/home/games/online/games/rainbow-mower/src/sim/world.js';
import { RULES } from '/home/games/online/games/rainbow-mower/src/sim/rules/index.js';
const slots = [0,1].map((i) => ({ seat: 'p' + i, name: 'P' + i, color: i, team: 0, look: [0,0,0,0,0,0,0], bot: '', revenge: -1 }));
const w = createWorld({ id: 1, mode: 'rumble', rules: RULES.rumble, arena: 'greens', size: 'xl', seed: 3, slots, opts: {}, len: 180, t: 0 });
w.bubbles.fill(0); w.m.bubbleAt?.fill(1e9);
const [a] = w.mowers; w.t = 1; a.combo = 0.99;
Object.assign(a, { x: -20, z: 5, yaw: Math.PI / 2, trail: [], last: { x: -20, z: 5, yaw: Math.PI / 2 }, goal: null, v: 0 });
let was = 0;
for (let k = 0; k < 220; k++) {
  if (k < 33) report(w, a, { x: a.x + 0.525, z: a.z, yaw: a.yaw, v: 7, epoch: a.epoch, lag: 0, sx: 1, sz: 0 });
  if (k === 33) a.goal = null;
  stepWorld(w, 1 / 30); w.out = [];
  if ((a.frenzy > 0) !== was || k > 205) console.log(k, 'frenzy', a.frenzy.toFixed(2), 'combo', a.combo.toFixed(4), 'flow', a.flow.toFixed(2), 'x', a.x.toFixed(2), 'v', a.v.toFixed(2), 'cut', a.stat.cut, 'grace', a.grace.toFixed(2));
  was = a.frenzy > 0;
}
