// Bot matches with the real rules, as a table. node test/balance.mjs [matches] [mowers] [skill] [arena]
// Wanted: 3 to 6 rams and 0.5 to 1.5 frenzies per mower, a loop over 4% in 15 of 20 matches, every style between 10 and 15% of the lawn, nobody stuck.
import { createWorld, stepWorld } from '../src/sim/world.js';
import { RULES } from '../src/sim/rules/index.js';
import { results } from '../src/sim/awards.js';
import { ARENAS, sizeFor } from '../src/sim/arenas.js';
import { BOTS, MOWERS, GARDENERS, indexOf } from '../src/content.js';
import { createRng } from '../../../shared/rng.js';

const avg = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length), f = (v, d = 1) => v.toFixed(d);

/** One match without a room. @returns {{w:object, rows:object[], lead:number[], ms:number, events:Record<string,number>}} */
export function match({ seed = 1, mowers = 8, arena = 'acre', skill = 'gardener', len = 180, mode = 'rumble', bots = null, each } = {}) {
  const rng = createRng(seed * 7919), order = bots ?? rng.shuffle([...BOTS, BOTS[Math.floor(rng() * BOTS.length)]]).slice(0, mowers);
  const slots = order.map((b, i) => ({ seat: null, name: b.name, color: i, team: mode === 'feud' ? i % 2 : 0, lawn: mode === 'feud' ? [2, 5][i % 2] : i, look: [indexOf(GARDENERS, b.who), indexOf(MOWERS, b.mower), 0, 0, 0, 0, 0], bot: b.id, revenge: -1 }));
  const w = createWorld({ id: 1, mode, rules: RULES[mode], arena, size: sizeFor(mode, mowers), seed, slots, opts: { skill }, len });
  const events = {}, lead = [];
  let steps = 0;
  const cpu = process.cpuUsage();
  while (!w.over && steps++ < 30 * (len + 10)) {
    stepWorld(w, 1 / 30);
    each?.(w);
    for (const e of w.out) events[e.type] = (events[e.type] ?? 0) + 1;
    w.out = [];
    if (steps % 4 === 0) w.lawn.take();
    if (steps % 150 === 0) lead.push(w.crown);
  }
  const used = process.cpuUsage(cpu);
  return { w, rows: w.over ? results(w, w.over).rows : [], lead, ms: (used.user + used.system) / 1000 / steps, events };
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const [count = 20, mowers = 8, skill = 'gardener', only] = process.argv.slice(2), ids = Object.keys(ARENAS);
  const style = {}, all = { rams: [], frenzy: [], picks: [], loops: [], best: [], stuck: 0, ms: [], top: [], gap: [], last: [], changes: [], bites: [], sold: [], items: [], coins: [], air: [], half: [] }, awards = {}, events = {};
  for (let k = 0; k < Number(count); k++) {
    const r = match({ seed: k + 1, mowers: Number(mowers), arena: only ?? ids[k % ids.length], skill: Number.isNaN(Number(skill)) ? skill : Number(skill) }), all8 = r.w.mowers.filter(Boolean), share = (m) => r.w.lawn.share(m.value) * 100;
    for (const m of all8) {
      const s = (style[m.bot] ??= { share: [], rams: [], hit: [], loops: [], coins: [] });
      s.share.push(share(m)), s.rams.push(m.stat.rams), s.hit.push(m.stat.hit), s.loops.push(m.stat.loops), s.coins.push(m.coins);
      all.rams.push(m.stat.rams), all.frenzy.push(m.stat.frenzies), all.picks.push(m.taken), all.loops.push(m.stat.loops), all.bites.push(m.stat.bites), all.coins.push(m.coins);
      if (m.brain.stuck) all.stuck += m.brain.stuck;
    }
    const p = all8.map(share).sort((a, b) => b - a);
    all.top.push(p[0]), all.gap.push(p[0] - p[1]), all.last.push(p.at(-1)), all.best.push(Math.max(...all8.map((m) => m.stat.best * 100)));
    all.changes.push(r.lead.filter((s, i) => i && s !== r.lead[i - 1]).length), all.ms.push(r.ms);
    for (const q of r.rows) awards[q.award] = (awards[q.award] ?? 0) + 1;
    for (const [e, n] of Object.entries(r.events)) events[e] = (events[e] ?? 0) + n / count;
  }
  console.log(`${count} matches, ${mowers} mowers, ${skill}`);
  console.log(`rams ${f(avg(all.rams))} | frenzies ${f(avg(all.frenzy), 2)} | loops ${f(avg(all.loops))}, best over 4% in ${all.best.filter((b) => b > 4).length} of ${count} (median ${f([...all.best].sort((a, b) => a - b)[Math.floor(count / 2)])}%) | picks ${f(avg(all.picks))} coins ${f(avg(all.coins), 0)} | bites ${f(avg(all.bites), 2)}`);
  console.log(`winner ${f(avg(all.top))}% ahead by ${f(avg(all.gap))} last ${f(avg(all.last))}% | lead changes ${f(avg(all.changes))} | stuck ${all.stuck} | CPU ${f(avg(all.ms), 2)} ms per step, worst match ${f(Math.max(...all.ms), 2)}`);
  for (const [id, s] of Object.entries(style)) console.log(`  ${id.padEnd(7)} lawn ${f(avg(s.share)).padStart(5)}%  rams ${f(avg(s.rams))}  hit ${f(avg(s.hit))}  loops ${f(avg(s.loops))}  coins ${f(avg(s.coins), 0)}  (${s.share.length})`);
  console.log('awards', JSON.stringify(awards));
  console.log('events per match', Object.entries(events).map(([e, n]) => e + ' ' + f(n)).join(', '));
}
