import { bare } from '/home/games/online/games/mosslight/test/harness.mjs';
const wins = {}; let secs = 0; const t = Date.now();
for (let n = 0; n < 6; n++) {
  const b = bare({ people: 1, locals: 7 }); b.think = (q, g) => { const m = g.mind(q.i); m.begin(1 / 30); m.wander(-53, 31, 8); return m.want; };
  b.run(1); b.act('ring', { event: 'hotduck' });
  let at = 0; b.run(200, () => (at++, b.last)); secs += at / 30;
  const w = b.last.rows[0]; const name = b.seat(w.i).name; wins[name] = (wins[name] ?? 0) + 1; console.log((at / 30).toFixed(0) + 's', b.last.rows.map((r) => b.seat(r.i).name).join(' > '));
}
console.log(secs.toFixed(0), 'virtual s in', Date.now() - t, 'ms', JSON.stringify(wins));
