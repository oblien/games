import { play } from '/home/games/online/games/rainbow-mower/test/kit.mjs';
import { checksum } from '/home/games/online/games/rainbow-mower/src/net/rules.js';
const t0 = performance.now();
const g = await play({ seats: 3, latency: 75, jitter: 25, loss: 0.05 });
await g.run(2000);
console.log('lobby', g.clients.map((c) => [c.net.phase, c.net.shared?.world?.mode, c.debug().mirror?.n]));
await g.start({ bots: 6 });
await g.run(40000);
const w = g.world();
console.log('t', w.t.toFixed(1), 'n', w.n, 'mowers', w.mowers.filter(Boolean).map((m) => [m.name, m.auto, m.stat.cut, m.pack.length, m.coins, m.stat.rams, m.stat.hit, m.stat.loops, m.level.join('')].join(' ')));
for (let i = 0; i < 3; i++) g.drive[i] = () => {};
await g.run(300);
const truth = w.lawn.own;
for (const c of g.clients) {
  const m = c.debug().mirror; let bad = 0, shown = 0;
  for (let i = 0; i < w.lawn.N; i++) { bad += m.truth[i] !== truth[i]; shown += m.lawn.own[i] !== truth[i]; }
  console.log('client', c.net.phase, 'n', m.n, 'of', w.n, 'truth diff', bad, 'shown diff', shown, m.stats, 'snapshot', c.net.stats.snapshotBytes ?? '', JSON.stringify(c.net.stats).slice(0, 300));
}
const counts = {}; for (const e of g.seen[1]) counts[e.type] = (counts[e.type] || 0) + 1; console.log(counts);
console.log('room', JSON.stringify(g.room.counters ?? {}).slice(0, 600), 'errors', g.room.errors);
const me = g.clients[1].debug().me, hm = w.mowers.find((m) => m?.seat === g.clients[1].net.me.id);
console.log('own pose', me.x.toFixed(2), me.z.toFixed(2), 'host', hm.x.toFixed(2), hm.z.toFixed(2), 'epoch', me.epoch, hm.epoch);
console.log('wall', Math.round(performance.now() - t0), 'ms');
g.close();
