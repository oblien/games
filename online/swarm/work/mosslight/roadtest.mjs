import { drive, seatPlayer } from '/home/games/online/games/mosslight/src/rules/drive.js';
import { newBody, stepCar } from '/home/games/online/games/mosslight/src/core/body.js';
import { route, radius, gates, tau, asphalt } from '/home/games/online/games/mosslight/src/rules/county.js';
import { empty } from '/home/games/online/games/mosslight/src/rules/island.js';
const w = empty();
for (const [pace, off] of [[1, 2], [1, -2], [1.16, 2], [1.3, 0]]) {
  const p = newBody(0), s = route(0.0747, off); seatPlayer(p, s, 0);
  let t = 0, a0 = 0.0747, turned = 0, worst = 0, slow = 0, hits = 0, last = p.speed;
  while (turned < tau && t < 120) {
    stepCar(p, { gas: 1, wheel: 0, cruise: true }, { pace, lock: 0 }, 1 / 30, w, []);
    t += 1 / 30; const a = Math.atan2(p.x, p.z); turned += Math.atan2(Math.sin(a - a0), Math.cos(a - a0)); a0 = a;
    const lat = Math.hypot(p.x, p.z) - radius(a); worst = Math.max(worst, Math.abs(lat)); if (t > 4 && p.speed < 20) slow += 1 / 30; if (last - p.speed > 8) hits++; last = p.speed;
  }
  console.log('pace', pace, 'lane', off, 'lap', t.toFixed(1), 's worst lateral', worst.toFixed(1), 'slow', slow.toFixed(1), 'crashes', hits, 'v', p.speed.toFixed(1));
}
// curvature along the route: where must a car brake?
let row = ''; for (let i = 0; i < 48; i++) { const a = i / 48 * tau, r1 = route(a), r2 = route(a + 0.02); const ds = Math.hypot(r2.x - r1.x, r2.z - r1.z), dy = Math.atan2(Math.sin(r2.yaw - r1.yaw), Math.cos(r2.yaw - r1.yaw)); row += (Math.abs(dy) / ds * 1000).toFixed(0) + ' '; }
console.log('curvature 1/1000 per m', row);
console.log('lateral dir check', route(0.19, 5), route(0.19));
