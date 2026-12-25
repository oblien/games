import { makeRoom } from '/home/games/online/games/store-clerk/test/life-kit.mjs';
const [seed, store, helpers, from, to, mode] = [Number(process.argv[2] ?? 1), process.argv[3] ?? 'corner-shop', process.argv[4] ?? 'auto', Number(process.argv[5] ?? 0), Number(process.argv[6] ?? 40), process.argv[7] ?? 'team'];
const R = makeRoom({ seed, humans: Number(process.env.HUMANS ?? 1), drive: !!process.env.HUMANS, opts: { mode, store, length: 'day', helpers } });
R.record = true;
R.step(60); R.open();
let next = 0;
R.until((S) => {
  const t = (S.t - S.round.opensAt) / 1000;
  if (t >= from && t >= next) {
    next = t + 1;
    console.log(t.toFixed(0) + 's', S.clerks.map((c) => { const m = S.life.bots[c.id]; return `${c.id}:st${c.st} ${c.x.toFixed(1)},${c.z.toFixed(1)} h${c.hold ? c.hold.k + '/' + c.hold.a : '-'} ${m?.job || '-'} p${Math.max(0, ((m?.pause ?? 0) - S.t) / 1000).toFixed(1)} s${m?.nav.stuck ?? 0}`; }).join(' | '), '||', S.npcs.map((n) => n.kind + (n.b?.mode ?? '?').slice(0, 5) + (n.ask ? '!' + n.want : '')).join(' '), '||', S.jobs.map((j) => j.k + (j.by.length ? '*' : '')).join(' '));
  }
  return t >= to || S.round.phase === 'results';
}, 300);
for (const e of R.events.filter((e) => !['earn', 'scan'].includes(e[1]) && e[0] >= R.S.round.opensAt + from * 1000)) console.log(((e[0] - R.S.round.opensAt) / 1000).toFixed(1), e[1], JSON.stringify(e[2]));
