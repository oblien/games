// node balance.mjs <event> <seeds> <bodies,..> [mood] : who wins, how fast, how close
import { arena, statue, circler, sprinkler, brain } from '/home/games/online/games/mosslight/test/demo/events-kit.js';
import { DEFS } from '/home/games/online/games/mosslight/src/events/index.js';
const id = process.argv[2], n = +(process.argv[3] ?? 5), sizes = (process.argv[4] ?? '2,4,6,8').split(',').map(Number), mood = process.argv[5] ?? 'cheerful', who = process.argv[6] ?? 'brain', from = +(process.argv[7] ?? 1), mode = process.argv[8] ?? 'island';
const mod = (await import('/home/games/online/games/mosslight/src/events/' + id + '.js')).default, defs = { ...DEFS, [id]: mod };
const first = { statue, circler, sprinkler, brain }[who];
for (const bodies of sizes) {
  const wins = {}, secs = [], firsts = [], zero = new Set(), score = {}, all = [], t = performance.now(); let snap = 0, doc = 0, e = 0, warn = 0, places = [];
  for (let seed = from; seed < from + n; seed++) {
    const a = arena({ event: id, bodies, seed, defs, mood, mode, policy: [first, ...Array(7).fill(brain)] });
    a.play();
    secs.push(a.seconds | 0); firsts.push(Math.min(...Object.values(a.first), 99)); warn += a.warnings.length;
    snap = Math.max(snap, a.biggest); doc = Math.max(doc, a.biggestDoc); e = Math.max(e, a.biggestE);
    const top = Math.min(...a.rows.map((r) => r.place ?? 1));
    for (const r of a.rows) { score[r.i] = (score[r.i] ?? 0) + r.points; if (r.place === top) wins[r.i] = (wins[r.i] ?? 0) + 1; }
    places.push(a.rows.findIndex((r) => r.i === 0) + 1);
    all.push(a.rows.map((r) => r.points).join('/'));
  }
  console.log(`${id} ${bodies} ${mood} p0=${who} | sec ${secs.join()} | first ${firsts.map((v) => v.toFixed(1)).join()} | wins ${JSON.stringify(wins)} | avg ${Object.values(score).map((v) => (v / n).toFixed(0)).join()} | p0 places ${places.join()} | snap ${snap} doc ${doc} e ${e} warn ${warn} | cpu ${((performance.now() - t) / 1000).toFixed(1)}s`);
  if (process.env.ROWS) console.log('   ' + all.join('  '));
}
