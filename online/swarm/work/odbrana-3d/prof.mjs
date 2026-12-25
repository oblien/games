import { Battle } from '/home/games/online/games/odbrana-3d/src/sim/battle.js';
import { demoConfig } from '/home/games/online/games/odbrana-3d/src/net/demo.js';
const b = new Battle(demoConfig({ map: 0, side: 4, seed: 5, bots: 2 })); b.muted = true;
while (!b.over && b.tick < 60 * 200) b.step();
