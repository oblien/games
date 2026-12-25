// A whole match: two people who stand around, bots do the rest. Prints phases, results and costs.
import { fakeRoom, play, sit } from './kit.mjs';
const seats = Number(process.argv[2] ?? 2), fill = Number(process.argv[3] ?? 6), secs = Number(process.argv[4] ?? 420);
const room = fakeRoom({ seats, latency: 60, jitter: 20 });
const list = room.games.map((g) => sit(room, g));
await room.until(() => list.every((c) => c.net.phase === 'live'));
await play(room, list, 500);
await Promise.all([list[0].client.act('option', { key: 'fill', value: fill }), room.advance(400)]);
await Promise.all([list[0].client.act('start'), room.advance(400)]);
let last = '', maxSnap = 0, maxCheck = 0;
const t0 = room.now, cpu0 = process.cpuUsage(), kinds = {};
await play(room, list, secs * 1000, () => {
  const f = list[0].frame, k = f.match.phase + f.match.round;
  maxCheck = Math.max(maxCheck, JSON.stringify(room.data ?? '').length);
  if (k !== last) { last = k; console.log(((room.now - t0) / 1000).toFixed(1), k, 'left', f.match.left.toFixed(1), 'dry', f.match.hiders, '/', f.match.hidersMax, 'me', f.me.role, f.match.phase === 'score' ? JSON.stringify(f.match.result) : f.match.phase === 'reveal' ? JSON.stringify(f.match.reveal) : ''); }
  for (const e of f.events) kinds[e.type] = (kinds[e.type] ?? 0) + 1;
  if (f.match.phase === 'podium') return false;
});
const cpu = process.cpuUsage(cpu0);
console.log('events', JSON.stringify(kinds));
console.log('corr', JSON.stringify(list[0].rules.stats), 'cpu ms', Math.round((cpu.user + cpu.system) / 1000), 'sim s', ((room.now - t0) / 1000).toFixed(0), 'checkpoint', maxCheck);
console.log('counters', JSON.stringify(room.counters), 'stats', JSON.stringify(list[0].net.stats));
console.log('podium', JSON.stringify(list[0].frame.match.result));
room.assertClean();
