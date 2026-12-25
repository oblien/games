import { fakeRoom } from '/home/games/online/testkit/fake-room.mjs';
import { createSession } from '/home/games/online/games/nightfall/src/net/session.js';
const seats = Number(process.argv[2] ?? 1), seconds = Number(process.argv[3] ?? 200), seed = Number(process.argv[4] ?? 3);
const room = fakeRoom({ seats, solo: seats === 1, seed, latency: 45, jitter: 15 });
const views = [];
const sessions = room.games.map((game, i) => {
  const s = createSession(game, { onMotion: (v, info) => { views[i] = v; } });
  room.attach(game, s.handlers);
  return s;
});
await room.advance(1500);
const host = sessions[0];
console.log(sessions.map((s) => s.mode + ':' + s.phase).join(' '), 'cast', host.shared?.cast.map((c) => c.name).join(' '));
host.act('start').catch((e) => console.log('start', e.message));
let last = '', t0 = Date.now();
for (let t = 0; t < seconds * 1000; t += 250) {
  await room.advance(250);
  const r = host.shared.round, line = r.phase + ' tide ' + r.tide + ' charge ' + host.shared.work.charge + ' wet ' + host.shared.lab.wet + (host.shared.alarm ? ' ALARM ' + host.shared.alarm.kind : '') + ' alive ' + host.debug.state.actors.filter((a) => a?.alive).length;
  if (line !== last) console.log(String(((t) / 1000).toFixed(1)).padStart(6), line, host.shared.meet?.result && r.phase === 'reveal' ? JSON.stringify(host.shared.meet.result) : '');
  last = line;
  if (host.shared.lobby.phase === 'results') { console.log(JSON.stringify(host.shared.lobby.results, null, 0).slice(0, 900)); break; }
}
console.log('wall ms', Date.now() - t0, 'counters', room.counters, 'errors', room.errors.slice(0, 5));
console.log(sessions.map((s, i) => s.net.stats && JSON.stringify({ snapMax: s.net.stats.snapshotMax, ck: s.net.stats.checkpointBytes, step: +s.net.stats.stepMs.toFixed(3), warn: s.net.stats.warnings })).join('\n'));
process.exit(0);
