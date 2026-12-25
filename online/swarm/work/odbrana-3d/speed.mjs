import { Battle } from '/home/games/online/games/odbrana-3d/src/sim/battle.js';
import { demoConfig } from '/home/games/online/games/odbrana-3d/src/net/demo.js';
import { keyframe } from '/home/games/online/games/odbrana-3d/src/sim/codec.js';
for (const [m, side] of [[0,2],[0,4],[3,4]]) {
  const t0 = performance.now(), cpu0 = process.cpuUsage().user;
  const b = new Battle(demoConfig({ map: m, side, seed: 5, bots: 2 })); b.muted = true;
  let steps = 0, long = 0;
  while (!b.over && steps < 60 * 400) { b.step(); steps++; if (b.tick % 600 === 0) long = Math.max(long, keyframe(b).length); }
  const cpu = (process.cpuUsage().user - cpu0) / 1000;
  console.log('map', m, 'side', side, 'steps', steps, 'wall', Math.round(performance.now() - t0), 'cpu ms', Math.round(cpu), 'per step', (cpu / steps).toFixed(3), 'hearts', b.sides.map((s) => s.hearts), b.result, 'key', long);
}
