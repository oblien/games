import { match } from '/home/games/online/games/katun-3d/test/content-helpers.mjs';
import { step } from '/home/games/online/games/katun-3d/src/sim/sim.js';
import { packSnapshot, BUDGET } from '/home/games/online/games/katun-3d/src/protocol.js';
import { saveMatch, share } from '/home/games/online/games/katun-3d/src/sim/state.js';
const MS = 1000 / 30;
const years = +(process.argv[2] ?? 2), seed0 = +(process.argv[3] ?? 1), opts = JSON.parse(process.argv[4] ?? '{}');
const T = { steps: 0, ms: 0, max: 0, snap: 0, check: 0 }, tot = {};
for (let y = 0; y < years; y++) {
  const ev = {}, why = {}, hit = {}, at = {};
  let g;
  g = match({ seed: seed0 + y, ...opts, emit: (n, d) => {
    ev[n] = (ev[n] ?? 0) + 1;
    if (n === 'bank') why[d.why] = (why[d.why] ?? 0) + d.n;
    if (n === 'hit') hit[d.why] = (hit[d.why] ?? 0) + 1;
    if (n === 'collar' && d.from >= 0) ev.stolen = (ev.stolen ?? 0) + 1;
    if (n === 'wolf') ev['wolf ' + d.what] = (ev['wolf ' + d.what] ?? 0) + 1;
    if (n === 'bear') ev['bear ' + d.what] = (ev['bear ' + d.what] ?? 0) + 1;
    if (n === 'bato') ev['bato ' + d.what] = (ev['bato ' + d.what] ?? 0) + 1;
    if (n === 'caravan') ev['caravan ' + d.what] = (ev['caravan ' + d.what] ?? 0) + 1;
  } });
  const log = [];
  let kind = '', n = 0;
  while (!g.over && n < 15000) {
    const t0 = performance.now();
    step(g, 1 / 30, (g.clock += MS));
    const d = performance.now() - t0;
    T.ms += d; T.steps++; if (d > T.max) T.max = d;
    if (++n % 30 === 0) { T.snap = Math.max(T.snap, packSnapshot(g.m).length); T.check = Math.max(T.check, JSON.stringify(saveMatch(g.m)).length); }
    for (const l of [g.m.bodies, g.m.animals, g.m.items, g.m.beasts]) for (const o of l) if (!Number.isFinite(o.x + o.z + o.up + o.yaw)) throw Error('NaN ' + JSON.stringify(o));
    if (g.m.kind !== kind) { kind = g.m.kind; if (kind === 'count') log.push(['Sp', 'Su', 'Au', 'Wi'][g.m.season] + ' ' + g.m.count.slice(0, g.m.houses).join('/') + ' tot ' + g.m.houseList.slice(0, g.m.houses).map((h) => h.banked).join('/') + ' lost ' + g.m.animals.filter((a) => a.mode === 'lost').length); }
  }
  console.log('YEAR', seed0 + y, log.join(' | '));
  console.log('  stars', JSON.stringify(why), 'hits', JSON.stringify(hit));
  console.log('  ', Object.entries(ev).sort().map(([k, v]) => k + ':' + v).join(' '));
  console.log('   built', g.m.homes.map((h) => h.built.join('+') + (h.site ? '(' + h.site.id + ' ' + h.site.wood + ',' + h.site.stone + ')' : '')).join(' / '));
}
console.log('step avg', (T.ms / T.steps).toFixed(3), 'max', T.max.toFixed(1), 'snapshot', T.snap, 'checkpoint', T.check);
