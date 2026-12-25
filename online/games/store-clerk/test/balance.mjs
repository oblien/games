// Bots play whole days. Prints what a crew earns and how much chaos there was, for tuning DAYS.stars and CREW.
//   node test/balance.mjs [day 0-5 | month | rival] [crews, e.g. 3 or 2,3,4] [seeds] [skill] [helpers: how many of the crew are bots]
import { makeRoom } from './life-kit.mjs';
import { DAYS } from '../src/data/shift.js';

const [what = '0', crews = '2,3,4', seeds = '6', skill = 'regular', helpers = '0'] = process.argv.slice(2);
const mode = what === 'month' || what === 'rival' ? what : 'team', day = Number(what) || 0;

export function playDay({ seed, crew, skill, store, mode = 'team', bots = 0 }) {
  const R = makeRoom({ seed, humans: crew - bots, drive: true, opts: { mode, store, length: 'day', helpers: bots ? String(bots) : 'none', skill } });
  const n = { down: 0, shelf: 0, spill: 0, blame: 0, catch: 0, thieves: 0, caught: 0, laugh: 0, storm: 0, rage: 0, calm: 0, help: 0, van: 0, vanDone: 0, throws: 0, swish: 0, burst: 0, break: 0, big: 0, bigDone: 0, out: 0, animal: 0, torn: 0, say: 0, bump: 0, hands: 0, five: 0 };
  R.on = (name, d) => {
    if ((name === 'hit' && d.down && d.who >= 0) || (name === 'slip' && d.who >= 0) || (name === 'land' && d.who >= 0)) n.down++;
    const map = { timber: 'shelf', spill: 'spill', blamed: 'blame', catch: 'catch', thief: 'thieves', caught: 'caught', laugh: 'laugh', storm: 'storm', rage: 'rage', calm: 'calm', helped: 'help', van: 'van', vanDone: 'vanDone', throw: 'throws', swish: 'swish', burst: 'burst', break: 'break', bigNew: 'big', bigDone: 'bigDone', out: 'out', animal: 'animal', torn: 'torn', say: 'say', bump: 'bump', allHands: 'hands', five: 'five' };
    if (map[name] && !(name === 'spill' && d.k === 5)) n[map[name]]++;
  };
  R.step(10);
  if (!R.open()) throw Error('doors never opened');
  const S = R.S, idle = () => Object.values(S.life.stats).reduce((a, s) => a + s.idle, 0);
  let wait = 0, stuck = 0, steps = 0, open = 0, share = 0;
  R.until((W) => {
    if (W.round.phase === 'open') {
      steps++;
      wait += W.npcs.filter((p) => p.b?.mode === 'wait').length;
      open += W.npcs.length;
      share = idle();
      for (const c of W.clerks) stuck = Math.max(stuck, W.life.bots[c.id]?.nav.stuck ?? 0);
    }
    return W.round.phase === 'results';
  }, 400);
  const r = S.round.result;
  return { ...n, stars: r.stars, cash: r.cash, prices: r.prices, slips: S.slips[0], shut: r.shut ? 1 : 0, served: S.life.tally.served, wait: wait / steps, npcs: open / steps, stuck, idle: share / S.clerks.length / (steps / 30), result: r, totals: r.totals, room: R };
}

if (process.argv[1]?.endsWith('balance.mjs')) {
  const t0 = performance.now();
  for (const crew of crews.split(',').map(Number)) {
    const rows = [];
    for (let seed = 1; seed <= Number(seeds); seed++) rows.push(playDay({ seed: seed * 71 + crew, crew, skill, mode, store: mode === 'team' ? DAYS[day].map : 'auto', bots: Number(helpers) }));
    const avg = (k) => Math.round((rows.reduce((a, r) => a + r[k], 0) / rows.length) * 10) / 10, star = [0, 1, 2, 3].map((k) => rows.filter((r) => r.stars === k).length);
    console.log(`${mode === 'team' ? DAYS[day].name : mode} crew ${crew} ${skill}  stars ${star.join('/')}  cash ${rows.map((r) => (mode === 'rival' ? r.totals.join(':') : r.cash)).join(' ')} of ${rows[0].prices}  shut ${avg('shut')}`);
    console.log('   ' + ['served', 'slips', 'storm', 'rage', 'calm', 'wait', 'npcs', 'idle', 'stuck', 'down', 'shelf', 'spill', 'blame', 'catch', 'thieves', 'caught', 'help', 'van', 'vanDone', 'throws', 'swish', 'burst', 'big', 'bigDone', 'animal', 'out', 'laugh', 'torn', 'say', 'bump', 'five'].map((k) => k + ' ' + avg(k)).join('  '));
  }
  console.log(((performance.now() - t0) / 1000).toFixed(0) + ' s');
}
