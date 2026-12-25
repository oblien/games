import { store } from '/home/games/online/games/store-clerk/test/core-kit.mjs';
import { GOOD } from '/home/games/online/games/store-clerk/src/data/goods.js';
const w = store({ clerks: 2, stock: 0 }), { S } = w, [a, b] = S.clerks;
console.log(S.layout.rows.join('\n'));
w.put(b, 16.5, 2);
w.put(a, 12.5, 8.6); a.yaw = -Math.PI/2; a.hold = { k: GOOD.soda, a: 0 };
w.press(a, 'throw', 0.6);
for (let k = 0; k < 40; k++) { w.run(1/30); const i = S.items.find(i=>i.t===GOOD.soda); if (i) console.log(i.x.toFixed(2), i.y.toFixed(2), i.z.toFixed(2), i.vx.toFixed(1), i.vy.toFixed(1), i.fizz, i.rocket, i.fly); }
console.log(w.facts);
const c = S.clerks[0]; w.put(c, S.layout.spawns[0].x, S.layout.spawns[0].z);
w.walk(c, 1, 0); for (let k=0;k<10;k++){ w.run(0.1); console.log(c.x.toFixed(2), c.vx.toFixed(2), c.st, c.fx); }
