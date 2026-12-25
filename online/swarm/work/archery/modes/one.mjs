import { botMatch } from '/home/games/online/games/archery/test/helpers.mjs';
import { hatError } from '/home/games/online/games/archery/src/sim/hats.js';
import { ACT } from '/home/games/online/games/archery/src/config.js';
const [mode='heist', size=3, map='sunCourt', seed=1, n=1, level=3] = process.argv.slice(2);
for (let s = +seed; s < +seed + +n; s++) {
  const ev = {}; let bad = 0, steps = 0, stuck = 0, jobs = {}; const c0 = process.cpuUsage();
  const w = botMatch({ mode, size: +size, map, seed: s, level: +level, maxSeconds: 700, each: (w) => { steps++; if (hatError(w)) bad++; for (const [name, d] of w.events) { const k = name === 'pop' ? 'pop:' + d.why : name === 'grab' && d.save ? 'save' : name === 'decree' ? 'decree' + d.on + ':' + d.k : name === 'take' ? 'take:' + d.k : name === 'over' ? 'over:' + d.why : name === 'defeat' && d.how === 'fall' ? 'fall' : name; ev[k] = (ev[k] || 0) + 1; }
    if (steps % 30 === 0) for (const a of w.archers) if (a.alive) { const k = a.brain?.job?.k ?? 'none'; jobs[k] = (jobs[k] || 0) + 1; } } });
  const c = process.cpuUsage(c0);
  console.log('seed', s, 'result', JSON.stringify(w.result), 'secs', Math.round(w.time / 1000), 'hat errors', bad, 'us/step', Math.round((c.user + c.system) / steps));
  console.log(JSON.stringify(ev)); console.log('jobs', JSON.stringify(jobs));
  console.log(w.archers.map((a) => `${a.name}/${a.hero}/${a.team} def ${a.c.defeats} down ${a.c.downs} bank ${a.c.banked} rob ${a.c.robbed} acc ${(a.c.hits / a.c.shots).toFixed(2)} (${a.c.shots}) heads ${a.c.heads}`).join('\n'));
}
