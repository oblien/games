// Whole rounds without a screen: node test/rounds.mjs [rounds per size] [sizes, e.g. 4,8] [level] [map]. Owner: core.
// Every seat is played by its brain. Prints who wins, how rounds end and how long they take. Used for the balance and as a crash test.
import { createRules } from '../src/sim/conductor.js';

export function playRound({ seed, size, level = 'normal', map = 'any', people = 1, opts = {} }) {
  const rules = createRules({ seed }), seats = Array.from({ length: people }, (_, i) => ({ id: 'seat' + i, index: i, name: 'P' + i, isBot: false, isHost: !i, connected: true, owner: null }));
  const ctx = { time: 1000, seats, solo: people === 1, seat: (id) => seats.find((s) => s.id === id), save() {}, broadcast() {}, send() {} };
  const s = rules.init(ctx);
  for (const p of seats) rules.join(s, p, ctx);
  // Straight into the options, so sizes in between (4, 5, 7, 9) work too.
  Object.assign(s.lobby.opts, { bots: size, level, map, ...opts });
  for (const p of seats.slice(1)) rules.action(s, p, 'ready', { ready: true }, ctx);
  rules.action(s, seats[0], 'start', {}, ctx);
  let steps = 0;
  const t0 = performance.now();
  while (s.lobby.phase !== 'results' && steps++ < 30 * 900) {
    ctx.time += 1000 / 30;
    rules.step(s, 1 / 30, ctx);
    // People never touch the controls here: hand every body to its brain at once.
    for (const a of s.actors) if (a?.seat && s.round.phase !== 'lobby') a.late = Infinity;
  }
  return { s, rules, ctx, tally: s.lobby.results, steps, ms: performance.now() - t0 };
}

if (process.argv[1]?.endsWith('rounds.mjs')) {
  const [n = 20, sizes = '4,5,6,7,8,9,10', level = 'normal', map = 'any'] = process.argv.slice(2);
  for (const size of sizes.split(',').map(Number)) {
    const how = {}, first = [];
    let crew = 0, minutes = 0, ms = 0, clown = 0, tides = 0;
    for (let k = 0; k < Number(n); k++) {
      const { tally, s, ms: wall } = playRound({ seed: size * 1000 + k * 7919, size, level, map });
      if (!tally) (how.STUCK = (how.STUCK ?? 0) + 1);
      else (how[tally.win + ' ' + tally.how] = (how[tally.win + ' ' + tally.how] ?? 0) + 1), (crew += tally.win === 'crew' ? 1 : 0), (minutes += tally.minutes), (clown += tally.rows.some((r) => r.side === 'drifter' && r.won) ? 1 : 0), (tides += s.round.tide);
      ms += wall;
    }
    console.log(`size ${size}  crew ${((crew / n) * 100).toFixed(0)}%  ${(minutes / n).toFixed(1)} min  tide ${(tides / n).toFixed(1)}  drifter ${((clown / n) * 100).toFixed(0)}%  ${(ms / n).toFixed(0)} ms  `, JSON.stringify(how));
  }
}
