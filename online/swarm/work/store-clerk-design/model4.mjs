// Pacing model: customers, tills, stock and incidents as queues; clerks as workers with real walking distances from the maps.
import fs from 'node:fs';
const ST = JSON.parse(fs.readFileSync('stats.json'));
const rng = (s) => () => ((s = Math.imul(s ^ s >>> 15, 1 | s), s ^= s + Math.imul(s ^ s >>> 7, 61 | s), (s ^ s >>> 14) >>> 0) / 4294967296 + (s = s + 0x6D2B79F5 | 0) * 0);
function mul(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const DAYS = [
  { n: 'Mon', map: 'corner-shop', T: 150, pat: 42, thieves: [50], fights: [], goats: [], trucks: [], crates: [], cakes: [], boss: [70], rush: [105] },
  { n: 'Tue', map: 'big-box', T: 180, pat: 40, thieves: [130], fights: [55], goats: [110], trucks: [20], crates: [20], cakes: [], boss: [80], rush: [150] },
  { n: 'Wed', map: 'the-hatch', T: 180, pat: 40, thieves: [50, 52], fights: [], goats: [], trucks: [15, 100], crates: [100], cakes: [], boss: [75], rush: [105, 150] },
  { n: 'Thu', map: 'deep-freeze', T: 180, pat: 38, thieves: [40], fights: [85], goats: [120], trucks: [], crates: [], cakes: [60], boss: [95], rush: [145] },
  { n: 'Fri', map: 'the-ferry', T: 180, pat: 36, thieves: [50, 110], fights: [70], goats: [], trucks: [15], crates: [], cakes: [130], boss: [95], rush: [30, 150] },
  { n: 'Sat', map: 'night-shift', T: 210, pat: 34, thieves: [100], fights: [140], goats: [30, 120], goats4: [32, 122], trucks: [70], crates: [70], cakes: [], boss: [90, 160], rush: [60, 165] },
];
const PRICE = [12, 15, 20, 18, 8, 14, 10, 16];
export const SKILL = { novice: { eff: .44, gap: 2.2, scan: 1.45, fail: .15 }, regular: { eff: .6, gap: 1.3, scan: 1.15, fail: .08 }, expert: { eff: .85, gap: .6, scan: .85, fail: .03 } };
export const LIMIT = N => N <= 3 ? 5 : N <= 5 ? 6 : 7;
export const VAN = N => N <= 2 ? 80 : N <= 4 ? 50 : N <= 6 ? 34 : 25;
export const MULT = N => ({ thief: Math.ceil(N / 3), fight: N >= 6 ? 2 : 1, goat: N >= 6 ? 2 : 1, crate: N >= 5 ? 2 : 1 });
export function run(day, N, perMin, skill, seed, humansCap = 99) {
  const r = mul(seed), D = DAYS[day], M = ST[D.map], S = SKILL[skill], eff = S.eff * (1 - .03 * (N - 1)), dt = .1, np = M.shelves;
  const stock = Array(np).fill(8), incoming = Array(np).fill(0), down = Array(np).fill(0); let cust = [], cash = 0, slips = 0, served = 0, arrived = 0, peak = 0, lost = 0;
  const tills = Array.from({ length: M.tills }, () => ({ clerk: null, q: [], prog: 0 })); const clerks = Array.from({ length: N }, () => ({ busy: 0, done: null, till: -1, gap: 0 })); let jobs = [], next = 2, idle = 0;
  const cap = Math.round(6 + 1.25 * N); const arrive = (t) => { if (cust.length >= cap) return; const n = (r() < .45 ? 1 : r() < .73 ? 2 : 3) + (N >= 5 && r() < .5 ? 1 : 0); arrived++; cust.push({ want: Array.from({ length: n }, () => Math.floor(r() * np)), got: 0, val: 0, pat: D.pat * (.8 + .4 * r()), max: D.pat, st: 'walk', t: M.entranceToShelf / 3.5 + 1.5 }); };
  const add = (kind, o) => jobs.push({ kind, need: 1, work: 5, pri: 5, until: 1e9, ...o }); const at = (list, t) => list.filter(x => Math.abs(x - t) < dt / 2).length;
  let streak = 0, worst = 0, nextVan = day ? 25 : 40, nextSpill = 25 + 20 * r(), nextDown = 40 + 40 * r();
  for (let t = 0; t < D.T + 10; t += dt) {
    const open = t < D.T;
    if (open && t >= next) { arrive(t); { const waiting = cust.filter(c => c.st === 'queue' || (c.st === 'pick')).length; next = t + (60 / perMin) * (.6 + .8 * r()) * (t < 30 ? 1.35 : 1) * (waiting > 1.25 * N ? 3 : waiting > .8 * N ? 1.6 : 1); } }
    if (open) { for (let i = at(D.rush, t) * Math.round(2 + .5 * N); i > 0; i--) arrive(t);
      const X = MULT(N); if ((day > 0 || N >= 4) && t > 25 && t >= nextVan && t < D.T - 40) { nextVan = t + VAN(N); add('van', { work: 12, need: 2, pri: 4.6, until: t + 50 }); for (let k = 0; k < 5; k++) { const p = Math.floor(r() * np); if (stock[p]) stock[p]--; } } for (let i = at(D.thieves, t) * X.thief; i > 0; i--) add('thief', { work: 5, pri: 9, until: t + 13 }); for (let i = at(D.fights, t) * X.fight; i > 0; i--) { add('fight', { work: 7, pri: 7, until: t + 45 }); add('fight', { work: 7, pri: 7, until: t + 45 }); }
      for (let i = at(D.goats, t) * X.goat + (N >= 4 && D.goats4 ? at(D.goats4, t) : 0); i > 0; i--) add('goat', { work: 8, pri: 6 }); for (let i = at(D.trucks, t) * (2 + Math.ceil(N / 2)); i > 0; i--) add('box', { work: 4.6, pri: 2, until: t + 40 });
      for (let i = at(D.crates, t) * X.crate; i > 0; i--) add('crate', { work: 8, need: Math.min(2, N), pri: 3, until: t + 45 }); for (let i = at(D.cakes, t); i > 0; i--) add('cake', { work: 13, need: Math.min(2, N), pri: 4, until: t + 45 });
      if (at(D.boss, t)) { for (const c of clerks) c.gap += 2.5; if (r() < .55) cash -= 25; }
      if (t > nextSpill) { nextSpill = t + (26 + 20 * r()) / (1 + N * .08); add('spill', { work: 5.5, pri: 4 }); } if (t > nextDown) { nextDown = t + 45 + 40 * r(); const p = Math.floor(r() * np); down[p] = 1; add('down', { work: 3.2, pri: 5.5, p }); } }
    for (const j of jobs) { if (j.kind === 'goat' && !j.on && r() < dt / 1.5) { const p = Math.floor(r() * np); if (stock[p]) stock[p]--; } if (t > j.until && !j.on) { j.dead = 1; if (j.kind === 'thief') { cash -= 30; lost++; } if (j.kind === 'fight') slips += .5; } } jobs = jobs.filter(j => !j.dead);
    for (const c of cust) {
      if (c.st === 'walk') { c.t -= dt; if (c.t <= 0) { if (c.got >= c.want.length) { let b = tills[0]; for (const T of tills) if (T.q.length + (T.clerk ? 0 : 1.5) < b.q.length + (b.clerk ? 0 : 1.5)) b = T; b.q.push(c); c.st = 'queue'; } else c.st = 'pick'; } }
      else if (c.st === 'pick') { const p = c.want[c.got]; if (stock[p] > 0 && !down[p]) { stock[p]--; c.val += PRICE[p]; c.got++; c.st = 'walk'; c.t = (c.got >= c.want.length ? M.shelfToTill : 5) / 3.5 + 1.2; } else { c.pat -= dt; } }
      else if (c.st === 'queue') c.pat -= dt * (tills.some(T => T.q[0] === c && T.clerk) ? 0 : 1);
      if (c.pat <= 0) { c.dead = 1; slips++; streak = 0; worst = Math.max(worst, slips); if (r() < .5) add('calm', { work: 4, pri: 5, until: t + 15 }); for (const T of tills) T.q = T.q.filter(x => x !== c); }
    }
    for (const T of tills) if (T.clerk && T.q.length) { T.prog += dt; const c = T.q[0]; if (T.prog >= c.want.length * S.scan + 1.2) { T.prog = 0; T.q.shift(); c.dead = 1; served++; if (++streak >= 8) { streak = 0; if (slips >= 1) slips--; } cash += c.val * (1 + .5 * Math.max(0, c.pat / c.max)) * (t > D.T - 20 ? 1.5 : 1); } }
    cust = cust.filter(c => !c.dead); peak = Math.max(peak, cust.length); if (!open && !cust.some(c => c.st === 'queue')) break;
    for (const c of clerks) {
      if (c.till >= 0) { const T = tills[c.till]; const urgent = jobs.some(j => j.kind === 'thief' && !j.on) && N < 3; if (!T.q.length || (urgent && T.q.length < 2)) { c.wait = (c.wait || 0) + dt; if (c.wait > 1.5) { T.clerk = null; c.till = -1; c.wait = 0; } } else c.wait = 0; continue; }
      if (c.busy > 0) { c.busy -= dt; if (c.busy <= 0 && r() < S.fail) { c.busy = 3; continue; } if (c.busy <= 0) { c.done?.(); c.done = null; c.gap = S.gap * (.5 + r()) + (r() < .1 ? 3 : 0); } continue; }
      if (c.gap > 0) { c.gap -= dt; continue; }
      const opt = []; tills.forEach((T, i) => { if (!T.clerk && T.q.length) opt.push({ pri: 5 + T.q.length, till: i }); });
      for (const j of jobs) if ((j.on || 0) < j.need) opt.push({ pri: j.pri + (j.on ? 3 : 0), j });
      for (let p = 0; p < np; p++) if (stock[p] + incoming[p] * 5 <= 3 && !down[p]) opt.push({ pri: stock[p] === 0 ? 6.5 : 4.5 - stock[p] * .4, p });
      if (!opt.length) { idle += dt; continue; } opt.sort((a, b) => b.pri - a.pri); const o = opt[0];
      if (o.till !== undefined) { tills[o.till].clerk = c; c.till = o.till; }
      else if (o.j) { const j = o.j; j.on = (j.on || 0) + 1; c.busy = j.work / eff; c.done = () => { if (j.closed) return; j.closed = 1; j.dead = 1; cash += { thief: 25, fight: 15, goat: 25, box: 5, crate: 30, cake: r() < .7 ? 150 : 0, van: 120, spill: 8, down: 5, calm: 0 }[j.kind]; if (j.kind === 'down') down[j.p] = 0; }; }
      else { incoming[o.p]++; c.busy = (.7 * M.stockToShelf / 4.6 + M.stockToShelf / 4.07 + 1.4) / eff; c.done = () => { incoming[o.p]--; stock[o.p] = Math.min(10, stock[o.p] + 5); }; }
    }
  }
  return { cash, slips, worst, served, arrived, peak, idle: idle / (N * D.T), lost };
}
export const many = (d, N, a, sk, n = 120) => { const o = []; for (let i = 0; i < n; i++) o.push(run(d, N, a, sk, 1000 + i * 77)); const q = (k, p) => o.map(x => x[k]).sort((a, b) => a - b)[Math.floor(p * (n - 1))], m = k => o.reduce((s, x) => s + x[k], 0) / n; return { cash: q('cash', .5), c20: q('cash', .2), c80: q('cash', .8), slips: m('slips'), served: m('served'), arrived: m('arrived'), peak: q('peak', .95), idle: m('idle'), closed: o.filter(x => x.worst >= LIMIT(N)).length / n }; };


const RATE = { 2: 9, 3: 13, 4: 17, 5: 17, 6: 20, 7: 22, 8: 24 }, DF = [1.35, 1, 1.1, .95, 1.05, .9], Ns = [2, 3, 4, 5, 6, 7, 8];
const all = {}; const r50 = v => Math.round(v / 50) * 50;
for (let d = 0; d < 6; d++) { console.log(DAYS[d].n); for (const N of Ns) { const a = +(RATE[N] * DF[d]).toFixed(1), V = many(d, N, a, 'novice', 70), R = many(d, N, a, 'regular', 70), X = many(d, N, a, 'expert', 70);
  all[d + ',' + N] = { V, R, X }; if (d === 5 || N === 7) console.log(`  N${N} ${a}/min served ${V.served.toFixed(0)} ${R.served.toFixed(0)} ${X.served.toFixed(0)} | cash nov ${V.c20.toFixed(0)}-${V.cash.toFixed(0)} reg ${R.c20.toFixed(0)}-${R.cash.toFixed(0)}-${R.c80.toFixed(0)} exp ${X.c20.toFixed(0)}-${X.cash.toFixed(0)} | closed ${(V.closed*100).toFixed(0)}% ${(R.closed*100).toFixed(0)}% ${(X.closed*100).toFixed(0)}% | idle ${(V.idle*100).toFixed(0)} ${(R.idle*100).toFixed(0)} ${(X.idle*100).toFixed(0)}% | peak ${R.peak}`); } }
// thresholds = base for four clerks x crew factor
const s1 = d => N => all[d + ',' + N].V.c20 * .95, s2 = d => N => (all[d + ',' + N].V.cash + all[d + ',' + N].R.cash) / 2, s3 = d => N => all[d + ',' + N].R.c80 * 1.03;
const k = {}; for (const N of Ns) { let v = 0, c = 0; for (let d = 0; d < 6; d++) for (const f of [s1, s2, s3]) { v += f(d)(N) / f(d)(4); c++; } k[N] = +(v / c).toFixed(2); }
console.log('crew factor', JSON.stringify(k)); for (let d = 0; d < 6; d++) console.log(DAYS[d].n, 'for 4 clerks:', [s1, s2, s3].map(f => r50(f(d)(4))).join(' / '), ' worst fit', Math.max(...Ns.flatMap(N => [s1, s2, s3].map(f => Math.abs(f(d)(4) * k[N] / f(d)(N) - 1)))).toFixed(2));

// how often does each skill level reach each star with the published table (base x crew factor)?
const K = { 2: .48, 3: .75, 4: 1, 5: 1.2, 6: 1.4, 7: 1.55, 8: 1.75 }, BASE = [[1400, 1800, 2250], [1400, 1900, 2350], [1500, 2000, 2500], [1400, 1850, 2300], [1600, 2100, 2550], [1400, 2000, 2550]];
for (const sk of ['novice', 'regular', 'expert']) { const line = []; for (let d = 0; d < 6; d++) { let c = [0, 0, 0, 0], n = 0; for (const N of Ns) for (let i = 0; i < 30; i++) { const o = run(d, N, RATE[N] * DF[d], sk, 5000 + i * 91), shut = o.worst >= LIMIT(N); let st = 0; if (!shut) BASE[d].forEach((b, j) => { if (o.cash >= b * K[N]) st = j + 1; }); c[st]++; n++; } line.push(DAYS[d].n + ' ' + c.map(v => Math.round(v / n * 100)).join('/')); } console.log(sk.padEnd(8), '% with 0/1/2/3 stars:', line.join('  ')); }
