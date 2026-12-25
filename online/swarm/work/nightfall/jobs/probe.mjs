import { deal, check, solve, REAL } from '/home/games/online/games/nightfall/src/jobs/logic.js';
import { JOBS } from '/home/games/online/games/nightfall/src/data/jobs.js';
const t0 = performance.now();
for (const kind of Object.keys(JOBS)) {
  if (!JOBS[kind].built) continue;
  let bad = 0, empty = 0, long = 0, first = null, maxT = 0;
  for (let s = 0; s < 300; s++) {
    const p = solve(kind, s * 7919 + 13);
    const len = JSON.stringify(p).length;
    if (len > 700) long++;
    let ok = false; try { ok = check(kind, s * 7919 + 13, p); } catch (e) { first ??= String(e); }
    if (!ok) { bad++; first ??= JSON.stringify(p).slice(0, 200) + ' seed ' + (s * 7919 + 13); }
    for (const e of [null, {}, { a: [] }, { m: '' }, { a: p.a?.slice(1) }]) if (check(kind, s * 7919 + 13, e)) empty++;
    if (p.a) maxT = Math.max(maxT, ...p.a.flat());
  }
  console.log(kind.padEnd(9), 'bad', bad, 'empty accepted', empty, 'too long', long, 'max', maxT, bad ? first : '');
}
console.log('ms', Math.round(performance.now() - t0), REAL.length);
