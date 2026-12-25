import { botMatch } from '/home/games/online/games/archery/test/helpers.mjs';
import { hatError } from '/home/games/online/games/archery/src/sim/hats.js';
const n = +process.argv[2] || 12, ev = {}; let wins = [0, 0, 0], times = [], score = [], bad = 0, steps = 0, t0 = performance.now(), byWhy = {};
for (let i = 0; i < n; i++) {
  const w = botMatch({ seed: i + 1, size: +process.argv[3] || 3, map: process.argv[4] || 'sunCourt', each: (w) => { steps++; if (hatError(w)) bad++; for (const [name] of w.events) ev[name] = (ev[name] || 0) + 1; } });
  wins[w.result?.win ?? 2]++; times.push(Math.round(w.time / 1000)); score.push((w.result?.score ?? []).join(':')); byWhy[w.result?.why] = (byWhy[w.result?.why] || 0) + 1;
}
console.log('wins', wins, 'why', byWhy, 'times', times.join(' '), 'score', score.join(' '), 'hat errors', bad, 'us/step', Math.round((performance.now() - t0) * 1000 / steps));
console.log(Object.fromEntries(Object.entries(ev).map(([k, v]) => [k, +(v / n).toFixed(1)])));
