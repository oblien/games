import { openRoom } from '/home/games/online/games/archery/test/helpers.mjs';
const { all, play } = await openRoom({ seats: 3, latency: 60, jitter: 15 });
await play(2000);
const s = all[0].client.net.state, w = s.w;
console.log('map', w.map.id, 'mode', w.mode.id, 'rules', JSON.stringify(w.rules), 'mods', JSON.stringify(w.mods));
console.log('archers', w.archers.map((a) => [a.slot, a.name, a.team, a.hero, a.person, a.x.toFixed(1), a.z.toFixed(1), a.alive, a.out]));
console.log('movers', w.movers.map((m) => [m.k, m.x, m.z]), 'zones', w.zones.length, 'pickups', w.pickups.length);
