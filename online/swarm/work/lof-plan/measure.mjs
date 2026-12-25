import { fakeRoom } from '/home/games/online/testkit/fake-room.mjs';
import { createClient } from '/home/games/online/games/league-of-football/src/net/client.js';
import { createRules } from '/home/games/online/games/league-of-football/src/net/rules.js';
import { createWorld, fillTeams, startMatch, step, snapshotOf } from '/home/games/online/games/league-of-football/src/sim/index.js';
import { encodeSnapshot } from '/home/games/online/games/league-of-football/src/protocol.js';
const w = createWorld({ seed: 5, perTeam: 3 }); fillTeams(w); startMatch(w);
const per = []; let max = 0, sum = 0, n = 0, end = null, time = 0;
for (let i = 0; i < 60 * 400 && !end; i++) { end = step(w, 1 / 60); let b = 0, c = 0; for (const e of w.events.splice(0)) { b += JSON.stringify(e).length; c++; } per.push([b, c]); if (i % 4 === 0) { const l = encodeSnapshot(snapshotOf(w)).length; max = Math.max(max, l); sum += l; n++; } time++; }
const win = per.map((_, i) => per.slice(i, i + 60).reduce((a, x) => [a[0] + x[0], a[1] + x[1]], [0, 0]));
console.log('snapshot chars mean', (sum / n).toFixed(0), 'max', max, '| events per s mean', (per.reduce((a, x) => a + x[1], 0) / (time / 60)).toFixed(1), 'peak in 1 s', Math.max(...win.map((x) => x[1])), '| event bytes per s mean', (per.reduce((a, x) => a + x[0], 0) / (time / 60)).toFixed(0), 'peak', Math.max(...win.map((x) => x[0])));
const room = fakeRoom({ seats: 8, latency: 50, jitter: 15 }), clients = room.games.map((game) => { const c = createClient(game); room.attach(game, c.handlers); return c; });
await room.until(() => clients.every((c) => c.net.phase === 'live'));
await Promise.all([clients[0].act('start'), room.advance(500)]);
for (let t = 0; t < 40000; t += 100) { clients.forEach((c) => c.frame(0.1, { x: Math.sin(t / 700), z: Math.cos(t / 900), sprint: true, load: false, aim: 0 })); await room.advance(100); }
const s = clients[0].net.state, rules = createRules();
console.log('8 people, perTeam', s.w.perTeam, 'phase', s.w.phase, 'score', s.w.score.join(':'), 'checkpoint', JSON.stringify(rules.checkpoint(s)).length, 'handover', JSON.stringify(rules.handover(s)).length);
const v = clients[1].net.shared; console.log('shared', Object.entries(v).map(([k, x]) => k + ' ' + JSON.stringify(x)?.length).join(', '));
console.log('stats', JSON.stringify(clients[0].net.stats), 'guest', JSON.stringify(clients[1].net.stats));
room.assertClean();
