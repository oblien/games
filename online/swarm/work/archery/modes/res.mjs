import { botMatch } from '/home/games/online/games/archery/test/helpers.mjs';
import { summary } from '/home/games/online/games/archery/src/modes/results.js';
const w = botMatch({ mode: process.argv[2] ?? 'heist', size: +(process.argv[3] ?? 4), map: process.argv[4] ?? 'sunCourt', seed: 5 });
w.archers.forEach((a, i) => { a.seat = 'player:abcdefgh-1234-' + i; a.person = i < 3; });
const s = summary(w);
console.log(JSON.stringify(s).length, s.title, '|', s.sub, '|', s.why, s.score);
for (const r of s.rows) { const a = s.awards.find((x) => x.slot === r.slot); console.log(r.place, r.name, 'team', r.team, 'score', r.score, 'bank', r.banked, 'def', r.defeats, a.id, a.n); }
console.log(JSON.stringify(s.debt));
