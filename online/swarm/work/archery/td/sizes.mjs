import { encodeSnapshot, encodePose, MOVER_KINDS } from '/home/games/online/games/archery/src/protocol.js';
import { openRoom } from '/home/games/online/games/archery/test/helpers.mjs';
const snap = (n, hats, loose, movers) => encodeSnapshot({ map: 0, n: 3, archers: Array.from({ length: n }, (_, i) => ({ i, x: 3 + i * 7.3, y: 0, z: 4 + i * 4.7, yaw: i, pitch: 0.1, hp: 87, draw: 0.5, act: 0, actTime: 0.4, fl: 5, ep: 1, ult: 44, cool: 3, hats: Array.from({ length: hats }, (_, k) => ({ k: k % 24, o: (i + k) % n })) })), loose: Array.from({ length: loose }, (_, i) => ({ id: i, k: i % 24, o: i % n, x: 20 + i, y: 0, z: 12, f: 2, s: 1 })), movers: Array.from({ length: movers }, (_, i) => ({ id: i, k: i % MOVER_KINDS.length, by: 1, x: 5, y: 1, z: 6, yaw: 1, hp: 9, n: 1 })) }).length;
for (const [n, h, l, m] of [[2, 1, 0, 0], [2, 3, 4, 2], [4, 2, 6, 2], [6, 2, 8, 2], [8, 3, 12, 3], [8, 12, 48, 28]]) console.log(`archers ${n}, hats each ${h}, loose ${l}, movers ${m}: ${snap(n, h, l, m)} chars`);
console.log('pose', encodePose({ ep: 1, t: 123456, x: 3, y: 0, z: 5, vx: 1, vy: 0, vz: 2, yaw: 1, pitch: 0, draw: 0.5, act: 0, idle: 0 }).length);
const { all, play } = await openRoom({ seats: 8 }), [host] = all;
await play(1500);
await Promise.all([host.client.net.act('start'), play(5000)]);
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (const p of all) { let dir = 0, next = 0, t = 0; p.hands = () => { t += 16; if (t > next) (next = t + 700), (dir = rnd() * 6.28); return { mx: Math.cos(dir), my: Math.sin(dir), lookX: 0.02, lookY: 0, draw: t % 900 < 600, roll: rnd() < 0.005 }; }; }
await play(20000);
const s = host.client.net.shared; let sum = 0;
for (const k in s) { const n = JSON.stringify(s[k]).length; sum += n; console.log('shared', k, n); }
console.log('shared all', sum);
console.log('host', JSON.stringify(host.client.net.stats));
console.log('guest', JSON.stringify(all[3].client.net.stats));
process.exit(0);
