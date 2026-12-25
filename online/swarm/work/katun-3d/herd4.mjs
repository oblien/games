import { arena, shepherd } from '/home/games/online/games/katun-3d/test/helpers.mjs';
const s = arena({ seed: +(process.argv[2] ?? 1), t: 1000 }), herd = [], P = +(process.argv[3] ?? 0);
for (let i = 0; i < 6; i++) herd.push(s.sheep({ x: s.g.rng.range(-8, 8), z: s.g.rng.range(-5, 1), until: 0 }));
const b = s.man({ x: 0, z: 1, house: P });
let n = 0;
s.run(14000, () => {
  shepherd(s, b, herd, P);
  if (n++ % 15 === 0) console.log((n / 30).toFixed(1), 'man', b.x.toFixed(1), b.z.toFixed(1), Math.hypot(b.vx, b.vz).toFixed(1), '|', herd.map((a) => a.x.toFixed(1) + ',' + a.z.toFixed(1) + a.mode[0] + (a.fold >= 0 ? '*' : '')).join('  '));
});
