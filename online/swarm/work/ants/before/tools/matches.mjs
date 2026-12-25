// Balance runs: bots play many rounds, the table says whether the promises of docs/DESIGN.md hold.
// node tools/matches.mjs [--runs 60] [--nests 4] [--skill 1] [--mix "2,1,1,1"] [--seed 1] [--json]
import { createWorld, stepWorld, ranking } from '../src/sim/world.js';
import { createBots } from '../src/sim/bots.js';
import { T, GRIP, OUT, TUMBLE, FREE } from '../src/tune.js';
import { count } from '../src/sim/util.js';
import { dealCards } from '../src/sim/cards.js';

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
export function play({ seed, nests, skills, teams = false, crown = -1, perNest = 1 }) {
  const queens = skills.map((bot, i) => ({ nest: perNest > 1 ? i % nests : i, bot, pick: i }));
  const w = createWorld({ seed, nests, queens, crown }), bots = createBots();
  dealCards(w);
  const log = { first: null, lead: [], leader: -1, changes: 0, contact: queens.map(() => []), tugs: [], open: new Map(), ends: { slip: 0, tear: 0, trick: 0, slice: 0, deliver: 0, other: 0 }, met: 0, metPts: 0, pts: 0, crumbs: 0, at120: null, at190: null, idle: queens.map(() => 0), busy: 0, wait: queens.map(() => 0), sack: 0, delivers: 0, charges: 0, hits: 0, dead: 0, maxWait: 0, run: queens.map(() => 0) };
  while (!w.over) {
    stepWorld(w, (q) => bots.think(w, q));
    const touch = (...ids) => { for (const i of ids) if (i >= 0) log.contact[i].push(w.t); if (log.first === null) log.first = w.t; };
    for (const [name, d] of w.events) {
      if (name === 'tug') { log.open.set(d.f, w.t); const who = w.queens.filter((q) => q.s === GRIP && q.food === d.f); touch(...who.map((q) => q.i)); }
      if (['slip', 'tear', 'trick', 'slice'].includes(name)) { log.ends[name]++; const f = name === 'tear' ? null : d.f; if (f !== null && log.open.has(f)) { log.tugs.push(w.t - log.open.get(f)); log.open.delete(f); } }
      if (name === 'tear') { for (const [f, t] of [...log.open]) if (!w.foods.some((x) => x.n === f && x.tug)) { log.tugs.push(w.t - t); log.open.delete(f); break; } }
      if (name === 'charge') log.charges++;
      if (name === 'hit') { log.hits++; touch(d.q, d.o); }
      if (name === 'out') touch(d.q, d.by);
      if (name === 'raid') { log.sack++; touch(d.q, w.queens.find((q) => q.nest === d.n)?.i ?? -1); }
      if (name === 'deliver') { log.pts += d.p; log.delivers++; if (d.k < 0) log.crumbs += d.p; else if (d.met & ~0 && bits(d.met) > 1) { log.met++; log.metPts += d.p; } }
    }
    for (const q of w.queens) {
      const waiting = q.s === OUT || q.s === TUMBLE;
      if (waiting) { log.wait[q.i] += T.STEP; log.run[q.i] += T.STEP; log.maxWait = Math.max(log.maxWait, log.run[q.i]); } else log.run[q.i] = 0;
      if (q.s === FREE && !bots.minds.get(q.i)?.goal) log.idle[q.i] += T.STEP;
    }
    const top = ranking(w)[0];
    if (top.pts > 0 && top.i !== log.leader) { if (log.leader >= 0 && w.nests[log.leader].pts < top.pts) log.changes++; if (log.leader < 0 || w.nests[log.leader].pts < top.pts) log.leader = top.i; }
    if (log.at120 === null && w.t >= 120) log.at120 = ranking(w).map((n) => n.i);
    if (log.at190 === null && w.t >= 190) log.at190 = ranking(w)[0].i;
  }
  return { w, log };
}
const bits = (n) => { let c = 0; for (; n; n >>= 1) c += n & 1; return c; };
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : NaN; };
const avg = (a) => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length);

export function report({ runs, nests, skills, seed = 1, perNest = 1 }) {
  const all = [], began = performance.now();
  for (let i = 0; i < runs; i++) all.push(play({ seed: seed + i * 7919, nests, skills, perNest }));
  const ms = performance.now() - began, n = skills.length;
  const win = skills.map(() => 0); let keep = 0, last = 0, cake = 0, gap = [], share = [];
  for (const { w, log } of all) {
    const r = ranking(w); win[r[0].i]++;
    if (log.at120[0] === r[0].i) keep++;
    if (log.at120.at(-1) === r[0].i) last++;
    if (log.at190 !== r[0].i) cake++;
    gap.push((r[0].pts - r[1].pts) / Math.max(1, r[0].pts));
    share.push(r.at(-1).pts / Math.max(1, r[0].pts));
  }
  const L = (f) => all.map(({ log, w }) => f(log, w));
  const perMin = (f) => avg(L((l, w) => avg(f(l, w)) / (w.t / 60)));
  const quiet = L((l, w) => l.contact.map((c) => { let m = 0, p = 0; for (const t of [...c, w.t]) { m = Math.max(m, t - p); p = t; } return m; })).flat();
  const s = {
    game: nests + ' nests, skills ' + skills.join(''), length: avg(L((l, w) => w.t)), 'first contact s, median / 95%': [med(L((l) => l.first)), pct(L((l) => l.first), 0.95)],
    'contacts per queen per min': perMin((l) => l.contact.map((c) => c.length)), 'longest quiet spell s, median / 90%': [med(quiet), pct(quiet, 0.9)],
    'tugs per round': avg(L((l) => l.tugs.length)), 'tug s, 10% / median / 90%': [pct(L((l) => l.tugs).flat(), 0.1), med(L((l) => l.tugs).flat()), pct(L((l) => l.tugs).flat(), 0.9)],
    'ends: slip tear trick slice': ['slip', 'tear', 'trick', 'slice'].map((k) => avg(L((l) => l.ends[k]))),
    'charges per queen per min / share that hit': [perMin((l, w) => w.queens.map((q) => q.stats.charges)), avg(L((l) => l.hits / Math.max(1, l.charges)))],
    'knock-outs per queen': avg(L((l, w) => avg(w.queens.map((q) => q.stats.outs)))), 'ants stolen per queen': avg(L((l, w) => avg(w.queens.map((q) => q.stats.stolen)))), 'raids per round': avg(L((l) => l.sack)),
    'waiting s per queen / longest': [avg(L((l) => avg(l.wait))), Math.max(...L((l) => l.maxWait))], 'aimless s per queen': avg(L((l) => avg(l.idle))),
    'deliveries per queen per min': perMin((l, w) => w.queens.map(() => l.delivers / n)), 'points: total / crumbs % / fought over %': [avg(L((l) => l.pts)), 100 * avg(L((l) => l.crumbs / l.pts)), 100 * avg(L((l) => l.metPts / l.pts))],
    'final points best / last': [avg(L((l, w) => ranking(w)[0].pts)), avg(L((l, w) => ranking(w).at(-1).pts))], 'ants at the end': avg(L((l, w) => avg(w.queens.map((q) => count(q.ants))))), 'level at the end': avg(L((l, w) => avg(w.nests.slice(0, n).map((x) => x.level)))),
    'lead changes': avg(L((l) => l.changes)), 'leader at 2:00 wins %': (100 * keep) / runs, 'last at 2:00 wins %': (100 * last) / runs, 'cake changes the winner %': (100 * cake) / runs, 'gap first to second %': 100 * avg(gap),
    'wins by seat %': win.map((x) => Math.round((100 * x) / runs)), 'ms per step': ms / L((l, w) => w.t * 30).reduce((a, b) => a + b, 0),
  };
  return s;
}
export function print(s) { for (const [k, v] of Object.entries(s)) console.log(String(k).padEnd(46), Array.isArray(v) ? v.map((x) => (typeof x === 'number' ? +x.toFixed(2) : x)).join(' / ') : typeof v === 'number' ? +v.toFixed(3) : v); }
if (process.argv[1] === import.meta.filename) {
  const nests = +arg('nests', 4), skills = arg('mix', '') ? arg('mix').split(',').map(Number) : Array(nests).fill(+arg('skill', 1));
  print(report({ runs: +arg('runs', 60), nests, skills, seed: +arg('seed', 1), perNest: +arg('per', 1) }));
}
