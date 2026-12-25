// Only joins, waits a little and reports why any player fell out of the room.
import { openLab } from '/home/games/online/testkit/lab.mjs';
const [dir, latency] = [process.argv[2], Number(process.argv[3])], name = dir.split('/').pop() + '@' + latency, t = Date.now();
const lab = await openLab({ game: dir, players: 3, latency, jitter: latency ? 20 : 0, seconds: 50 });
try {
  for (const p of lab.players) await p.until(() => window.net?.phase === 'live', null, { timeout: 9000 }).catch((e) => console.log(name, 'player', p.index, e.message.slice(0, 200)));
  await lab.host.page.waitForTimeout(5000);
  for (const p of lab.players) console.log(name, p.index, await p.eval(() => [net.phase, net.leaveReason ?? null, net.rtt, net.stats.steps]), p.closes.join(' | '), p.errors.slice(0, 2).join(' | '));
} catch (e) { console.log(name, 'ERR', e.message.slice(0, 400)); }
console.log(name, JSON.stringify(lab.timings), ((Date.now() - t) / 1000).toFixed(1));
await lab.close();
