import { fakeRoom } from '/home/games/online/testkit/fake-room.mjs'; import { intoSeason, player, run } from '/home/games/online/games/katun-3d/test/helpers.mjs';
const room = fakeRoom({ seats: 6, latency: 60, jitter: 20, loss: 0.03, capacity: 6 }), ps = []; for (const game of room.games) ps.push(await player(room, game));
await run(room, ps, 2500); await intoSeason(room, ps); const [host, a] = ps;
console.log('phases', ps.map((p) => p.net.phase + ' rtt ' + Math.round(p.net.rtt) + ' delay ' + Math.round(p.net.delay)).join(' | '));
let worst = 0, jump = 0, lx = a.view.me.x, lz = a.view.me.z; const c0 = JSON.stringify(room.counters);
for (let k = 0; k < 40; k++) { const w = k * 0.7; ps.forEach((p, i) => p.stick(Math.sin(w + i), Math.cos(w * 1.3 + i))); if (k % 5 === 2) a.client.press('shove'); if (k % 7 === 3) ps[3].client.press('shout');
  for (let i = 0; i < 25; i++) { await run(room, ps, 16); const h = a.onHost(host), d = Math.hypot(h.x - a.view.me.x, h.z - a.view.me.z); worst = Math.max(worst, d); const j = Math.hypot(a.view.me.x - lx, a.view.me.z - lz); jump = Math.max(jump, j); lx = a.view.me.x; lz = a.view.me.z; } }
ps.forEach((p) => p.stick(0, 0)); await run(room, ps, 1500); const h = a.onHost(host);
console.log('while moving: largest distance to the host now', worst.toFixed(2), 'm (host is about', (a.net.rtt / 1000 * 5.6).toFixed(2), 'm behind by design), largest step per frame', jump.toFixed(3), 'm; at rest', Math.hypot(h.x - a.view.me.x, h.z - a.view.me.z).toFixed(3));
console.log('events', Object.entries(a.events.reduce((o, [n]) => ((o[n] = (o[n] ?? 0) + 1), o), {}))); console.log('counters', c0, JSON.stringify(room.counters)); console.log('stats', JSON.stringify(host.net.stats)); console.log('checkpoint bytes', JSON.stringify(room.data ?? {}).length); room.assertClean();
