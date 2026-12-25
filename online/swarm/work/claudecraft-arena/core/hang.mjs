import { table } from './table-debug.mjs';
const t = table({ seats: 4, latency: 50 });
const say = (x) => console.log(x, t.room.now, t.seats.map((s) => s.net.phase + '/' + s.frame.screen + '/' + s.frame.match.phase + (s.net.isHost ? '*' : '')).join(' '));
await t.until(() => t.seats.every((s) => s.frame.screen === 'lobby'));
const pass = async (to) => { t.room.transfer(t.seats[to].game); await t.until(() => t.seats[to].net.isHost && t.seats.filter((s) => s.net.isHost).length === 1, 9000); await t.run(300); };
await t.host().session.act('option', { key: 'size', value: 3 });
await t.host().session.act('start');
await t.until(() => t.S?.m.phase === 'fight', 15000);
await t.run(3000);
for (const to of [2, 0, 1, 3, 1, 0]) {
  say('before pass ' + to);
  const t0 = performance.now();
  try { await pass(to); } catch (e) { console.log(String(e.message).slice(0, 600)); break; }
  for (let i = 0; i < 6; i++) { await t.run(500); say('  +' + (i + 1) * 500); }
  console.log('wall', (performance.now() - t0).toFixed(0));
}
console.log(t.seats.map((s) => s.net.stats.warnings));
