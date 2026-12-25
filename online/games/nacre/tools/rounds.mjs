// Balance: many bot rounds, one table. node tools/rounds.mjs --rounds 40 --size small --players 6 [--skill 0.3,0.5,0.6,0.7,0.8,0.9] [--set '{"double":1}'] [--tune '{"RAM.hit":0.3}']
import { parseArgs } from 'node:util';
import * as tune from '../src/tune.js';
import { createWorld, stepWorld, ranking, OVER, NIGHT, DAY, alive } from '../src/sim/world.js';
import { think } from '../src/sim/bots.js';
import { fastReef } from './grid.mjs';

const { values: a } = parseArgs({ options: { rounds: { type: 'string', default: '40' }, size: { type: 'string', default: 'small' }, players: { type: 'string', default: '6' }, skill: { type: 'string' }, set: { type: 'string', default: '{}' }, tune: { type: 'string', default: '{}' }, seeds: { type: 'string', default: '3,5,8,11' }, json: { type: 'boolean' }, people: { type: 'string', default: '0' } } });
for (const [path, value] of Object.entries(JSON.parse(a.tune))) { const [o, k] = path.split('.'); if (!(k in tune[o])) throw Error('No such number: ' + path); tune[o][k] = value; }
const n = +a.players, rounds = +a.rounds, seeds = a.seeds.split(',').map(Number), rules = JSON.parse(a.set), fixed = a.skill?.split(',').map(Number);
const CONTACT = { hit: 1, clash: 1, slam: 1, rob: 1, bite: 1, tail: 1 };
const sum = { contact: 0, day: 0, night: 0, gap: [], first: [], lead: 0, sharkWin: 0, sharkRank: 0, comeback: 0, dayLeader: 0, idle: 0, helpless: 0, longest: 0, score: [], win: [], wins: {}, ev: {}, near: 0, ticks: 0, bites: [], margin: [], place: Array(n).fill(0), skillWin: Array(n).fill(0), rams: 0, hits: 0, stuck: 0, lastLead: [], who: {} };
const t0 = performance.now();
for (let r = 0; r < rounds; r++) {
  const seed = seeds[r % seeds.length], { reef, layout } = fastReef(seed, a.size);
  const skills = Array.from({ length: n }, (_, i) => (fixed ? fixed[(i + r) % fixed.length] : 0.35 + ((i * 7 + r * 3) % 6) * 0.1));
  const w = createWorld({ seed, size: a.size, roll: r + 1, players: skills.map((skill) => ({ skill })), rules, reef, layout });
  const last = Array(n).fill(0), out = Array(n).fill(0), long = Array(n).fill(0); let leader = -1, changes = 0, dusk = null, lastChange = 0;
  while (w.phase !== OVER) {
    w.events.length = 0;
    stepWorld(w, 1 / 30, think);
    for (const [name, d] of w.events) {
      sum.ev[name] = (sum.ev[name] ?? 0) + 1;
      if (name === 'dusk') dusk = ranking(w).map((f) => f.i);
      if (!CONTACT[name]) continue;
      sum.contact++; sum[w.phase === DAY ? 'day' : 'night']++;
      for (const i of [d.i, d.at]) if (i >= 0) { sum.gap.push(w.t - last[i]); last[i] = w.t; }
    }
    for (const f of w.fish) { const off = f.gone > 0 || f.held > 0 || f.trap > 0; if (off) { sum.helpless++; out[f.i]++; long[f.i] = Math.max(long[f.i], out[f.i]); } else out[f.i] = 0; }
    if (w.tick % 15 === 0) {
      const top = ranking(w)[0];
      if (w.nests[top.i].n > 0 && top.i !== leader) { if (leader >= 0) { changes++; lastChange = w.t; } leader = top.i; }
      for (const f of w.fish) if (alive(f)) { sum.ticks++; if (w.fish.some((o) => o !== f && alive(o) && Math.hypot(o.x - f.x, o.y - f.y, o.z - f.z) < 2.2)) sum.near++; }
    }
  }
  const end = ranking(w), win = end[0];
  sum.lead += changes; sum.lastLead.push(lastChange); sum.longest = Math.max(sum.longest, ...long);
  sum.place[win.i]++; sum.skillWin[skills.slice().sort((x, y) => y - x).indexOf(win.skill)]++;
  if (w.shark >= 0) { if (win.i === w.shark) sum.sharkWin++; sum.sharkRank += end.findIndex((f) => f.i === w.shark) + 1; sum.bites.push(w.fish[w.shark].st.bites); if (dusk && dusk[0] !== win.i) sum.comeback++; if (dusk?.[0] === win.i) sum.dayLeader++; }
  sum.score.push(...end.map((f) => w.nests[f.i].n)); sum.win.push(w.nests[win.i].n); sum.margin.push(w.nests[win.i].n - w.nests[end[1].i].n);
  end.forEach((f, k) => { const q = (sum.who[f.skill.toFixed(2)] ??= { n: 0, win: 0, place: 0, home: 0, picks: 0, stored: 0, hits: 0, hurt: 0, robbed: 0, lost: 0, eaten: 0, shark: 0 }); q.n++; q.win += k === 0; q.place += k + 1; q.home += w.nests[f.i].n; q.picks += f.st.white + f.st.black; q.stored += f.st.stored; q.hits += f.st.hits; q.hurt += f.st.hurt; q.robbed += f.st.robbed; q.lost += f.st.lost; q.eaten += f.st.eaten; q.shark += f.shark; });
  for (const f of w.fish) { sum.rams += f.st.rams; sum.hits += f.st.hits + f.st.stuns; }
}
const mean = (v) => v.reduce((s, x) => s + x, 0) / (v.length || 1), q = (v, p) => v.slice().sort((x, y) => x - y)[Math.floor(p * (v.length - 1))] ?? 0, len = (rules.day ?? tune.ROUND.day) + tune.ROUND.dusk + (rules.night ?? tune.ROUND.night), minutes = (rounds * n * len) / 60;
const report = {
  rounds, players: n, size: a.size, seconds: ((performance.now() - t0) / 1000).toFixed(1),
  'contacts per player and minute': ((sum.contact * 2) / minutes).toFixed(2), 'seconds between contacts, median / 90 %': q(sum.gap, 0.5).toFixed(0) + ' / ' + q(sum.gap, 0.9).toFixed(0),
  'company within 2.2 m, share of time': ((sum.near / sum.ticks) * 100).toFixed(0) + ' %', 'dashes that hit': ((sum.hits / sum.rams) * 100).toFixed(0) + ' % of ' + (sum.rams / minutes).toFixed(1) + ' per player and minute',
  'lead changes per round': (sum.lead / rounds).toFixed(1), 'last lead change at s': mean(sum.lastLead).toFixed(0), 'dusk leader still wins': ((sum.dayLeader / rounds) * 100).toFixed(0) + ' %',
  'shark wins': ((sum.sharkWin / rounds) * 100).toFixed(0) + ' %, mean place ' + (sum.sharkRank / rounds).toFixed(1) + ', bites ' + mean(sum.bites).toFixed(1) + ' (' + q(sum.bites, 0.1) + '-' + q(sum.bites, 0.9) + ')',
  'score mean / winner / margin': mean(sum.score).toFixed(1) + ' / ' + mean(sum.win).toFixed(1) + ' / ' + mean(sum.margin).toFixed(1), 'no control, share / longest s': ((sum.helpless / (rounds * n * len * 30)) * 100).toFixed(1) + ' % / ' + (sum.longest / 30).toFixed(1),
  'wins by skill rank': sum.skillWin.join(' '), 'wins by nest': sum.place.join(' '), 'events per round': Object.entries(sum.ev).map(([k, v]) => k + ' ' + (v / rounds).toFixed(1)).join(', '),
};
for (const [k, q] of Object.entries(sum.who).sort()) report['skill ' + k] = Object.entries(q).map(([name, v]) => name + ' ' + (name === 'n' ? v : name === 'win' || name === 'shark' ? Math.round((v / q.n) * 100) + '%' : (v / q.n).toFixed(1))).join('  ');
if (a.json) console.log(JSON.stringify(report)); else for (const [k, v] of Object.entries(report)) console.log(k.padEnd(42), v);
