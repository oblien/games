// Glow economy: placement table, team pay, multipliers, interludes, finale, medals.
let seed = 7; const R = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const N = () => Math.sqrt(-2 * Math.log(R() + 1e-12)) * Math.cos(2 * Math.PI * R());
const place = [30, 24, 19, 15, 12, 9, 7, 5];
const order = (v) => v.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]).map((a) => a[1]);
const weighted = (w) => { let t = R() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) if ((t -= w[i]) <= 0) return i; return w.length - 1; };
function festival(n, days, o) {
  const skill = Array.from({ length: n }, () => N() * 0.6), glow = Array(n).fill(0); let leads = 0, lastLead = -1;
  const perf = (i) => skill[i] + N();
  for (let e = 0; e < days; e++) {
    const mult = e === days - 1 ? o.last : 1, kind = R();
    if (n >= 4 && kind < 0.35) { const rank = order(glow), team = Array(n); rank.forEach((id, k) => (team[id] = [0, 1, 1, 0][k % 4])); const s = [0, 0], c = [0, 0], pf = skill.map((_, i) => perf(i)); pf.forEach((v, i) => { s[team[i]] += v; c[team[i]]++; }); const w = s[0] / c[0] > s[1] / c[1] ? 0 : 1; const mvp = [0, 1].map((t) => order(pf.map((v, i) => (team[i] === t ? v : -99)))[0]); for (let i = 0; i < n; i++) glow[i] += ((team[i] === w ? 26 : 12) + (mvp.includes(i) ? 4 : 0)) * mult; }
    else order(skill.map((_, i) => perf(i))).forEach((id, k) => (glow[id] += place[k] * mult));
    if (e % 2 === 0) { const w = skill.map((s) => Math.exp(s * 0.5)); for (let k = 0; k < 5; k++) glow[weighted(w)] += 17 / 5; glow[weighted(w)] += 10; }
    else for (let c = 0; c < 3; c++) { for (let i = 0; i < n; i++) if (R() < 0.75) glow[i] += 3; glow[Math.floor(R() * n)] += 2; }
    const l = order(glow)[0]; if (l !== lastLead) leads++; lastLead = l;
  }
  const before = order(glow), low = new Set(before.slice(-Math.min(2, n - 1)));
  order(skill.map((_, i) => perf(i) + (low.has(i) ? o.dragon : 0))).forEach((id, k) => (glow[id] += place[k] * o.fin));
  for (let i = 0; i < n; i++) glow[i] += 15; glow[weighted(skill.map((s) => Math.exp(s * 0.5)))] += 20;
  const pool = skill.map((_, i) => i); for (let k = 0; k < Math.min(3, n); k++) { const j = Math.floor(R() * pool.length); glow[pool.splice(j, 1)[0]] += o.medal; }
  const end = order(glow); if (end[0] !== lastLead) leads++;
  return { keep: end[0] === before[0], rise: end.indexOf(before[n - 1]) < Math.min(3, n - 1), gap: glow[end[0]] - glow[end[1]], top: glow[end[0]], low: glow[end[n - 1]], leads, best: end[0] === order(skill)[0] };
}
for (const [label, o] of [['x1.5/x2/medal15/dragon.7', { last: 1.5, fin: 2, medal: 15, dragon: 0.7 }], ['x1.5/x1.5/medal10/none', { last: 1.5, fin: 1.5, medal: 10, dragon: 0 }], ['x1/x1/medal0/none', { last: 1, fin: 1, medal: 0, dragon: 0 }]])
  for (const days of [3, 5]) for (const n of [2, 4, 6, 8]) {
    const T = 20000, s = { keep: 0, rise: 0, gap: 0, top: 0, low: 0, leads: 0, best: 0 }; for (let k = 0; k < T; k++) { const r = festival(n, days, o); for (const f in s) s[f] += Number(r[f]); }
    if (days === 5 && !label.startsWith('x1.5/x2')) continue;
    console.log(label, 'events', days, 'n', n, '| leader holds', (100 * s.keep / T).toFixed(0) + '%', '| last -> podium', (100 * s.rise / T).toFixed(0) + '%', '| best player wins', (100 * s.best / T).toFixed(0) + '%', '| top', (s.top / T).toFixed(0), 'low', (s.low / T).toFixed(0), 'gap', (s.gap / T).toFixed(0), '| lead changes', (s.leads / T).toFixed(1));
  }
// xp curve
let xp = 0, lvl = 1; const cost = (l) => 120 + 12 * (l - 1); const log = []; for (let f = 1; f <= 60 && lvl < 30; f++) { xp += 200; const a = lvl; while (lvl < 30 && xp >= cost(lvl)) { xp -= cost(lvl); lvl++; } if (f <= 10 || lvl === 30) log.push('f' + f + ':L' + lvl + (lvl > a ? '' : ' (no level)')); } console.log('xp', log.join(' '));
