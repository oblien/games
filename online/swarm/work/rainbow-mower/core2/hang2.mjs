import { play } from '/home/games/online/games/rainbow-mower/test/kit.mjs';
import { writeSync } from 'node:fs';
const T0 = Date.now(), log = (...a) => writeSync(1, ((Date.now() - T0) / 1000).toFixed(1) + ' ' + a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ') + '\n');
const g = await play({ seats: 2, latency: 40 });
await g.start({ bots: 0, length: 120 }); log('started');
await g.run(6000); log('6 s');
g.world().mowers[0].taken = g.world().mowers[1].taken = 3;
const c = await g.join('Third'), w = g.world(); log('joined');
await g.run(3000); log('3 s');
w.frozen = true; const before = [...g.drive]; g.drive.fill(null); await g.run(1800); log('frozen'); w.frozen = false; g.drive.splice(0, g.drive.length, ...before);
w.t = w.len - 12;
const late = await g.join('Fourth'); log('fourth', late.frame(0).me);
await Promise.all([late.act('tip', { slot: 2 }).then(() => log('tip ok'), (e) => log('tip', e.message)), g.room.advance(300)]); log('tip done');
await Promise.all([late.act('card', { n: 0 }).then(() => log('card ok'), (e) => log('card', e.message)), g.room.advance(300)]); log('card done');
for (let k = 0; k < 12; k++) { await g.run(1000); log('t', w.t, g.world().id, late.frame(0).screen); }
await Promise.all([...g.clients.map((q, i) => q.act('rematch').then(() => log('rematch', i), (e) => log('rematch', i, e.message))), g.room.advance(500)]); log('voted');
await g.run(5000); log('end', g.world().id);
g.close();
