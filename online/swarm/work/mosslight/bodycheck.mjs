const R = '/home/games/online/games/mosslight/src/';
const { newBody, stepBody, modsOf, shove, put, modeOf, stepCar, mountUp } = await import(R + 'core/body.js');
const I = await import(R + 'rules/island.js'); const { arcOf } = await import(R + 'core/arc.js');
const st = { form: 'traveller', scale: 0, pace: 1, lock: 0 }, w = I.empty(), dt = 1 / 30, still = { x: 0, z: 0 };
const at = (x, z) => { const p = newBody(); put(p, x, I.footing(w, x, z, 60), z, 0); stepBody(p, still, modsOf(st), dt, w); return p; };
const run = (p, want, mods, s) => { const a = [p.x, p.z]; let top = p.y; for (let t = 0; t < s; t += dt) { stepBody(p, want, mods, dt, w); top = Math.max(top, p.y); } return [Math.hypot(p.x - a[0], p.z - a[1]).toFixed(2) + ' m', 'rise ' + (top - I.footing(w, p.x, p.z, 60)).toFixed(2)]; };
let p = at(101, 38); console.log('walk 1 s', run(p, { x: 1, z: 0 }, modsOf(st), 1));
p = at(101, 38); console.log('duck 1 s', run(p, { x: 1, z: 0 }, modsOf({ ...st, form: 'duck', pace: 5.5 / 7.6 }), 1));
for (const v of [3, 9, 11]) { p = at(101, 38); shove(p, { x: v, y: 0, z: 0 }); console.log('push', v, run(p, still, modsOf(st), 2), 'yaw', p.yaw); }
p = at(95, 38); shove(p, { x: 12, y: 6.5, z: 0 }); let n = 0; const x0 = p.x; do { stepBody(p, still, modsOf(st), dt, w); n++; } while (!p.grounded && n < 99); console.log('toss', (p.x - x0).toFixed(1), 'm in', (n * dt).toFixed(2), 's');
for (const twist of [null, 'moon']) { p = at(101, 38); const m = modsOf(st, twist); let top = 0; stepBody(p, { x: 0, z: 0, jump: true }, m, dt, w); n = 1; while (!p.grounded && n < 200) { stepBody(p, still, m, dt, w); top = Math.max(top, p.y - 4.8); n++; } console.log('jump', twist, top.toFixed(2), 'm', (n * dt).toFixed(2), 's'); }
p = at(-53, 45); for (let i = 0; i < 90; i++) stepBody(p, { x: 0, z: -1, jump: i % 20 === 0 }, modsOf({ ...st, form: 'duck', pace: 1 }), dt, w); console.log('duck from the water onto the lily', p.y.toFixed(2), Math.hypot(p.x + 53, p.z - 31).toFixed(1), modeOf(p));
p = at(-53, 60); console.log('mode in water', modeOf(p), p.y.toFixed(2));
p = newBody(); put(p, -2, 7, 137, 1.57); mountUp(p, 'car', 3); for (let i = 0; i < 150; i++) stepCar(p, { gas: 1, wheel: 0, cruise: true }, modsOf({ ...st, pace: 1.16 }), dt, w, []); console.log('car', p.speed.toFixed(1), 'm/s after 5 s', modeOf(p));
const fly = { t0: 0, ms: 2500, rows: [[0, -2, 2, 16, 51, 19, -7], [1, -2, 2, 16, 0, 12, -280], [2, -2, 2, 16, -53, 1.2, 31]] };
for (const i of [0, 1, 2]) { let top = 0; for (let t = 0; t < 2500; t += 20) top = Math.max(top, arcOf(fly, i, t).y); console.log('arc', i, 'top', top.toFixed(1), 'end', arcOf(fly, i, 2499).y.toFixed(1)); }
