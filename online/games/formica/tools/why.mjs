// Why do people lose their suits? node tools/why.mjs [rounds] [people] [json for playRound]
import { playRound, mean } from './balance.mjs';
import { ACTS, LOADS } from '../src/sim/crowd.js';
const rounds = +(process.argv[2] ?? 4), people = +(process.argv[3] ?? 5), more = JSON.parse(process.argv[4] ?? '{}');
const by = {}, torn = {}, gaps = [];
let n = 0, wrong = 0;
for (let i = 0; i < rounds; i++) {
  const r = playRound({ seed: 100 + i * 17, people, ...more });
  let last = 0;
  for (const [t, kind, , , act, load] of r.log) {
    const key = ACTS[act] + '+' + LOADS[load];
    if (kind === 'unzip') (by[key] = (by[key] ?? 0) + 1), n++, gaps.push(t - last), (last = t);
    if (kind === 'torn') (torn[key] = (torn[key] ?? 0) + 1), wrong++;
  }
}
const show = (o, all) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([k, v]) => k + ' ' + Math.round((100 * v) / all) + '%').join(', ');
console.log(people + ' people, unzipped', n, ':', show(by, n));
console.log('bitten by mistake', wrong, ':', show(torn, wrong), '| mean gap between unzips', mean(gaps).toFixed(1), 's');
