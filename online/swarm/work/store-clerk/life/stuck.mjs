import { makeRoom } from '/home/games/online/games/store-clerk/test/life-kit.mjs';
const [store = 'corner-shop', crew = '4', seeds = '2', mode = 'team'] = process.argv.slice(2);
const tally = {};
for (let seed = 1; seed <= Number(seeds); seed++) {
  const R = makeRoom({ seed: seed * 71 + Number(crew), humans: Number(crew), drive: true, opts: { mode, store, length: 'day', helpers: 'none' } });
  R.step(10); R.open();
  const was = {};
  R.until((S) => {
    for (const c of S.clerks) {
      const m = S.life.bots[c.id]; if (!m) continue;
      const k = m.nav.stuck ?? 0;
      if (k >= 3 && (was[c.id] ?? 0) < 3) {
        const near = [...S.clerks.filter((o) => o !== c), ...S.npcs].filter((o) => Math.hypot(o.x - c.x, o.z - c.z) < 1).map((o) => (o.seat ? 'c' + o.id + 'st' + o.st + (o.hold ? 'h' + o.hold.k : '') : 'n' + o.kind + (o.b?.mode ?? '')));
        const goal = m.to ? 'to ' + m.to.k + ' ' + m.to.i : m.roam && !m.job ? 'roam' : '';
        console.log(`${store} s${seed} t${((S.t - S.round.opensAt) / 1000).toFixed(0)} c${c.id} st${c.st} job ${m.job || '-'} hold ${c.hold ? c.hold.k + '/' + c.hold.a : '-'} at ${c.x.toFixed(2)},${c.z.toFixed(2)} wp ${m.nav.wx?.toFixed(1)},${m.nav.wz?.toFixed(1)} direct ${m.nav.direct} block ${m.nav.block} left ${m.nav.left} ${goal} silly ${m.silly ?? ''} near ${near.join(' ')} m ${S.inputs[c.id]?.m.map((v) => v.toFixed(2))} v ${c.vx.toFixed(1)},${c.vz.toFixed(1)}`);
        const key = (m.job || goal || '-').replace(/\d+/g, '') + (c.hold ? ' h' : '');
        tally[key] = (tally[key] ?? 0) + 1;
      }
      was[c.id] = k;
    }
    return S.round.phase === 'results';
  }, 300);
}
console.log(tally);
