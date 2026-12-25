let seed = 7; const R = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const N = () => Math.sqrt(-2 * Math.log(R() + 1e-12)) * Math.cos(2 * Math.PI * R());
const PAY = { 2: [30, 14], 3: [30, 20, 12], 4: [30, 22, 15, 10] }; const FULL = [30, 24, 19, 15, 12, 9, 7, 5];
const order = (v) => v.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]).map((a) => a[1]);
const weighted = (w) => { let t = R() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) if ((t -= w[i]) <= 0) return i; return w.length - 1; };
function festival(n, o) {
  const skill = Array.from({ length: n }, () => N() * 0.6), glow = Array(n).fill(0), perf = (i) => skill[i] + N(); const days = o.m.length, place = PAY[n] ?? FULL;
  for (let e = 0; e < days; e++) { const mult = o.m[e];
    if (n >= 4 && R() < 0.35) { const rank = order(glow), team = Array(n); rank.forEach((id, k) => (team[id] = [0, 1, 1, 0][k % 4])); const s = [0, 0], c = [0, 0], pf = skill.map((_, i) => perf(i)); pf.forEach((v, i) => { s[team[i]] += v; c[team[i]]++; }); const w = s[0] / c[0] > s[1] / c[1] ? 0 : 1; const mvp = [0, 1].map((t) => order(pf.map((v, i) => (team[i] === t ? v : -99)))[0]); for (let i = 0; i < n; i++) glow[i] += ((team[i] === w ? 26 : 12) + (mvp.includes(i) ? 4 : 0)) * mult; }
    else order(skill.map((_, i) => perf(i))).forEach((id, k) => (glow[id] += place[k] * mult));
    if (e % 2 === 0) { const w = skill.map((s) => Math.exp(s * 0.5)); for (let k = 0; k < 5; k++) glow[weighted(w)] += 17 / 5; glow[weighted(w)] += 10; } else for (let c = 0; c < 3; c++) { for (let i = 0; i < n; i++) if (R() < 0.75) glow[i] += 3; glow[Math.floor(R() * n)] += 2; } }
  const before = order(glow), low = new Set(before.slice(-Math.min(2, n - 1)));
  order(skill.map((_, i) => perf(i) + (low.has(i) ? o.dragon : 0))).forEach((id, k) => (glow[id] += place[k] * o.fin)); for (let i = 0; i < n; i++) glow[i] += 15; glow[weighted(skill.map((s) => Math.exp(s * 0.5)))] += 20;
  const pool = skill.map((_, i) => i); for (let k = 0; k < 3; k++) { if (n < 4) glow[Math.floor(R() * n)] += o.medal; else { const j = Math.floor(R() * pool.length); glow[pool.splice(j, 1)[0]] += o.medal; } }
  const end = order(glow); return { keep: end[0] === before[0], rise: end.indexOf(before[n - 1]) < (n < 4 ? 1 : 3), best: end[0] === order(skill)[0], gap: glow[end[0]] - glow[end[1]], top: glow[end[0]], low: glow[end[n - 1]] };
}
const T = 20000; const run = (name, o) => { for (const n of [2, 3, 4, 6, 8]) { const s = { keep: 0, rise: 0, best: 0, gap: 0, top: 0, low: 0 }; for (let k = 0; k < T; k++) { const r = festival(n, o); for (const f in s) s[f] += Number(r[f]); } console.log(name.padEnd(34), 'n', n, 'leader holds', (100 * s.keep / T).toFixed(0), '| last->podium(win if n<4)', (100 * s.rise / T).toFixed(0), '| best wins', (100 * s.best / T).toFixed(0), '| top/low/gap', [s.top, s.low, s.gap].map((v) => (v / T).toFixed(0)).join('/')); } };
run('SHORT 1,1,1.5 finale 2.5', { m: [1, 1, 1.5], fin: 2.5, medal: 15, dragon: 1 });
run('FULL 1,1,1,1,1.5 finale 3', { m: [1, 1, 1, 1, 1.5], fin: 3, medal: 15, dragon: 1 });
run('SHORT, no underduck dragon', { m: [1, 1, 1.5], fin: 2.5, medal: 15, dragon: 0 });
