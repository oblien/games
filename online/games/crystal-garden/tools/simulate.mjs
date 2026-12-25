// Bot matches in Node. node tools/simulate.mjs [matches] [pots] [levels, comma separated] : prints what the design promises, measured.
import { createWorld, stepWorld, inRing } from '../src/sim/world.js';
import { think } from '../src/sim/bots.js';
import { RULES as R } from '../src/rules.js';
import { goals } from '../src/sim/outcome.js';

export function playMatch({ seed = 1, pots = 4, levels = ['normal'], per = 1, seasons = 3, twist = -1 } = {}) {
  const n = pots * per, hands = Array.from({ length: n }, (_, i) => ({ pot: i % pots, bot: levels[i % levels.length] }));
  const w = createWorld({ seed, pots, hands, seasons, twist });
  const m = { slaps: 0, slapsHolding: 0, tugs: 0, goldTouch: 0, goldWon: 0, slips: 0, steals: 0, throws: 0, grabs: 0, bonks: 0, misses: 0, bells: 0, pours: 0, foreign: 0, foreignBad: 0, foreignGood: 0, ownBad: 0, good: 0, gems: { treasure: 0, myth: 0, plain: 0 }, lead: 0, afterSeason: [], flips: 0, hit: hands.map(() => 0), contact: hands.map(() => []), idle: hands.map(() => 0), idleMax: hands.map(() => 0), hold: hands.map(() => 0), swing: 0, last2: 0, empty: 0, dry: 0 };
  let leader = -1, wishes = w.pots.map((p) => p.wish), prevRing = null;
  const idleNow = hands.map(() => 0);
  while (w.phase !== 'over' && w.time < 1e6) {
    if (w.phase === 'day' && w.bellAt - w.time < 2000 && w.bellAt - w.time > 1966) prevRing = w.pots.map((p) => inRing(w, p).map((j) => j.id).join());
    stepWorld(w, 1 / R.TICK, think);
    for (const h of w.hands) {
      const busy = h.jug >= 0 || w.time < h.numb || h.brain?.plan;
      if (h.jug >= 0) m.hold[h.i] += 1 / R.TICK;
      if (w.phase === 'day' && !busy) { idleNow[h.i] += 1 / R.TICK; m.idle[h.i] += 1 / R.TICK; m.idleMax[h.i] = Math.max(m.idleMax[h.i], idleNow[h.i]); } else idleNow[h.i] = 0;
    }
    for (const [name, d] of w.events.splice(0)) {
      const touch = (i) => i >= 0 && m.contact[i].push(w.time);
      if (name === 'slap') { m.slaps++; if (d.jug >= 0) m.slapsHolding++; m.hit[d.to]++; touch(d.to); touch(d.by); }
      if (name === 'miss') m.misses++;
      if (name === 'tug') { m.tugs++; touch(d.by); touch(d.from); }
      if (name === 'slip') m.slips++;
      if (name === 'throw') m.throws++;
      if (name === 'bonk') { m.bonks++; touch(d.by); touch(d.to); }
      if ((name === 'grab' || name === 'tug') && w.jugs.find((j) => j.id === d.jug)?.kind === 5) m.goldTouch++;
      if (name === 'grab') { m.grabs++; if (d.stolen) { m.steals++; touch(d.by); for (const h of w.hands) if (h.pot === d.ring) touch(h.i); } }
      if (name === 'bell') {
        m.bells++;
        if (!d.pots.length) m.empty++;
        for (const row of d.pots) {
          if (prevRing && prevRing[row.pot] !== row.jugs.map((x) => x[0]).join()) m.last2++;
          for (const [, last, good] of row.jugs) {
            m.pours++;
            if (good > 0) m.good++;
            if (last >= 0 && w.hands[last].pot !== row.pot) { m.foreign++; if (good < 0) m.foreignBad++; if (good > 0) m.foreignGood++; for (const h of w.hands) if (h.pot === row.pot) touch(h.i); touch(last); } else if (good < 0) m.ownBad++;
          }
          if (row.gem) { m.gems[row.gem[2]]++; m.first ??= w.time / 1000; }
        }
        m.dry += w.pots.length - d.pots.length;
        w.pots.forEach((p, i) => { if (p.wish !== wishes[i] && p.beads.length) m.flips++; wishes[i] = p.wish; });
        const top = Math.max(...w.pots.map((p) => p.score)), who = w.pots.filter((p) => p.score === top);
        if (who.length === 1 && who[0].i !== leader) { if (leader >= 0) m.lead++; leader = who[0].i; }
      }
      if (name === 'dusk') m.afterSeason.push(w.pots.map((p) => p.score));
    }
  }
  const scores = w.pots.map((p) => p.score), order = [...scores].sort((a, b) => b - a);
  return { ...m, seconds: w.time / 1000, scores, winner: scores.indexOf(order[0]), tie: order[0] === order[1], margin: order[0] - order[1], stones: w.pots.map((p) => p.shelf.length) };
}
const avg = (list) => list.reduce((a, b) => a + b, 0) / Math.max(1, list.length);
export function report(games, n, pots) {
  const min = avg(games.map((g) => g.seconds)) / 60, per = (key) => (avg(games.map((g) => g[key])) / n / min).toFixed(1);
  const gem = (k) => avg(games.map((g) => g.gems[k])), all = gem('treasure') + gem('myth') + gem('plain');
  const gaps = games.flatMap((g) => g.contact.map((c) => { let worst = 0, last = 0; for (const t of [...c, g.seconds * 1000]) { worst = Math.max(worst, t - last); last = t; } return worst / 1000; }));
  const held = (s) => { const ok = games.filter((g) => !g.tie && g.afterSeason[s]); return (100 * avg(ok.map((g) => (g.afterSeason[s].indexOf(Math.max(...g.afterSeason[s])) === g.winner ? 1 : 0)))).toFixed(0) + '%'; };
  return {
    match: (min * 60).toFixed(0) + ' s playing', 'per player and minute': { grabs: per('grabs'), steals: per('steals'), slaps: per('slaps'), 'slaps on a carrier': per('slapsHolding'), tugs: per('tugs'), throws: per('throws'), misses: per('misses'), bonks: per('bonks') },
    'contacts with others per player and minute': (avg(games.map((g) => avg(g.contact.map((c) => c.length)))) / min).toFixed(1), 'longest time without contact, mean s': avg(gaps).toFixed(1), 'worst 5% s': gaps.sort((a, b) => a - b)[Math.floor(gaps.length * 0.95)].toFixed(1),
    'hands on the golden jug per day': avg(games.map((g) => g.goldTouch / g.bells)).toFixed(1), 'pours per bell': (avg(games.map((g) => g.pours / g.bells))).toFixed(1), 'good pours': (100 * avg(games.map((g) => g.good / g.pours))).toFixed(0) + '%', 'poured by a rival': (100 * avg(games.map((g) => g.foreign / g.pours))).toFixed(0) + '%', 'of these bad / good': (100 * avg(games.map((g) => g.foreignBad / Math.max(1, g.foreign)))).toFixed(0) + '% / ' + (100 * avg(games.map((g) => g.foreignGood / Math.max(1, g.foreign)))).toFixed(0) + '%',
    'rings changed in the last 2 s': (100 * avg(games.map((g) => g.last2 / (g.bells * pots)))).toFixed(0) + '%', 'dry pots per bell': (avg(games.map((g) => g.dry / g.bells / pots)) * 100).toFixed(0) + '%',
    'stones per pot': (all / pots).toFixed(1), 'first stone s': avg(games.map((g) => g.first ?? 99)).toFixed(0), 'treasure / myth / plain': [gem('treasure'), gem('myth'), gem('plain')].map((x) => ((100 * x) / all).toFixed(0) + '%').join(' / '), 'wish changes per stone': (avg(games.map((g) => g.flips)) / all).toFixed(2),
    'lead changes': avg(games.map((g) => g.lead)).toFixed(1), 'leader after season 1 wins': held(0), 'after season 2': held(1), scores: avg(games.flatMap((g) => g.scores)).toFixed(0), margin: avg(games.map((g) => g.margin)).toFixed(1), ties: games.filter((g) => g.tie).length,
    'idle share': (100 * avg(games.map((g) => avg(g.idle) / g.seconds))).toFixed(0) + '%', 'longest idle, mean s': avg(games.map((g) => avg(g.idleMax))).toFixed(1), 'carrying share': (100 * avg(games.map((g) => avg(g.hold) / g.seconds))).toFixed(0) + '%',
    'wins by place': Array.from({ length: pots }, (_, i) => games.filter((g) => g.winner === i && !g.tie).length).join(' '),
  };
}
if (process.argv[1] === import.meta.filename) {
  const [count = '60', pots = '4', levels = 'normal', per = '1'] = process.argv.slice(2), t = Date.now();
  const games = Array.from({ length: +count }, (_, i) => playMatch({ seed: 1000 + i, pots: +pots, levels: levels.split(','), per: +per }));
  console.log(report(games, +pots * +per, +pots), ((Date.now() - t) / +count).toFixed(0) + ' ms per match');
}
