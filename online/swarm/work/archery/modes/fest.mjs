import { botMatch } from '/home/games/online/games/archery/test/helpers.mjs';
import { hatError } from '/home/games/online/games/archery/src/sim/hats.js';
import { summary } from '/home/games/online/games/archery/src/modes/results.js';
const [seed=1, n=1, size=3, verbose=1] = process.argv.slice(2).map(Number);
const agg = {};
for (let s = seed; s < seed + n; s++) {
  let bad = 0, steps = 0, ev = {}, from = 0, c0 = process.cpuUsage(), max = 0;
  const w = botMatch({ mode: 'festival', size, seed: s, maxSeconds: 900, each: (w) => { steps++; if (hatError(w)) bad++; max = Math.max(max, w.movers.length);
    for (const [name, d] of w.events) {
      const k = name === 'score' ? 'score:' + d.why : name === 'defeat' && d.how === 'fall' ? 'fall' : name; ev[k] = (ev[k] || 0) + 1;
      if (name === 'phase' && d.p === 'play') { from = w.time; ev = {}; }
      if (name === 'bell') { const order = Object.values(w.m.now).sort((a, b) => b - a); (agg[w.m.event] ??= []).push({ len: (w.time - from) / 1000, top: order[0], low: order.at(-1), defeats: (ev.defeat ?? 0) + (ev.fall ?? 0), falls: ev.fall ?? 0 }); if (verbose) console.log(w.m.event, ((w.time - from) / 1000).toFixed(0) + ' s', JSON.stringify(w.m.now), 'place', JSON.stringify(w.m.place), 'total', JSON.stringify(w.m.total), JSON.stringify(ev)); }
    } } });
  const c = process.cpuUsage(c0);
  console.log('seed', s, 'why', w.result?.why, 'secs', Math.round(w.time / 1000), 'hat errors', bad, 'max movers', max, 'cpu us/step', Math.round((c.user + c.system) / steps), w.result ? summary(w).title + ' | ' + summary(w).sub : '');
}
for (const k in agg) console.log(k, 'avg length', (agg[k].reduce((n, x) => n + x.len, 0) / agg[k].length).toFixed(0), 'top', (agg[k].reduce((n, x) => n + x.top, 0) / agg[k].length).toFixed(1), 'low', (agg[k].reduce((n, x) => n + x.low, 0) / agg[k].length).toFixed(1), 'defeats', (agg[k].reduce((n, x) => n + x.defeats, 0) / agg[k].length).toFixed(1), 'falls', (agg[k].reduce((n, x) => n + x.falls, 0) / agg[k].length).toFixed(1));
