import { makeRoom } from '/home/games/online/games/store-clerk/test/life-kit.mjs';
const seed = Number(process.argv[2] ?? 1), store = process.argv[3] ?? 'corner-shop', helpers = process.argv[4] ?? 'auto', mode = process.argv[5] ?? 'team', verbose = process.argv.includes('-v');
const t0 = performance.now();
const R = makeRoom({ seed, humans: Number(process.env.HUMANS ?? 1), drive: !!process.env.HUMANS, opts: { mode, ...(mode === 'team' || store !== 'x' ? { store } : {}), length: 'day', helpers } });
R.record = true;
R.step(150);
console.log('break', R.S.clerks.length, R.S.round.phase, R.S.lobby.phase);
R.open();
console.log('open at', R.ctx.time | 0, R.S.round.map, 'crew', R.S.round.crew, 'stars', R.S.round.stars);
// the human is asleep: put them away so that only the bots count
let last = 0, idle = {}, worst = 0;
R.until((S) => {
  if (S.t - last > 15000) { last = S.t; console.log(((S.t - S.round.opensAt) / 1000) | 0, 'cash', S.cash.join('/'), 'slips', S.slips.join('/'), 'npcs', S.npcs.length, 'items', S.items.length, 'spills', S.spills.length, 'jobs', S.jobs.map((j) => j.k + (j.by.length ? '*' : '')).join(' ')); if (verbose) for (const c of S.clerks) console.log('   ', c.id, c.st, c.x.toFixed(1), c.z.toFixed(1), JSON.stringify(c.hold), S.life.bots[c.id]?.job, 'stuck', S.life.bots[c.id]?.nav.stuck); }
  for (const c of S.clerks) worst = Math.max(worst, S.life.bots[c.id]?.nav.stuck ?? 0);
  return S.round.phase === 'results';
}, 300);
console.log('phase', R.S.round.phase, 'lobby', R.S.lobby.phase, 'worst stuck', worst, 'ms', (performance.now() - t0) | 0);
console.log(JSON.stringify(R.S.round.result, null, 1).slice(0, 3500));
console.log(R.counts);
if (verbose) for (const e of R.events.filter((e) => ['say'].includes(e[1]))) console.log(e[0], JSON.stringify(e[2]));
