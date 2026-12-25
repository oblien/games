import * as R from './gen/rules.mjs'; import * as W from './gen/world.mjs'; import crypto from 'node:crypto';
const h = (o) => crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 10);
// a bot that plays the ORIGINAL rules through their public verbs only
function bot(s, t) { const P = R.plots(s);
  const tryBuild = (k) => { if (P.some((p) => p?.kind === k)) return; const at = R.findSpot(s, k); if (at) R.placeBuilding(s, k, at); };
  P.forEach((p, i) => { if (p && R.isWild(p.kind) && !p.wait && p.kind !== 'pasture') R.work(s, i); });
  if (s.season !== 3 && s.destination < 0) { const i = P.findIndex((p) => p?.kind === 'pasture' && !p.wait); if (i >= 0) R.work(s, i); }
  for (const k of [['pen', 'haystack', 'garden', 'sawmill'], ['hut', 'dairy'], ['barn', 'spring', 'sawmill'], []][s.season]) tryBuild(k);
  R.shear(s); if (s.stock.milk >= 2) R.craft(s, 5); if (s.stock.rye) R.craft(s, 4); if (s.season === 2 && !s.trades) { R.barter(s, 0) || R.barter(s, 3); }
  P.forEach((p, i) => { if (p?.kind === 'garden') { R.plant(s, i, 0); R.tend(s, i); } }); for (let n = 0; n < 3; n++) R.deliver(s, n);
  if (s.season === 3) { R.doWinterChore(s, 'heat'); R.doWinterChore(s, 'feed'); } if (s.threat && !s.threat.result) R.resolveThreat(s, true); R.claimGoal(s); R.pairSheep(s, 0, 0);
  if (R.canAdvance(s)) { R.advanceSeason(s); return true; } return false; }
function play(region, seconds, dt = 1 / 30) { const s = R.newGame(region); const log = []; let steps = 0; const t0 = performance.now(); for (let t = 0; t < seconds; t += dt) { R.step(s, dt); s.events.length = 0; steps++; if (steps % 30 === 0 && bot(s, t)) log.push(`${s.year}/${s.season}@${t.toFixed(0)}s`); } return { s, log, us: ((performance.now() - t0) / steps * 1000).toFixed(1) }; }
for (const r of [0, 1, 2]) { const a = play(r, 900), b = play(r, 900); console.log(`region ${r}: 900 s played, ${a.us} us/step incl. bot, deterministic=${h(a.s) === h(b.s)}, seasons=${a.log.length}, sheep=${a.s.sheep.length}, rep=${a.s.reputation}, valid=${R.validState(a.s)}`); if (!r) console.log('  seasons', a.log.slice(0, 10).join(' ')); }
const s0 = R.newGame(0); const sizes = (s) => Object.entries(s).map(([k, v]) => [k, JSON.stringify(v)?.length ?? 0]).sort((a, b) => b[1] - a[1]).slice(0, 7).map((x) => x.join(':')).join(' '); console.log('new game JSON bytes', JSON.stringify(s0).length, '| biggest', sizes(s0)); const late = play(0, 900).s; console.log('after 900 s JSON bytes', JSON.stringify(late).length, '| biggest', sizes(late));
console.log('validates round trip', R.validState(JSON.parse(JSON.stringify(late))));
// walker + path on the real land with real obstacles
import { stubInk } from './measure.mjs';
