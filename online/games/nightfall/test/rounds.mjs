// Whole rounds without a screen. Every seat is played by its brain. Balance and crash test. Owner: core.
//   node test/rounds.mjs [rounds per size] [sizes, e.g. 4,8] [level] [map] [first round number]
//   node test/rounds.mjs --story 8 [seed] [map]     one round as a story, second by second
// Runs 15 steps per second instead of 30: twice as fast, same result within the noise. A line per size: who wins, how rounds end, how long they take, what happened in them.
import { createRules } from '../src/sim/conductor.js';
import { sentence } from '../src/data/claims.js';

export function playRound({ seed, size, level = 'normal', map = 'any', people = 1, opts = {}, hz = 30, watch = null }) {
  const rules = createRules({ seed }), seats = Array.from({ length: people }, (_, i) => ({ id: 'seat' + i, index: i, name: 'P' + i, isBot: false, isHost: !i, connected: true, owner: null }));
  const ctx = { time: 1000, seats, solo: people === 1, seat: (id) => seats.find((s) => s.id === id), save() {}, broadcast() {}, send() {} };
  const s = rules.init(ctx);
  for (const p of seats) rules.join(s, p, ctx);
  // Straight into the options, so sizes in between (4, 5, 7, 9) work too.
  Object.assign(s.lobby.opts, { bots: size, level, map, ...opts });
  if (map === 'any') s.night.lastMap = seed % 2 ? 'reef' : 'trench';
  for (const p of seats.slice(1)) rules.action(s, p, 'ready', { ready: true }, ctx);
  rules.action(s, seats[0], 'start', {}, ctx);
  let steps = 0;
  const t0 = performance.now();
  while (s.lobby.phase !== 'results' && steps++ < hz * 900) {
    ctx.time += 1000 / hz;
    rules.step(s, 1 / hz, ctx);
    // People never touch the controls here: hand every body to its brain at once.
    for (const a of s.actors) if (a?.seat && s.round.phase !== 'lobby') a.late = Infinity;
    watch?.(s, rules, ctx);
  }
  return { s, rules, ctx, tally: s.lobby.results, steps, ms: performance.now() - t0 };
}

/** Numbers of one round for the balance table. */
export function count(s, tally) {
  const rows = s.log.rows, n = (k, ok = () => true) => rows.filter((r) => r.k === k && ok(r)).length, side = (i) => s.actors[i]?.side;
  return {
    minutes: tally.minutes, tides: s.round.tide, kills: n('kill'), meets: n('meet'), reports: n('report'), buttons: n('button'), outBad: n('out', (r) => side(r.i) === 'lurker'), outGood: n('out', (r) => side(r.i) === 'crew'), clown: n('out', (r) => side(r.i) === 'drifter'),
    jobs: n('job', (r) => side(r.i) === 'crew'), duos: n('duo') / 2, spoiled: n('spoil'), alarms: n('sabo'), burps: n('burp'), hatches: n('hatch'), claims: n('claim'), popped: n('popped'), charge: Math.min(100, (s.work.units / s.work.goal) * 100),
    first: rows.find((r) => r.k === 'kill')?.t ?? NaN,
  };
}

function story(size, seed, map) {
  let last = '', printed = 0, m = 0;
  const { s, tally } = playRound({
    seed, size, map, watch(st) {
      const name = (i) => (st.actors[i] ? st.actors[i].name + '/' + st.actors[i].color + (st.actors[i].side === 'lurker' ? '*' : st.actors[i].side === 'drifter' ? '~' : '') : '-'), deck = st.log && Object.values(st.actors).find(Boolean);
      const rooms = { name, room: (r) => 'r' + r, kit: (k) => k };
      if (st.round.phase !== last) console.log(`--- ${st.round.phase} tide ${st.round.tide} wet ${st.lab.wet} charge ${Math.round((st.work.units / st.work.goal) * 100)}%` + (st.round.phase === 'deal' ? ' ' + st.round.map + ' ' + st.actors.filter(Boolean).map((a) => name(a.i) + ':' + a.kits).join(' ') : '')), (last = st.round.phase);
      if (!deck) return;
      for (; printed < (st.log?.rows.length ?? 0); printed++) {
        const r = st.log.rows[printed];
        if (r.k === 'mote') continue;
        console.log(String(r.t).padStart(6), r.k.padEnd(7), name(r.i), r.c ? '"' + sentence(r.c, rooms) + '" ' + (r.v === 0 ? '(false)' : r.v === 1 ? '(true)' : '') : (r.o >= 0 ? '-> ' + name(r.o) : r.o === -1 ? '-> nobody' : '') + (r.v !== undefined ? ' ' + r.v : ''));
      }
      if (st.meet?.strings.length && m !== st.meet.id && st.round.phase === 'floor') (m = st.meet.id), console.log('       strings', st.meet.strings.map((x) => name(x.a) + '--' + name(x.b) + ' ' + x.why).join(', '));
    },
  });
  console.log(tally?.title, tally?.how, tally?.minutes + ' min');
  for (const t of tally?.tape ?? []) console.log('TAPE', t.stamp, t.line);
  for (const a of tally?.awards ?? []) console.log('AWARD', a.title, s.actors[a.i]?.name, a.text);
  console.log('PEARLS', tally?.rows.map((r) => r.name + ' ' + r.pearls).join(', '));
}

if (process.argv[1]?.endsWith('rounds.mjs')) {
  if (process.argv[2] === '--story') story(Number(process.argv[3] ?? 8), Number(process.argv[4] ?? 1), process.argv[5] ?? 'reef');
  else {
    const [n = 20, sizes = '4,5,6,7,8,9,10', level = 'normal', map = 'any', from = 0] = process.argv.slice(2);
    for (const size of sizes.split(',').map(Number)) {
      const how = {}, sum = {};
      let crew = 0, ms = 0, clown = 0, ends = 0;
      for (let k = Number(from); k < Number(from) + Number(n); k++) {
        const { tally, s, ms: wall } = playRound({ seed: size * 1000 + k * 7919, size, level, map, hz: 15 });
        ms += wall;
        if (!tally) {
          how['STUCK in ' + s.round.phase] = (how['STUCK in ' + s.round.phase] ?? 0) + 1;
          continue;
        }
        ends++;
        how[tally.win[0] + ' ' + tally.how] = (how[tally.win[0] + ' ' + tally.how] ?? 0) + 1;
        crew += tally.win === 'crew' ? 1 : 0;
        clown += tally.rows.some((r) => r.side === 'drifter' && r.won) ? 1 : 0;
        for (const [key, v] of Object.entries(count(s, tally))) sum[key] = (sum[key] ?? 0) + (Number.isFinite(v) ? v : 0);
      }
      const mean = (key, digits = 1) => ((sum[key] ?? 0) / Math.max(1, ends)).toFixed(digits);
      console.log(`size ${size} ${map}  CREW ${((crew / Math.max(1, ends)) * 100).toFixed(0)}%  ${mean('minutes')} min  ${(ms / n).toFixed(0)} ms/round  ${JSON.stringify(how)}`);
      console.log(`   tide ${mean('tides')}  kills ${mean('kills')} (first ${mean('first', 0)} s)  meetings ${mean('meets')} (reports ${mean('reports')} button ${mean('buttons')})  out: bad ${mean('outBad', 2)} good ${mean('outGood', 2)} clown ${mean('clown', 2)}  charge ${mean('charge', 0)}%  jobs ${mean('jobs', 0)} duo ${mean('duos')} spoiled ${mean('spoiled')}  alarms ${mean('alarms')}  burps ${mean('burps')} shields ${mean('popped')} hatches ${mean('hatches')}  claims ${mean('claims', 0)}`);
    }
  }
}
