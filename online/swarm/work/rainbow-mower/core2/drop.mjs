import { play } from '/home/games/online/games/rainbow-mower/test/kit.mjs';
import { writeSync } from 'node:fs';
const log = (...a) => writeSync(1, a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ') + '\n');
const g = await play({ seats: 2, latency: 40 });
await g.start({ bots: 4 });
await g.run(8000);
const w = g.world(), t = w.t;
g.room.drop(0);
await g.run(4000);
log('away', g.clients[1].net.phase, 't', t, w.t, 'net.time guest', g.clients[1].net.time(), 'host', g.clients[0].net.time());
g.room.back(0);
for (let k = 0; k < 14; k++) { await g.run(100); const f = g.clients[1].frame(0), h = g.clients[0].frame(0); log(k, 'pause', w.pause.toFixed(2), 'resume', w.resume, 'guest', g.clients[1].net.phase, f.screen, f.startsIn.toFixed(2), 'gt', Math.round(g.clients[1].net.time()), 'shared.resume', f.shared.world.resume, 'host', g.clients[0].net.phase, h.screen, h.startsIn.toFixed(2), 'ht', Math.round(g.clients[0].net.time())); }
g.close();
