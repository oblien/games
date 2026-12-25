import { play } from '/home/games/online/games/rainbow-mower/test/kit.mjs';
const g = await play({ seats: 1, solo: true });
await g.start({ mode: 'garden', bots: 4 });
await g.run(5000);
for (let k = 0; k < 3; k++) {
  const w = g.world();
  console.log('try', w.m.garden.try, 'levels', w.m.garden.level.join(''), 'arena', w.arena.id, w.arena.size);
  w.t = w.len - 0.1;
  await g.run(1500);
  const L = g.host().net.shared.lobby;
  console.log(L.phase, L.results?.title, '|', L.results?.subtitle, '| stars', L.results?.stars);
  await Promise.all([g.clients[0].act('rematch').catch((e) => console.log('rematch refused', e.message)), g.room.advance(500)]);
  await g.run(20000);
}
g.close();
