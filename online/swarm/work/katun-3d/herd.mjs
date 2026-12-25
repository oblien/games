import { arena, dist } from '/home/games/online/games/katun-3d/test/helpers.mjs';
const seed = +(process.argv[2] ?? 1), P = +(process.argv[3] ?? 0);
const s = arena({ seed, t: 1000 }), { gate, fold: f } = s.g.ground.map.homes[P], herd = [];
for (let i = 0; i < 6; i++) herd.push(s.sheep({ x: -4 + (i % 3) * 1.3, z: -1 + (i >> 1) * 1.4, until: 0 }));
const b = s.man({ x: 4, z: 1, house: P });
let n = 0;
s.run(25000, () => {
  const out = herd.filter((a) => a.fold !== P);
  if (!out.length) return s.stick(b, 0, 0);
  const x = out.reduce((n, a) => n + a.x, 0) / out.length, z = out.reduce((n, a) => n + a.z, 0) / out.length, d = Math.hypot(gate.x - x, gate.z - z) || 1;
  const bx = x - ((gate.x - x) / d) * 2.4, bz = z - ((gate.z - z) / d) * 2.4, e = Math.hypot(bx - b.x, bz - b.z) || 1, go = Math.min(1, e);
  s.stick(b, ((bx - b.x) / e) * go, ((bz - b.z) / e) * go);
  if (n++ % 30 === 0) console.log((n / 30) | 0, 'man', b.x.toFixed(1), b.z.toFixed(1), Math.hypot(b.vx, b.vz).toFixed(1), '|', herd.map((a) => a.x.toFixed(1) + ',' + a.z.toFixed(1) + a.mode[0] + (a.fold >= 0 ? '*' : '')).join('  '));
});
