import { deal, check, solve, REAL } from '/home/games/online/games/nightfall/src/jobs/logic.js';
import { createRng } from '/home/games/online/shared/rng.js';
for (const k of REAL) {
  let good = 0, size = 0, shuffled = 0, rnd = 0, cross = 0;
  for (let s = 0; s < 200; s++) {
    const seed = s * 7919 + 13, p = solve(k, seed), rng = createRng(s);
    if (check(k, seed, p)) good++;
    size = Math.max(size, JSON.stringify(p).length);
    if (p.a) { let q = rng.shuffle(p.a); if (JSON.stringify(q) === JSON.stringify(p.a)) q = [...p.a].reverse(); if (check(k, seed, { a: q })) shuffled++;
      const lim = p.a[0].map((_, c) => Math.max(...p.a.map((r) => r[c])) + 1);
      if (check(k, seed, { a: p.a.map((r) => r.map((v, c) => rng.int(0, lim[c]))) })) rnd++; 
    } else { if (check(k, seed, { m: [...p.m].reverse().join('') })) shuffled++; if (check(k, seed, { m: 'f'.repeat(25) })) rnd++; }
    if (check(k, seed, solve(k, seed + 1))) cross++;
  }
  console.log(k.padEnd(9), 'solved', good, 'max', size, 'shuffled ok', shuffled, 'random ok', rnd, 'other seed ok', cross);
}
