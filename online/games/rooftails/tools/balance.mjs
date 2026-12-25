// Plays bot rounds without network and prints the table of DESIGN section 11.
//   node tools/balance.mjs [seats=2,4,6,8,12] [rounds=40] [level=1] [world=greybox] [seed=1]
// Everything runs through createRules, the same code as in the game. 200 rounds: node tools/balance.mjs 8 200, one process per room size.
import { createRules } from '../src/core/index.js';
import { TIMES } from '../src/core/tables.js';
import { isLive } from '../src/core/game.js';

const [sizes = '2,4,6,8,12', count = '40', level = '1', world = 'greybox', salt = '1'] = process.argv.slice(2);
const load = async (id) => (await import('../src/worlds/' + id + '/index.js')).default;

/** A room full of bots. The rules cannot tell the difference. */
export function botTable(worldRow, seats, options = {}, start = 1000) {
  const id = worldRow.id, rules = createRules({ worlds: { [id]: worldRow }, playable: [id], defaultWorld: id }), log = [], list = [];
  let state = null;
  const ctx = {
    time: start, tick: 0, dt: 1 / 30, solo: false, saves: 0,
    get seats() { return list.slice(); },
    seat: (key) => list.find((s) => s.id === key),
    input: () => null,
    broadcast: (name, data) => void log.push({ ...data, name, clock: ctx.time }),
    send() {},
    addBot() {
      let index = 0;
      while (list.some((s) => s.index === index)) index++;
      const seat = { id: 'bot-' + index, index, name: 'Bot ' + index, isBot: true, isHost: false, connected: true, owner: null };
      list.push(seat);
      list.sort((a, b) => a.index - b.index);
      rules.join(state, seat, ctx);
      return seat;
    },
    removeBot(key) {
      const seat = list.find((s) => s.id === key);
      list.splice(list.indexOf(seat), 1);
      rules.leave(state, seat, ctx);
    },
    save: () => void ctx.saves++,
  };
  state = rules.init(ctx);
  Object.assign(state.lobby.opts, { fill: seats, rounds: 1e6, ...options });
  return {
    rules, ctx, log, get state() { return state; },
    step() {
      ctx.time += 1000 / 30;
      ctx.tick++;
      rules.step(state, 1 / 30, ctx);
    },
  };
}

function measure(t, rounds) {
  const g = t.rules.game, rows = [];
  g.onSoak = (cat) => void t.log.push({ name: 'soaking', s: cat.seat, clock: t.ctx.time });
  g.enter(t.state, t.ctx);
  t.state.lobby.phase = 'play';
  g.flow.startMatch();
  while (rows.length < rounds) {
    const r = t.state.round, row = { wins: '', first: null, hunt: r.plan.hunt, hiders: r.of, patrol: r.plan.patrol };
    t.log.length = 0;
    // The role card and the Reveal are only for people.
    r.endsAt = t.ctx.time;
    while (!isLive(t.state.round)) t.step();
    const begin = t.ctx.time;
    let steps = 0;
    const cpu = process.cpuUsage();
    while (t.state.round === r && r.phase !== 'reveal') {
      t.step();
      steps++;
    }
    const used = process.cpuUsage(cpu), secs = (v) => (v - begin) / 1000, caught = t.log.filter((e) => e.name === 'caught'), cats = [...r.cats.values()], hiders = cats.filter((c) => c.role !== 'patrol'), patrol = cats.filter((c) => c.role === 'patrol');
    const over = t.log.find((e) => e.name === 'over'), hits = t.log.filter((e) => e.name === 'shot' && e.soak > 0), end = secs(over.clock), bolts = t.log.filter((e) => e.name === 'bolt'), late = t.log.filter((e) => e.name === 'shot' && e.back && end - secs(e.clock) < 60);
    // One hunt after somebody = hits on the same cat with less than 8 s between them
    const chases = [];
    for (const h of hiders) {
      let last = -1e9;
      for (const e of t.log) {
        if (e.name !== 'soaking' || e.s !== h.seat) continue;
        if (e.clock - last > 8000) chases.push({ seat: h.seat, end: e.clock });
        chases[chases.length - 1].end = last = e.clock;
      }
    }
    Object.assign(row, {
      wins: over.winner, end, first: caught.length ? secs(caught[0].clock) : null, ms: (used.user + used.system) / 1000 / steps,
      survive: hiders.reduce((sum, h) => { const c = caught.find((e) => e.s === h.seat); return sum + Math.min(1, (c ? secs(c.clock) : r.plan.hunt) / r.plan.hunt); }, 0) / hiders.length,
      back: patrol.reduce((n, c) => n + c.stats.backfires, 0) / patrol.length, soaked: patrol.reduce((n, c) => n + c.stats.soaked, 0) / patrol.length, tail: t.log.some((e) => e.name === 'tail'), escape: t.log.some((e) => e.name === 'escape'),
      caught: caught.length, hits: hits.length, chases: chases.length, away: chases.filter((c) => !caught.some((e) => e.s === c.seat && Math.abs(e.clock - c.end) < 500)).length, bolts: bolts.length,
      ghosts: late.length ? late.filter((e) => t.log.some((h) => h.name === 'haunt' && h.p === e.target && e.clock - h.clock < 3000 && e.clock >= h.clock)).length / late.length : null,
      hiderPoints: hiders.reduce((n, c) => n + c.gain, 0) / hiders.length, patrolPoints: patrol.reduce((n, c) => n + c.gain, 0) / patrol.length,
    });
    rows.push(row);
    while (t.state.round === r) {
      r.endsAt = t.ctx.time;
      t.step();
    }
  }
  return rows;
}
const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : NaN), pct = (v) => (Number.isNaN(v) ? '-' : Math.round(v * 100) + '%'), one = (v) => (Number.isNaN(v) ? '-' : v.toFixed(1));
const middle = (list) => (list.length ? [...list].sort((a, b) => a - b)[list.length >> 1] : NaN);

export function table(rows) {
  const has = (key) => rows.filter((r) => r[key] !== null).map((r) => r[key]);
  return {
    rounds: rows.length, 'patrol wins': pct(mean(rows.map((r) => Number(r.wins === 'patrol')))), 'first catch s': one(mean(has('first'))) + ' / ' + one(middle(has('first'))), 'no catch': pct(mean(rows.map((r) => Number(r.first === null)))), survival: pct(mean(has('survive'))),
    'hits escaped': pct(rows.reduce((n, r) => n + r.away, 0) / Math.max(1, rows.reduce((n, r) => n + r.chases, 0))), backfires: one(mean(has('back'))), soaked: one(mean(has('soaked'))), 'last tail': pct(mean(rows.map((r) => Number(r.tail)))), escape: pct(mean(rows.map((r) => Number(r.escape)))),
    'ghost backfires': pct(mean(has('ghosts'))), 'points H / P': Math.round(mean(has('hiderPoints'))) + ' / ' + Math.round(mean(has('patrolPoints'))), 'round s': one(mean(has('end'))) + ' of ' + rows[0].hunt, 'step ms': mean(has('ms')).toFixed(3),
  };
}
if (process.argv[1]?.endsWith('balance.mjs')) {
  const row = await load(world), out = {};
  for (const n of sizes.split(',').map(Number)) out[n + ' seats'] = table(measure(botTable(row, n, { level: Number(level) }, 1000 + Number(salt) * 7919), Number(count)));
  const keys = Object.keys(Object.values(out)[0]);
  console.log(['', ...Object.keys(out)].map((h, i) => (i ? h.padStart(14) : h.padEnd(16))).join(''));
  for (const k of keys) console.log(k.padEnd(16) + Object.values(out).map((o) => String(o[k]).padStart(14)).join(''));
  void TIMES;
}
