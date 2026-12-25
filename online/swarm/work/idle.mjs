import { createWorld, stepWorld, inRing } from '/home/games/online/games/crystal-garden/src/sim/world.js';
import { think } from '/home/games/online/games/crystal-garden/src/sim/bots.js';
const w = createWorld({ seed: 1003, pots: 4, hands: [0,1,2,3].map((pot) => ({ pot, bot: 'normal' })) });
const idle = [0,0,0,0]; let shown = 0;
while (w.phase !== 'over' && shown < 6) { stepWorld(w, 1/30, think); w.events.length = 0;
  for (const h of w.hands) { if (w.phase === 'day' && h.jug < 0 && !h.brain?.plan) idle[h.i] += 1/30; else { if (idle[h.i] > 2.5) { console.log('hand', h.i, 'idle', idle[h.i].toFixed(1), 'until', (w.time/1000).toFixed(1), 'season', w.season, 'day', w.day, 'to bell', ((w.bellAt-w.time)/1000).toFixed(1), 'jugs', w.jugs.length, 'rings', w.pots.map((p) => inRing(w,p,true).length).join()); shown++; } idle[h.i] = 0; } } }
