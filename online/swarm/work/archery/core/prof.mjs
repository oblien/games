import { openRoom, still, bare } from '/home/games/online/games/archery/test/helpers.mjs';
const { all, play } = await openRoom({ seats: 3, latency: 60, jitter: 15 });
await play(1500);
bare(all[0].client.net.state.w);
all[1].hands = () => ({ ...still, mx: 1, draw: true });
const t = process.cpuUsage();
await play(30000);
const u = process.cpuUsage(t);
console.log('cpu ms per simulated second', ((u.user + u.system) / 1000 / 30).toFixed(1), 'per frame and page', ((u.user + u.system) / 1000 / 30 / 62.5 / 3).toFixed(3));
