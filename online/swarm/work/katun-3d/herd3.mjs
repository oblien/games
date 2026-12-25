import { arena, shepherd } from '/home/games/online/games/katun-3d/test/helpers.mjs';
// Clumsy: looks 3 times per second, 40 degrees off at random, and sheep start scattered over the commons
for (const [name, every, err] of [['sharp', 1, 0], ['normal', 9, 0.35], ['clumsy', 15, 0.8]]) {
  let total = 0, first = [], all = [];
  for (const P of [0, 1, 2]) for (let seed = 1; seed <= 8; seed++) {
    const s = arena({ seed, t: 1000 }), herd = [];
    for (let i = 0; i < 6; i++) herd.push(s.sheep({ x: s.g.rng.range(-8, 8), z: s.g.rng.range(-5, 1), until: 0 }));
    const b = s.man({ x: 0, z: 1, house: P });
    let n = 0, k = 0, turn = 0;
    s.run(20000, () => {
      if (n++ % every === 0) { shepherd(s, b, herd, P); const a = Math.atan2(b.input.x, b.input.z) + s.g.rng.range(-err, err), m = Math.hypot(b.input.x, b.input.z); s.stick(b, Math.sin(a) * m, Math.cos(a) * m); }
      const now = herd.filter((a) => a.fold === P).length;
      if (now > 0 && !k) first.push(n / 30), (k = 1);
      if (now === 6 && k === 1) all.push(n / 30), (k = 2);
    });
    total += herd.filter((a) => a.fold === P).length;
  }
  const avg = (l) => (l.reduce((n, v) => n + v, 0) / l.length).toFixed(1);
  console.log(name, total, 'of 144, first after', avg(first), 's, all six after', avg(all), 's in', all.length, 'of 24 runs');
}
