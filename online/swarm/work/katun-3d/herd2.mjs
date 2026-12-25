import { arena, dist } from '/home/games/online/games/katun-3d/test/helpers.mjs';
const verbose = +(process.argv[2] ?? 0);
/** Walks to a point behind the ewe that is furthest from the gate, then straight at her */
export function shepherd(s, b, herd, p, run = 1) {
  const { gate } = s.g.ground.map.homes[p], out = herd.filter((a) => a.fold !== p && !['carried', 'lost'].includes(a.mode));
  if (!out.length) return s.stick(b, 0, 0);
  const q = out.reduce((w, a) => (dist(a, gate) > dist(w, gate) ? a : w)), d = dist(q, gate) || 1, ux = (gate.x - q.x) / d, uz = (gate.z - q.z) / d;
  const along = (b.x - q.x) * ux + (b.z - q.z) * uz, side = (b.x - q.x) * -uz + (b.z - q.z) * ux;
  let x = q.x + ux * 0.5, z = q.z + uz * 0.5;
  if (along > -0.8) { // not behind her yet: go around
    const w = Math.abs(side) < 2.3 ? Math.sign(side || 1) * 2.8 : side;
    x = q.x - ux * (along > 0.5 && Math.abs(side) < 2.3 ? -along : 2) - uz * w; z = q.z - uz * (along > 0.5 && Math.abs(side) < 2.3 ? -along : 2) + ux * w;
  }
  const e = Math.hypot(x - b.x, z - b.z) || 1;
  s.stick(b, ((x - b.x) / e) * run, ((z - b.z) / e) * run);
}
let total = 0;
for (const P of [0, 1, 2]) for (let seed = 1; seed <= 6; seed++) {
  const s = arena({ seed, t: 1000 }), herd = [];
  for (let i = 0; i < 6; i++) herd.push(s.sheep({ x: -2 + (i % 3) * 1.3, z: -2 + (i >> 1) * 1.4, until: 0 }));
  const b = s.man({ x: P === 0 ? 4 : P === 1 ? -4 : 0, z: P === 2 ? -6 : 1, house: P });
  let n = 0; const when = [];
  s.run(30000, () => {
    shepherd(s, b, herd, P);
    if (herd.filter((a) => a.fold === P).length > when.length) when.push((n / 30).toFixed(0));
    if (n++ % 30 === 0 && verbose && seed === 1 && P === verbose - 1) console.log((n / 30) | 0, 'man', b.x.toFixed(1), b.z.toFixed(1), Math.hypot(b.vx, b.vz).toFixed(1), '|', herd.map((a) => a.x.toFixed(1) + ',' + a.z.toFixed(1) + a.mode[0] + (a.fold >= 0 ? '*' : '')).join('  '));
  });
  total += herd.filter((a) => a.fold === P).length;
  console.log('home', P, 'seed', seed, 'in fold', herd.filter((a) => a.fold === P).length, 'at', when.join(' '));
}
console.log(total, 'of 108');
