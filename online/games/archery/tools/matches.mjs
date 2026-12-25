// Balance: many bot matches without pictures.
// node tools/matches.mjs [--mode heist|showdown|festival] [--size 1..4|all] [--map sunCourt] [--n 40] [--seed 1] [--level 3] [--target 20] [--score defeats] [--json]
// Prints winners, length, why matches end, comebacks (who was behind at 2:00 and still won), robberies, and every hero's share of defeats and hats.
// Heroes are drawn at random, never twice on a side, so that nobody profits from a lucky team.
import { CFG } from '../src/config.js';
import { think } from '../src/bots/index.js';
import { HERO, HERO_IDS } from '../src/data/heroes.js';
import { modeOf } from '../src/modes/index.js';
import { hatError } from '../src/sim/hats.js';
import { createRng } from '../../../shared/rng.js';
import { addArcher, createWorld, stepWorld } from '../src/sim/world.js';

const args = process.argv.slice(2), opt = (name, other) => (args.includes('--' + name) ? args[args.indexOf('--' + name) + 1] : other);
const mode = opt('mode', 'heist'), n = +opt('n', 40), first = +opt('seed', 1), level = +opt('level', 3), map = opt('map', mode === 'showdown' ? null : 'sunCourt');
const mean = (list) => list.reduce((a, b) => a + b, 0) / (list.length || 1), share = (a, b) => Math.round((100 * a) / (b || 1)) + ' %';

/** One match from start to result. each(w) runs after every step. */
function match({ size, seed, opts, each }) {
  const def = modeOf(mode), w = createWorld({ map: map ?? (size > 2 ? 'sunCourt' : 'aqueduct'), mode: def, seed, rules: def.rules }), rng = createRng(seed * 7919 + 13);
  const cast = def.rules.teams === false ? [rng.shuffle([...HERO_IDS])] : [rng.shuffle([...HERO_IDS]), rng.shuffle([...HERO_IDS])];
  for (let i = 0; i < size * 2; i++) {
    const hero = cast.length > 1 ? cast[i % 2][i >> 1] : cast[0][i];
    addArcher(w, { name: HERO[hero].name, team: def.rules.teams ? i % 2 : null, hero, level });
  }
  def.start(w, opts);
  for (let i = 0; i < 900 * CFG.TICK && !w.result; i++) {
    w.time += 1000 / CFG.TICK;
    stepWorld(w, 1 / CFG.TICK, think);
    each(w);
    w.events.length = 0;
  }
  return w;
}

export function run(size) {
  const heroes = {}, ev = {}, r = { wins: [0, 0, 0], why: {}, secs: [], top: [], gap: [], behind: 0, comeback: 0, leads: [], bad: 0, steps: 0 }, cpu = process.cpuUsage();
  const opts = { level, ...(opt('target') ? { target: +opt('target') } : {}), ...(opt('score') ? { score: opt('score') } : {}) };
  for (let i = 0; i < n; i++) {
    let at2 = null, lead = -1, changes = 0;
    const w = match({ size, seed: first + i, opts, each(w) {
      r.steps++;
      if (hatError(w)) r.bad++;
      for (const [name, d] of w.events) {
        const k = name === 'decree' ? (d.on === 2 ? 'decree ' + d.k : null) : name === 'take' ? 'take ' + d.k : name === 'defeat' && d.how === 'fall' ? 'fall' : name === 'phase' ? (d.p === 'overtime' ? 'overtime' : null) : name;
        if (k) ev[k] = (ev[k] ?? 0) + 1;
      }
      if (mode !== 'heist') return;
      const s = w.mode.status(w).score, now = s[0] === s[1] ? lead : s[0] > s[1] ? 0 : 1;
      if (now !== lead && lead >= 0) changes++;
      lead = now;
      if (!at2 && w.time >= 120000) at2 = [...s];
    } });
    const win = w.result?.win ?? -1, why = w.result?.why ?? 'STUCK';
    r.wins[win === 0 || win === 1 ? win : 2]++;
    r.why[why] = (r.why[why] ?? 0) + 1;
    r.secs.push(w.time / 1000);
    r.leads.push(changes);
    if (w.result?.score) r.top.push(Math.max(...w.result.score)), r.gap.push(Math.abs(w.result.score[0] - w.result.score[1]));
    if (at2 && at2[0] !== at2[1]) r.behind++, win === (at2[0] < at2[1] ? 0 : 1) && r.comeback++;
    for (const a of w.archers) {
      const h = (heroes[a.hero] ??= { n: 0, defeats: 0, banked: 0, downs: 0, shots: 0, hits: 0, robbed: 0, won: 0 });
      h.n++;
      for (const k of ['defeats', 'banked', 'downs', 'shots', 'hits', 'robbed']) h[k] += a.c[k];
      if (win === (a.team ?? a.slot)) h.won++;
    }
  }
  const c = process.cpuUsage(cpu), all = Object.values(heroes), avg = (k) => mean(all.map((h) => h[k] / h.n)), rel = (h, k) => Math.round((100 * h[k]) / h.n / (avg(k) || 1));
  return {
    size, matches: n, blue: share(r.wins[0], r.wins[0] + r.wins[1]), wins: r.wins.join(':'), why: r.why, secs: Math.round(mean(r.secs)), 'early ends': share((r.why.target ?? 0) + (r.why.bald ?? 0), n), 'winner score': +mean(r.top).toFixed(1), 'score of all': r.top.sort((a, b) => a - b).join(' '), gap: +mean(r.gap).toFixed(1),
    comeback: r.behind ? share(r.comeback, r.behind) + ' of ' + r.behind : '-', 'lead changes': +mean(r.leads).toFixed(1), 'hat errors': r.bad, 'cpu us per step': Math.round((c.user + c.system) / r.steps),
    events: Object.fromEntries(Object.entries(ev).filter(([k]) => /defeat|fall|bank|rob|save|cast|overtime|dodge|decree|take|pop/.test(k)).map(([k, v]) => [k, +(v / n).toFixed(1)])),
    heroes: Object.fromEntries(Object.entries(heroes).sort().map(([id, h]) => [id, `n ${h.n}, defeats ${rel(h, 'defeats')}, banked ${rel(h, 'banked')}, both ${Math.round((100 * (h.defeats + h.banked)) / h.n / (avg('defeats') + avg('banked') || 1))}, downs ${rel(h, 'downs')}, hits ${share(h.hits, h.shots)}, wins ${share(h.won, h.n)}`])),
  };
}
for (const size of opt('size', '3') === 'all' ? [1, 2, 3, 4] : [+opt('size', 3)]) console.log(args.includes('--json') ? JSON.stringify(run(size)) : run(size));
