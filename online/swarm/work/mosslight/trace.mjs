import { arena } from '/home/games/online/games/mosslight/test/demo/events-kit.js';
import { DEFS } from '/home/games/online/games/mosslight/src/events/index.js';
const id = process.argv[2], seed = +(process.argv[3] ?? 1), bodies = +(process.argv[4] ?? 6), from = +(process.argv[5] ?? 0), to = +(process.argv[6] ?? 12), every = +(process.argv[7] ?? 1);
const mod = (await import('/home/games/online/games/mosslight/src/events/' + id + '.js')).default;
const a = arena({ event: id, bodies, seed, defs: { ...DEFS, [id]: mod } });
a.start();
let next = from;
a.run(to + 1, () => {
  const g = a.g;
  if (!a.ev) return true;
  if (g.time >= next - 0.02) {
    next += every;
    console.log('t', g.time.toFixed(1), g.all.map((q) => `${q.i}${q.local < 0 ? '*' : ''}[${q.body.x.toFixed(1)},${q.body.y.toFixed(1)},${q.body.z.toFixed(1)} ${q.st.form === 'traveller' ? '' : q.st.form}${q.st.out ? 'OUT' : ''} g${g.mind(q.i).goal ?? '-'} d${q.st.drops} s${q.st.score}]`).join(' '), JSON.stringify(g.e).slice(0, 200), g.nums.join());
  }
});
