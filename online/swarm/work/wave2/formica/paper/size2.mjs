// Packed size of the "Not an Ant" snapshot and triangle budget of the hall, both from real code.
import { struct, list, uint, range, angle, encode, decode } from '/home/games/online/shared/pack.js';
import { field } from './hall.mjs';
const Ant = struct({ x: range(-12.8, 12.8, 0.025), z: range(-9, 9, 0.025), yaw: angle(6), act: uint(4), load: uint(2) });
const Bare = struct({ a: uint(7), i: uint(4), left: uint(5) });
const Snap = struct({ ants: list(Ant, 90), bare: list(Bare, 12) });
const r = Math.random, make = (n, b) => ({ ants: Array.from({ length: n }, () => ({ x: r() * 20 - 10, z: r() * 14 - 7, yaw: r() * 6, act: 3, load: 1 })), bare: Array.from({ length: b }, (_, i) => ({ a: i, i, left: 9 })) });
for (const [p, n] of [[2, 32], [5, 41], [8, 54], [12, 72], [12, 90]]) { const t = encode(Snap, make(n, Math.min(p, 4))); console.log(p, 'people,', n, 'ants in total:', t.length, 'characters,', ((t.length + 70 + p * 14) * 15 / 1024).toFixed(1), 'KB/s', decode(Snap, t).ants.length === n ? 'ok' : 'BAD'); }
const st = 0.3; let floor = 0, wall = 0; for (let x = -14; x < 14; x += st) for (let z = -10; z < 10; z += st) { const v = [field(x, z), field(x + st, z), field(x + st, z + st), field(x, z + st)]; if (v.some((k) => k > -0.1)) floor += 2; let c = 0; for (let k = 0; k < 4; k++) if (v[k] > 0 !== v[(k + 1) % 4] > 0) c++; if (c) wall += 14; }
console.log('hall mesh at 0.3 grid: floor', floor, 'triangles, roof the same, walls', wall, 'triangles');
