import { botMatch } from '/home/games/online/games/archery/test/helpers.mjs';
import { hatError } from '/home/games/online/games/archery/src/sim/hats.js';
import { summary } from '/home/games/online/games/archery/src/modes/results.js';
for (let i = 0; i < 8; i++) { let bad = 0; const w = botMatch({ mode: 'road', map: 'aqueduct', size: 1, seed: 3 + i, opts: { rival: i }, maxSeconds: 700, each: (w) => { if (hatError(w)) bad++; } });
  console.log(i, w.archers.map((a) => a.name + '/' + a.hero + '/L' + a.level).join(' vs '), JSON.stringify(w.mode.status(w)), Math.round(w.time / 1000) + ' s', w.result && summary(w).title, '|', w.result && summary(w).sub, 'bad', bad); }
