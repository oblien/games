import { fakeRoom } from '/home/games/online/testkit/fake-room.mjs';
import { createClient } from '/home/games/online/games/league-of-football/src/net/client.js';
const room = fakeRoom({ seats: 2, latency: 60, jitter: 20 }), clients = [], seen = [];
room.games.forEach((g) => { const c = createClient(g); room.attach(g, c.handlers); clients.push(c); const log = []; seen.push(log); c.on((n, d, i) => log.push([n, d, i])); });
await room.until(() => clients.every((c) => c.net.phase === 'live'));
const play = async (ms) => { for (let t = 0; t < ms; t += 33) { clients.forEach((c) => { c.view = c.frame(0.033, { x: 0, z: 0, sprint: false, load: false, aim: 0 }); }); await room.advance(33); } };
await play(500);
await Promise.all([clients[0].act('start'), room.advance(500)]);
await play(20000);
for (const s of seen) { const c = {}; for (const [n] of s) c[n] = (c[n] ?? 0) + 1; console.log(c); }
console.log(clients[1].view.phase, clients[1].view.ball, clients[0].view.ball);
console.log(clients[1].net.stats);
