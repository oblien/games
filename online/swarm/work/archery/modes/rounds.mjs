import { botMatch } from '/home/games/online/games/archery/test/helpers.mjs';
const [size=3, map='sunCourt', seed=1, n=3, level=3, verbose=1] = process.argv.slice(2).map((v) => isNaN(v) ? v : +v);
let rounds = 0, draws = 0, onehit = 0, falls = 0, len = [], why = {}, secs = [], wins = [0,0,0];
for (let s = seed; s < seed + n; s++) {
  let t0 = 0, line = [];
  const w = botMatch({ mode: 'showdown', size, map, seed: s, level, maxSeconds: 900, each: (w) => { for (const [name, d] of w.events) {
    if (name === 'phase' && d.p === 'fight') t0 = w.time;
    if (name === 'phase' && d.p === 'after') { const t = (w.time - t0) / 1000; rounds++; len.push(t); if (d.t < 0) { draws++; if (verbose) console.log('draw', t.toFixed(1), w.archers.filter(a => a.alive).map(a => `${a.hero}/${a.team}(${a.x.toFixed(0)},${a.y.toFixed(0)},${a.z.toFixed(0)} hp ${a.hp} ${a.brain.job?.k})`).join(' ')); } if (t > 45) onehit++; line.push(d.t + ':' + t.toFixed(0)); }
    if (name === 'defeat' && d.how === 'fall') falls++;
  } } });
  why[w.result?.why] = (why[w.result?.why] || 0) + 1; secs.push(Math.round(w.time / 1000)); wins[w.result?.win ?? 2] = (wins[w.result?.win ?? 2] || 0) + 1;
  if (verbose) console.log('match', s, line.join(' '), JSON.stringify(w.result), Math.round(w.time / 1000) + ' s');
}
len.sort((a, b) => a - b);
console.log('size', size, map, 'rounds', rounds, 'draws', draws, 'over 45 s', onehit, 'falls', falls, 'median round', len[len.length >> 1].toFixed(1), 'why', JSON.stringify(why), 'wins', wins.join(':'), 'secs', secs.join(' '));
