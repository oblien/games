import { arena, dist } from '/home/games/online/games/katun-3d/test/helpers.mjs';
/** Like a person: takes whatever stands furthest behind among the sheep nearby, sweeps, shouts when three are in front */
export function sweeper(s, b, herd, p, mind) {
  const { gate } = s.g.ground.map.homes[p], out = herd.filter((a) => a.fold !== p && !['carried', 'lost'].includes(a.mode));
  if (!out.length) return s.stick(b, 0, 0);
  const score = (a) => dist(a, gate) * 1.0 - dist(a, b) * 0.6 + (mind.q === a.id ? 2 : 0) - (a.mode === 'follow' ? 5 : 0);
  const q = out.reduce((w, a) => (score(a) > score(w) ? a : w));
  mind.q = q.id;
  const d = dist(q, gate) || 1, ux = (gate.x - q.x) / d, uz = (gate.z - q.z) / d;
  const along = (b.x - q.x) * ux + (b.z - q.z) * uz, side = (b.x - q.x) * -uz + (b.z - q.z) * ux;
  let x = q.x + ux * 0.5, z = q.z + uz * 0.5;
  if (along > -0.6) { const w = (Math.sign(side || 1)) * (along > 0.4 ? 2.6 : 1.4); x = q.x - ux * 2 - uz * w; z = q.z - uz * 2 + ux * w; }
  const e = Math.hypot(x - b.x, z - b.z) || 1;
  s.stick(b, (x - b.x) / e, (z - b.z) / e);
  const front = out.filter((a) => dist(a, b) < 6 && ((a.x - b.x) * ux + (a.z - b.z) * uz) / dist(a, b) > 0.8).length;
  if (front >= 2 && s.now > b.shoutAt && ((Math.sin(b.yaw) * ux + Math.cos(b.yaw) * uz) > 0.8)) s.g.press(b, 'shout');
}
if (process.argv[1].endsWith('herd5.mjs')) for (const [name, every, err] of [['sharp', 1, 0], ['normal', 9, 0.35], ['clumsy', 15, 0.8]]) {
  let total = 0, half = 0, first = [], all = [];
  for (const P of [0, 1, 2]) for (let seed = 1; seed <= 8; seed++) {
    const s = arena({ seed, t: 1000 }), herd = [], mind = {};
    for (let i = 0; i < 6; i++) herd.push(s.sheep({ x: s.g.rng.range(-8, 8), z: s.g.rng.range(-5, 1), until: 0 }));
    const b = s.man({ x: 0, z: 1, house: P });
    let n = 0, k = 0;
    s.run(20000, () => {
      if (n++ % every === 0) { sweeper(s, b, herd, P, mind); const a = Math.atan2(b.input.x, b.input.z) + s.g.rng.range(-err, err), m = Math.hypot(b.input.x, b.input.z); s.stick(b, Math.sin(a) * m, Math.cos(a) * m); }
      const now = herd.filter((a) => a.fold === P).length;
      if (n === 300) half += now;
      if (now > 0 && !k) first.push(n / 30), (k = 1);
      if (now === 6 && k === 1) all.push(n / 30), (k = 2);
    });
    total += herd.filter((a) => a.fold === P).length;
  }
  const avg = (l) => (l.reduce((n, v) => n + v, 0) / l.length).toFixed(1);
  console.log(name, half, 'after 10 s,', total, 'of 144 after 20 s, first after', avg(first), 's, all six after', avg(all), 's in', all.length, 'of 24 runs');
}
