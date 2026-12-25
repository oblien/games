import { store, npc } from '/home/games/online/games/store-clerk/test/core-kit.mjs';
import { stepPhysics } from '/home/games/online/games/store-clerk/src/sim/world.js';
import { moveNpc, npcFree } from '/home/games/online/games/store-clerk/src/sim/api.js';
import { bestTarget } from '/home/games/online/games/store-clerk/src/sim/target.js';
const w = store({ clerks: 8, map: process.argv[2] ?? 'corner-shop' }), { S } = w;
for (let i = 0; i < 24; i++) npc(S, i % 5, 2 + (i % 12), 6.5 + (i % 3));
for (let i = 0; i < 30; i++) S.items.push({ ...{ id: 60 + i, t: i % 11, a: 0, x: 2 + (i % 13), y: 0, z: 6 + (i % 4), r: 0, fly: false, vx: 0, vy: 0, vz: 0, by: 0, n: 0, born: 0 } });
let k = 0, sum = 0, n = 0;
const names = ['grab', 'throw', 'shove', 'slap', 'lift', 'place'];
for (; k < 3000; k++) {
  for (const c of S.clerks) {
    if ((k + c.id * 7) % 23 === 0) w.walk(c, Math.sin(k + c.id), Math.cos(k * 1.7 + c.id), 1);
    if ((k + c.id * 5) % 15 === 0) { const t = bestTarget(S, c, S.layout); w.press(c, names[(k + c.id) % 6], t.k, t.i); }
  }
  S.t += 33.3;
  const t0 = process.cpuUsage();
  stepPhysics(S, 1 / 30);
  for (const m of S.npcs) if (npcFree(m)) moveNpc(S, m, Math.sin(k / 30 + m.id), Math.cos(k / 30 + m.id), 3.5, 1 / 30);
  if (k > 500) { const u = process.cpuUsage(t0); sum += (u.user + u.system) / 1000; n++; }
  S.out.length = 0;
}
console.log('ms per step', (sum / n).toFixed(3), 'items', S.items.length);
