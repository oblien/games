// node fx.mjs <event> <seed> <bodies> : what happened, counted
import { arena, brain } from '/home/games/online/games/mosslight/test/demo/events-kit.js';
import { DEFS } from '/home/games/online/games/mosslight/src/events/index.js';
const id = process.argv[2], seed = +(process.argv[3] ?? 1), bodies = +(process.argv[4] ?? 6);
const mod = (await import('/home/games/online/games/mosslight/src/events/' + id + '.js')).default;
const a = arena({ event: id, bodies, seed, defs: { ...DEFS, [id]: mod } }); a.play();
const n = {}; for (const [, name, d] of a.fx) if (name === 'fx') { const k = d[0] === 'sting' ? 'sting:' + d[1] : d[0] === 'score' ? 'score:' + d[3] : d[0]; n[k] = (n[k] ?? 0) + 1; }
console.log(id, seed, bodies, JSON.stringify(n)); console.log(a.rows.map((r) => `${r.i}=${r.points}(${r.place})`).join(' '), 'seconds', a.seconds.toFixed(0), 'cpu/s');
