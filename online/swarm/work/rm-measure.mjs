import { play } from '/home/games/online/games/rainbow-mower/test/kit.mjs';
import { encodeLawn } from '/home/games/online/games/rainbow-mower/src/sim/lawn.js';
import { sharedOf, snapshotOf } from '/home/games/online/games/rainbow-mower/src/net/rules.js';
const mode = process.argv[2] ?? 'rumble', seats = Number(process.argv[3] ?? 2), secs = Number(process.argv[4] ?? 178);
const g = await play({ seats, latency: 45, jitter: 15, loss: 0.02 });
// People here drive like bots would: straight lanes with turns
const sizes = [], fx = [];
await g.start({ mode, bots: 8, arena: 'acre' });
const host = g.host().net, real = host.state;
let last = 0, lawnMax = 0, sharedMax = {}, snapMax = 0, step = 0, steps = 0;
const c0 = { ...g.room.counters }, t0 = g.world().t;
const orig = g.world();
const probe = g.clients[seats - 1];
const push = probe.debug().mirror; 
let bytes = 0, n0 = null;
for (let k = 0; k < secs; k += 5) {
  await g.run(5000);
  const w = g.world(), text = encodeLawn(w.lawn, { bits: 4, limit: 1e9 }).length;
  lawnMax = Math.max(lawnMax, text);
  snapMax = Math.max(snapMax, snapshotOf(w).length);
  for (const [k2, v] of Object.entries(sharedOf(host.state))) sharedMax[k2] = Math.max(sharedMax[k2] ?? 0, JSON.stringify(v ?? null).length);
  if (g.host().net.shared.lobby.phase !== 'play') break;
}
const w = g.world(), c = g.room.counters, dur = w.t - t0;
console.log(mode, 'mowers', w.mowers.filter(Boolean).length, 'arena', w.arena.key, 'seconds', dur.toFixed(0));
console.log('frames per s', (w.n / Math.max(1, w.t)).toFixed(1), 'lawn text max', lawnMax, 'snapshot max', snapMax);
console.log('room per s: motion', ((c.signals - c0.signals) / dur).toFixed(1), 'events', ((c.events - c0.events) / dur).toFixed(1), 'limited', c.limited - c0.limited, 'KB/s total', ((c.bytes - c0.bytes) / dur / 1024).toFixed(1));
console.log('shared max', JSON.stringify(sharedMax));
console.log('stats', JSON.stringify(host.stats));
console.log('share', w.mowers.filter(Boolean).map((m) => [m.name, (w.lawn.share(m.value) * 100).toFixed(1), 'cut', m.stat.cut, 'coins', m.coins, 'rams', m.stat.rams, 'loops', m.stat.loops, 'best', (m.stat.best * 100).toFixed(1), 'frenzy', m.stat.frenzy.toFixed(0), 'lv', m.level.join('')].join(' ')).join('\n      '));
console.log('mirrors', g.clients.map((q) => JSON.stringify(q.debug().mirror.stats)).join(' '), 'errors', g.room.errors.length);
g.close();
