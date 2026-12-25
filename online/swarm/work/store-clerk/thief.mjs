import { makeRoom } from '/home/games/online/games/store-clerk/test/life-kit.mjs';
const R = makeRoom({ seed: 1, humans: 3, drive: true, opts: { store: 'corner-shop', length: 'day', helpers: 'none' } });
R.step(60); R.open();
let next = 52;
R.until((S) => {
  const t = (S.t - S.round.opensAt) / 1000;
  if (t >= next) { next = t + 2; const n = S.npcs.find((k) => k.kind === 5); if (n) console.log(t.toFixed(0), n.st, n.x.toFixed(2), n.z.toFixed(2), JSON.stringify({ ...n.b, nav: { stuck: n.b.nav.stuck, wx: n.b.nav.wx, wz: n.b.nav.wz, left: n.b.nav.left } }), 'pallets', JSON.stringify(S.pallets.map((p) => p.stack)), JSON.stringify(S.racks.map((r) => r.slots.filter((s) => s).length))); }
  return t > 80;
}, 300);
