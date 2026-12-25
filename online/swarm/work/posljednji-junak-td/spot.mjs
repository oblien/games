import { fakeRoom } from '/home/games/online/testkit/fake-room.mjs';
import { player, drive } from '/home/games/online/games/posljednji-junak-3d/test/room.test.mjs';
const room = fakeRoom({ seats: 2, latency: 45, jitter: 15 });
const players = room.games.map((g) => player(room, g));
await room.until(() => players.every((p) => p.net.phase === 'live'));
for (let i = 0; i < 6; i++) {
  await drive(room, players, 120);
  const host = players[0].net.state?.world ?? null;
  console.log(i, players.map((p) => { const s = p.client.state, h = s.heroes[s.me]; return h ? [s.me, h.on, h.x, h.y].join(' ') : 'none'; }), host ? host.heroes.slice(0, 2).map((h) => [h.x, h.y, h.q, h.self, h.input?.q].join(' ')) : Object.keys(players[0].net).join(','));
}
