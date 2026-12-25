import { arena, statue, circler, brain } from '/home/games/online/games/mosslight/test/demo/events-kit.js';
import { DEFS } from '/home/games/online/games/mosslight/src/events/index.js';
const id = process.argv[2], n = +(process.argv[3] ?? 3), sizes = (process.argv[4] ?? '6').split(',').map(Number), mood = process.argv[5] ?? 'cheerful';
const mod = (await import('/home/games/online/games/mosslight/src/events/' + id + '.js')).default;
const defs = { ...DEFS, [id]: mod };
for (const bodies of sizes)
  for (let seed = 1; seed <= n; seed++) {
    const t = performance.now();
    const a = arena({ event: id, bodies, seed, defs, mood });
    a.play();
    const list = Object.entries(a.first).map(([i, s]) => i + ':' + s.toFixed(1)).join(' ');
    console.log(id, bodies, 'seed', seed, 'sec', a.seconds.toFixed(0), 'cpu', Math.round(performance.now() - t), 'snap', a.biggest, 'doc', a.biggestDoc, 'e', a.biggestE, 'warn', a.warnings.length ? a.warnings.slice(0, 2) : 0);
    console.log('   rows', a.rows.map((r) => `${r.i}=${r.points}(${r.place})`).join(' '), '| first', list);
    console.log('   nums', (a.lastNums ?? []).join(','), 'ducks', a.count('duck'), 'tosses', a.count('toss'), 'sting', a.count('sting'), a.info ?? '');
  }
