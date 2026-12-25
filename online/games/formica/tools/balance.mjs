// Plays whole rounds with bots and measures what the design promises. node tools/balance.mjs [rounds] [people,people...] [json]
import { createWorld, stepWorld } from '../src/sim/world.js';
import { createEyes } from '../src/sim/eyes.js';
import { newMind, thinkBot } from '../src/sim/bots.js';
import { createRng } from '../../../shared/rng.js';

export function playRound({ seed, people, hall = 'queen', mode = 'heist', twist = 'none', len, minds, rules, each }) {
  const rng = createRng(seed * 977 + 13);
  const setup = minds ?? Array.from({ length: people }, () => ({ skill: rng.range(0.1, 0.95), style: rng.range(0, 1), greed: rng.range(0, 1), delay: rng.chance(0.2) ? 0.02 : rng.range(0.06, 0.16) }));
  const w = createWorld({ hall, mode, twist, seed, opts: { len }, people: setup.map((_, i) => ({ name: 'P' + i, bot: false })) }), eyes = createEyes(), mind = setup.map((s) => newMind(rng, s));
  Object.assign(w.rules, rules ?? {});
  const lead = [], quiet = setup.map(() => ({ last: 0, max: 0, sum: 0, n: 0 })), away = setup.map(() => 0), bare = setup.map(() => 0);
  let seen = 0, best = -1, changes = 0;
  const steps = Math.round(w.len * 30);
  for (let i = 0; i < steps; i++) {
    eyes.step(w, 1 / 30);
    for (const p of w.people) if (p) thinkBot(w, p, mind[p.slot], eyes, 1 / 30);
    stepWorld(w, 1 / 30);
    each?.(w);
    w.out.length = 0;
    for (const p of w.people) if (p) (away[p.slot] += (p.state === 'away') / 30), (bare[p.slot] += (p.state === 'bare') / 30);
    // Something happened between two people: unzip or grab
    for (; seen < w.log.length; seen++) {
      const [t, kind, by, to] = w.log[seen];
      if (kind === 'crumb') continue;
      for (const s of [by, to]) if (s >= 0) { const q = quiet[s]; q.max = Math.max(q.max, t - q.last); q.last = t; q.n++; }
    }
    if (i % 15 === 0) {
      const order = w.people.filter(Boolean).sort((a, b) => b.score - a.score);
      if (order.length > 1 && order[0].score > order[1].score && order[0].slot !== best) (changes += best >= 0), (best = order[0].slot);
      lead.push(order[0].score);
    }
  }
  for (const q of quiet) q.max = Math.max(q.max, w.len - q.last);
  return { w, setup, changes, quiet, away, bare, log: w.log, scores: w.people.filter(Boolean).map((p) => p.score), stats: w.people.filter(Boolean).map((p) => p.stats) };
}
export const mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0);
export const median = (a) => [...a].sort((x, y) => x - y)[a.length >> 1] ?? 0;
export function corr(a, b) {
  const x = mean(a), y = mean(b), s = (v, m) => Math.sqrt(mean(v.map((q) => (q - m) ** 2)));
  return mean(a.map((v, i) => (v - x) * (b[i] - y))) / (s(a, x) * s(b, y) || 1);
}
if (process.argv[1]?.endsWith('balance.mjs')) {
  const rounds = +(process.argv[2] ?? 8), list = (process.argv[3] ?? '2,3,5,8').split(',').map(Number), more = JSON.parse(process.argv[4] ?? '{}');
  for (const people of list) {
    const t0 = performance.now(), g = Array.from({ length: rounds }, (_, i) => playRound({ seed: 100 + i * 17, people, ...more })), min = g[0].w.len / 60;
    const S = g.flatMap((r) => r.stats), sum = (k) => mean(S.map((s) => s[k]));
    const best = g.map((r) => r.setup.reduce((b, s, i) => (s.skill > r.setup[b].skill ? i : b), 0)), top = g.map((r) => r.scores.indexOf(Math.max(...r.scores)));
    const bites = S.reduce((n, s) => n + s.unzips + s.wrong, 0);
    console.log(String(people).padStart(2) + ' people | crumbs each', sum('crumbs').toFixed(1) + ' in ' + sum('thefts').toFixed(1) + ' trips (' + sum('big').toFixed(1) + ' big)', '| unzips/min', mean(g.map((r) => r.stats.reduce((n, s) => n + s.unzips, 0) / min)).toFixed(1), '| lost suits each', (sum('lost') + sum('wrong')).toFixed(1), '| wrong bites', Math.round((100 * S.reduce((n, s) => n + s.wrong, 0)) / Math.max(1, bites)) + '%',
      '| caught/bare', Math.round((100 * sum('caught')) / Math.max(0.01, sum('lost') + sum('wrong'))) + '%', '| grabs', sum('grabs').toFixed(1), '| jelly', mean(g.map((r) => r.stats.reduce((n, s) => n + s.jelly, 0))).toFixed(1), '| rites late', Math.round((100 * sum('late')) / Math.max(1, sum('rites'))) + '%');
    console.log('           first unzip', median(g.map((r) => r.log.find((e) => e[1] === 'unzip')?.[0] ?? 210)).toFixed(0) + ' s', '| longest quiet for one person (median)', median(g.flatMap((r) => r.quiet.map((q) => q.max))).toFixed(0) + ' s', '| waiting', (100 * mean(g.flatMap((r) => r.away.map((v) => v / r.w.len)))).toFixed(0) + '%', '| bare', (100 * mean(g.flatMap((r) => r.bare.map((v) => v / r.w.len)))).toFixed(0) + '%',
      '| lead changes', mean(g.map((r) => r.changes)).toFixed(1), '| points', mean(g.map((r) => Math.max(...r.scores))).toFixed(1) + ' .. ' + mean(g.map((r) => Math.min(...r.scores))).toFixed(1), '| margin', mean(g.map((r) => { const s = [...r.scores].sort((a, b) => b - a); return s[0] - (s[1] ?? 0); })).toFixed(1),
      '| skill~points', corr(g.flatMap((r) => r.setup.map((s) => s.skill)), g.flatMap((r) => r.scores.map((x) => x - mean(r.scores)))).toFixed(2), '| hunter~points', corr(g.flatMap((r) => r.setup.map((s) => s.style)), g.flatMap((r) => r.scores.map((x) => x - mean(r.scores)))).toFixed(2), '| greed~points', corr(g.flatMap((r) => r.setup.map((s) => s.greed)), g.flatMap((r) => r.scores.map((x) => x - mean(r.scores)))).toFixed(2), '| best skilled wins', Math.round((100 * g.filter((_, i) => best[i] === top[i]).length) / rounds) + '%', '|', ((performance.now() - t0) / rounds / 1000).toFixed(1) + ' s per round');
  }
}
