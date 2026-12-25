import { fakeRoom, play, sit } from './kit.mjs';
const room = fakeRoom({ seats: 2, latency: 60, jitter: 20 });
const list = room.games.map((g) => sit(room, g));
await room.until(() => list.every((c) => c.net.phase === 'live'));
const show = (t) => console.log(t, JSON.stringify(list[0].client.debug()));
await play(room, list, 1000);
show('yard');
await Promise.all([list[0].client.act('option', { key: 'fill', value: 6 }), room.advance(400)]);
await Promise.all([list[0].client.act('start'), room.advance(400)]);
await play(room, list, 3500);
show('started');
let last = '';
const t0 = room.now;
await play(room, list, 60000, () => {
  const f = list[0].frame, k = f.match.phase + f.match.round;
  if (k !== last) { last = k; console.log(((room.now - t0) / 1000).toFixed(1), k, 'left', f.match.left.toFixed(1), 'dry', f.match.hiders, '/', f.match.hidersMax, 'me', f.me.role); }
});
show('end');
room.assertClean();
console.log('counters', JSON.stringify(room.counters), 'stats', JSON.stringify(list[0].net.stats));
