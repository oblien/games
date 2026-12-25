// Bot matches without network or picture: node tools/soak.mjs [matches=20] [perTeam=3] [level=pro] [mode=league] [arena]
// Prints the numbers DESIGN.md section 11 asks for. Runs in a few threads and skips the long breaks. Owner: core.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { bodies, createWorld, fillTeams, results, startMatch, step } from '../src/sim/index.js';
import { ARENAS, autoArena } from '../src/data/arenas.js';
import { READY_ARENAS } from '../src/data/modes.js';
import { FLOW } from '../src/data/tuning.js';

/** One match. @returns {Record<string, number>} what happened */
export function play(seed, { perTeam = 3, level = 'pro', mode = 'league', arena, fast = true } = {}) {
  if (fast) Object.assign(FLOW, { intro: 0.1, kickoff: 1.2, kickoffAfterGoal: 1.2, goalSlow: 0.1, goalCheer: 0.6, goalReplay: 0.2, half: 3, halfPick: 2.5, end: 0.2 });
  const sum = {}, add = (k, v = 1) => { sum[k] = (sum[k] ?? 0) + v; };
  const auto = autoArena(perTeam), w = createWorld({ seed, mode, arena: arena ?? (READY_ARENAS.includes(auto) ? auto : READY_ARENAS[0]), perTeam, level }), a = ARENAS[w.arena];
  fillTeams(w);
  startMatch(w, { first: seed % 2 === 0 });
  let holder = -1, last = null, end = null, over = 0, behind = null, i = 0;
  for (; i < 60 * 60 * 12 && !end; i++) {
    end = step(w, 1 / 60);
    for (const [name, d] of w.events.splice(0)) {
      if (name === 'goal' && d.value) { add('points', d.value); add('goals'); if (d.value > 1) add('fluxPoints', d.value); if (d.own) add('own'); if (d.team === 0) add('blue', d.value); if (d.combo) add('combo_' + d.combo); }
      if (name === 'charge' && d.c === 3) add('overcharges');
      if (name === 'trap') { if (d.why === 'pass') add('passes'); if (d.plus) add('plus_' + d.why); const t = d.s >> 2; if (t !== holder) { if (holder >= 0) add('changes'); holder = t; } }
      if (['overload', 'steal', 'clash', 'ankle', 'save', 'post', 'block', 'ult', 'skill', 'nets', 'help', 'say', 'combo'].includes(name)) add(name);
      if (name === 'boom' && d.k === 'nudge') add('nudge');
      if (name === 'kick') add('kick_' + d.k);
      if (name === 'tackle') add(d.kind);
      if (name === 'steal') add('steal_' + d.how);
      if (name === 'kick' && ['shot', 'volley', 'header'].includes(d.k)) { add('shots'); add('shots_c' + d.c); add('shotDist', Math.hypot(d.p[0], d.p[2] - (d.s < 4 ? -1 : 1) * a.halfL)); }
      if (name === 'goal' && d.value) add('goals_c' + (w.lastCharge ?? 0));
      if (name === 'kick') w.lastCharge = d.k === 'pass' ? 0 : d.c;
      if (name === 'phase' && d.p === 'half') behind = w.score[0] === w.score[1] ? null : w.score[0] < w.score[1] ? 0 : 1;
    }
    const o = w.balls[0];
    if (w.phase === 'play' || w.phase === 'golden') {
      over++;
      if (w.phase === 'golden') add('goldenSeconds', 1 / 60);
      for (const b of w.bodies) if (b?.status) add('out', 1);
      if (o && last && o.owner < 0 && o.y < 0.5 && Math.hypot(o.x - last.x, o.y - last.y, o.z - last.z) < 0.02) add('stuck', 1 / 60);
      last = o && { x: o.x, y: o.y, z: o.z };
    }
    for (const x of w.balls) if (!Number.isFinite(x.x + x.y + x.z) || Math.abs(x.x) > a.halfW + 1 || Math.abs(x.z) > a.halfL + 3 || x.y < 0) throw Error('ball lost, seed ' + seed);
    for (const b of w.bodies) if (b && !Number.isFinite(b.x + b.z + b.y)) throw Error('not a number, seed ' + seed);
  }
  const r = results(w), win = w.score[0] > w.score[1] ? 0 : 1;
  if (!end) add('unfinished');
  if (behind !== null) { add('trailed'); if (behind === win) add('comeback'); }
  add('minutes', over / 3600); add('steps', i); sum.out = (sum.out ?? 0) / over / bodies(w).length;
  if (w.golden) add('golden'); add(win === 0 ? 'blueWins' : 'redWins');
  sum.awards = r.awards.length;
  return sum;
}

if (!isMainThread) { const { seeds, options } = workerData; for (const s of seeds) parentPort.postMessage(play(s, options)); }
else if (import.meta.url === 'file://' + process.argv[1]) {
  const [matches = 20, perTeam = 3, level = 'pro', mode = 'league', arena] = process.argv.slice(2), n = +matches, began = performance.now(), sum = {};
  const threads = Math.min(4, Math.ceil(n / 4)), options = { perTeam: +perTeam, level, mode, arena };
  await Promise.all([...Array(threads).keys()].map((t) => new Promise((done, fail) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { seeds: [...Array(n).keys()].filter((i) => i % threads === t).map((i) => 1000 + i), options } });
    worker.on('message', (one) => { for (const [k, v] of Object.entries(one)) sum[k] = (sum[k] ?? 0) + v; });
    worker.on('error', fail); worker.on('exit', done);
  })));
  const per = (k) => (sum[k] ?? 0) / n, rate = (k) => (sum[k] ?? 0) / sum.minutes, rows = [
    ['points per match', per('points'), '5 to 9'], ['share of points from Flux goals %', 100 * (sum.fluxPoints ?? 0) / (sum.points || 1), '35 to 60'], ['overcharges per minute', rate('overcharges'), '2 to 4'], ['Overloads per match', per('overload'), '1 to 3'],
    ['possession changes per minute', rate('changes'), '8 to 14'], ['out of control %', 100 * per('out'), 'under 12'], ['blue share of points %', 100 * (sum.blue ?? 0) / (sum.points || 1), '45 to 55'], ['golden goal %', 100 * per('golden'), 'under 25'],
    ['ball stuck, seconds per match', per('stuck'), 'under 1'], ['own goals per match', per('own'), 'under 0.3'], ['ultimates per hero and match', per('ult') / (2 * +perTeam), '1 to 2'], ['comebacks after trailing at half-time %', 100 * (sum.comeback ?? 0) / (sum.trailed || 1), '15 to 25'],
  ];
  console.log(`${n} matches ${perTeam}v${perTeam} ${level} ${mode}, ${((performance.now() - began) / 1000).toFixed(0)} s`);
  for (const [name, v, want] of rows) console.log('  ' + name.padEnd(42) + v.toFixed(1).padStart(6) + '   target ' + want);
  console.log(`  shots ${per('shots').toFixed(1)} from ${((sum.shotDist ?? 0) / (sum.shots || 1)).toFixed(1)} m, goals per shot ${(100 * sum.goals / sum.shots).toFixed(0)} %, by charge ${[0, 1, 2, 3].map((c) => (per('goals_c' + c)).toFixed(1) + '/' + per('shots_c' + c).toFixed(1)).join('  ')}`);
  const shown = new Set(['points', 'fluxPoints', 'overcharges', 'overload', 'changes', 'out', 'blue', 'golden', 'stuck', 'own', 'ult', 'minutes', 'steps', 'trailed', 'comeback', 'awards']);
  console.log('  per match: ' + Object.entries(sum).filter(([k]) => !shown.has(k)).sort().map(([k, v]) => k + ' ' + (v / n).toFixed(1)).join(', '));
}
