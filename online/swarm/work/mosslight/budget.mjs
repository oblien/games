// Pure modules only, no hooks: proves the sim runs in plain Node.
const G = '/home/games/online/games/mosslight/mosslight/';
const t0 = performance.now();
const I = await import(G + 'island.js'); const D = await import(G + 'drive.js'); const F = await import(G + 'dragon-flight.js');
const W = await import(G + 'dragon-world.js'); const M = await import(G + 'multiplayer.js'); const R = await import(G + 'ride.js'); const K = await import(G + 'sky.js'); const L = await import(G + 'dragon-lands.js'); const C = await import(G + 'county.js');
console.log('pure import ms', (performance.now() - t0).toFixed(0), '| trees', I.trees.length, 'woods', I.woods.length, 'northProps', I.northProps.length, 'northernTrees', I.northernTrees.length, 'forest', I.forest.length, 'scenery colliders', I.scenery.length);
const id = (i) => String(i).repeat(20);
const full = { ...I.empty(), blocks: Array.from({ length: 330 }, (_, i) => [-125 + (i % 19), -125 + Math.floor(i / 19), 0, 3]), fleet: D.garage.map((c, i) => ({ ...c, driver: id(i) })), stamps: [0,1,2,3,4,5,6,7], fed: [0,1,2,3,4,5,6,7], tricks: [0,1,2], targets: [0,1,2,3,4], tags: D.garage.map((_, i) => [id(i), 999]), picked: I.shards.map((_, i) => i), lights: [0,1,2], fish: [999,999,999], rings: [0,1,2,3,4,5,6,7,8], popped: [0,1,2,3,4,5,6], chests: [0,1,2], night: true, bolt: [-23.99999999999, 23.3333333333, 51.124234234234], songs: 9999, beat: 4, loops: 9999, rounds: 9999, ducks: ['a','b','c'].map((c) => c.repeat(20)), sigils: [0,1,2,3,4,5], parked: Array.from({ length: 8 }, (_, i) => [id(i), 2, -1219, 133, -1021, -314, -1]), wounds: Array.from({ length: 8 }, (_, i) => [id(i), ...[0,1,2].map(() => [95, 1800000000000])]), burns: Array.from({ length: 16 }, (_, i) => [1000 + i, 1800000000000]) };
const size = (v) => Buffer.byteLength(JSON.stringify(v));
console.log('full checkpoint bytes', size(full), 'of 8192 -> free', 8192 - size(full));
console.log('by field', Object.entries(full).map(([k, v]) => [k, size(v) + k.length + 4]).sort((a, b) => b[1] - a[1]).slice(0, 9).map((x) => x.join(' ')).join(', '));
const worst = { ...full, blocks: Array.from({ length: 330 }, (_, i) => [-190 + (i % 19), -190 + Math.floor(i / 19), 6, 3]), fleet: full.fleet.map((c, i) => ({ ...c, x: -134.77, z: -134.77, yaw: -3.14, rider: null })) };
console.log('worst 3-digit coords', size(worst), 'empty', size(I.empty()), 'bytes/block', (size(full.blocks) / 330).toFixed(1));
// packed blocks: 9+9+3+2 = 23 bits
console.log('330 blocks packed at 23 bits, base64 =', Math.ceil(330 * 23 / 8 / 3) * 4, 'bytes');
const bench = (name, fn, n = 20000) => { for (let i = 0; i < 2000; i++) fn(i); const t = performance.now(); for (let i = 0; i < n; i++) fn(i); console.log(name.padEnd(46), ((performance.now() - t) * 1000 / n).toFixed(2), 'us'); };
const e = I.empty(), p = I.spawn();
bench('step() walk, empty world', (i) => I.step(p, Math.sin(i / 50), Math.cos(i / 50), 1/60, i % 90 === 0, false, e));
const p2 = I.spawn(); bench('step() walk, 330 blocks', (i) => I.step(p2, Math.sin(i / 50), Math.cos(i / 50), 1/60, i % 90 === 0, false, full));
const car = { ...I.spawn(), slip: 0 }; D.seatPlayer(car, D.garage[1], 1); bench('drive() cruise, empty', () => D.drive(car, 1/60, 1, 0, false, e, D.garage.slice(2), true));
const dr = { ...I.spawn(), x: 0, y: 11, z: -249 + 7 }; F.saddle(dr); bench('dragonStep()', (i) => F.dragonStep(dr, Math.sin(i / 90), Math.cos(i / 90), 1/60, 0, e));
bench('footing(), empty', (i) => I.footing(e, (i % 100) - 50, (i % 77) - 38, 3)); bench('footing(), 330 blocks', (i) => I.footing(full, (i % 100) - 50, (i % 77) - 38, 3));
bench('breath() dragon cast', (i) => F.breath(e, dr, i / 100, 0.2, []), 3000);
const gun = { ...I.spawn(), armed: true }; bench('spray() 8 targets', (i) => D.spray(full, gun, [Math.sin(i), 0, -Math.cos(i)].map((v, k, a) => v / Math.hypot(...a)), 'solo', ['solo'], () => null), 3000);
bench('valid()+countyValid() full', () => I.valid(full) && D.countyValid(full), 2000);
bench('JSON.stringify+parse full', () => JSON.parse(JSON.stringify(full)), 2000);
const q = M.movement(p, p.x, p.y, p.z + 0.1, 1/60, false, false); console.log('move sample JSON bytes', size(q), 'fields', Object.keys(q).length, '| drive sample JSON bytes', size(R.driveSample(car, 12.3, { throttle: 1, wheel: 0, slide: false, cruise: true }, true)));
// determinism of world generation
import { createHash } from 'node:crypto';
console.log('forest hash', createHash('sha1').update(JSON.stringify(I.forest.map((t) => [t.id, +t.x.toFixed(6), +t.z.toFixed(6)]))).digest('hex').slice(0, 12));
