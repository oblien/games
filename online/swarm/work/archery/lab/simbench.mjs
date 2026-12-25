// Runs the untouched original sim + codec in plain Node. No DOM, no three.js.
import { performance } from 'node:perf_hooks';
import { createHash } from 'node:crypto';
const A = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/archery/';
const { default: Sim, CFG, WALLS, SPAWNS } = await import(A + 'src/sim.js');
const { encodeView, decodeView } = await import(A + 'src/net/codec.js');
const { BOW_STATS } = await import(A + 'src/war/bows.js');
const bows = Object.keys(BOW_STATS);
const mk = (n, team, level) => Array.from({ length: n }, (_, i) => ({ id: 's' + (i + 1), name: 'P' + (i + 1), color: '#fff', bot: level,
  team: team ? (i < n / 2 ? 0 : 1) : undefined, bow: { id: bows[i % 8], ...BOW_STATS[bows[i % 8]] } }));
const hash = s => createHash('sha1').update(JSON.stringify(s)).digest('hex').slice(0, 12);
const pct = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length * p))]; };
console.log('walls', WALLS.length, 'spawns', SPAWNS.length, 'arena', CFG.W + 'x' + CFG.H, 'arrow m/s', CFG.ULT_SPEED, 'gravity', CFG.G, 'm/tick', CFG.ULT_SPEED * CFG.TICK);
for (const [label, n, team, level] of [['1v1 ffa', 2, false, 'normal'], ['3v3 team', 6, true, 'normal'], ['4v4 team', 8, true, 'normal'], ['8 ffa', 8, false, 'normal'], ['8 ffa hard', 8, false, 'hard']]) {
  const len = [], sizes = [], full = [], arrows = [], evs = [], state = []; let ticks = 0, ms = 0, kills = 0, shots = 0, hits = 0, heads = 0, ults = 0;
  for (let m = 0; m < 12; m++) {
    const s = Sim.init({ seed: 1000 + m, mode: team ? 'team' : 'ffa', teams: 2, players: mk(n, team, level) });
    while (!s.over) {
      const t0 = performance.now(); Sim.step(s, {}); ms += performance.now() - t0; ticks++;
      for (const e of s.events) { if (e.type === 'kill') kills++; if (e.type === 'shot') { shots++; if (e.ultimate) ults++; } if (e.type === 'hit') { hits++; if (e.head) heads++; } }
      if (s.tick % 7 === 0) { sizes.push(JSON.stringify(encodeView(s, 's1', {})).length); arrows.push(s.arrows.length); evs.push(s.events.length); }
      if (s.tick % 200 === 0) { full.push(JSON.stringify(encodeView(s, 's1', { full: true, stuck: true })).length); state.push(JSON.stringify(s).length); }
    }
    len.push(s.t);
  }
  console.log(label.padEnd(11), 'match s', len.map(x => x | 0).join(','), '| us/tick', (ms / ticks * 1000).toFixed(1), '| kills/min', (kills / (len.reduce((a, b) => a + b) / 60)).toFixed(1),
    '| hit%', (100 * hits / shots).toFixed(0), 'head%', (100 * heads / hits).toFixed(0), 'ult shots', ults, '| view bytes p50/p95/max', pct(sizes, .5), pct(sizes, .95), Math.max(...sizes), '| full+stuck max', Math.max(...full), '| raw state max', Math.max(...state), '| arrows p95/max', pct(arrows, .95), Math.max(...arrows));
}
// determinism: same seed, two independent runs; and JSON round trip in the middle (host migration)
const run = (mid) => { let s = Sim.init({ seed: 77, mode: 'team', teams: 2, players: mk(8, true, 'normal') }); for (let i = 0; i < 1500 && !s.over; i++) { if (mid && i === 700) s = JSON.parse(JSON.stringify(s)); Sim.step(s, {}); } return hash(s); };
console.log('deterministic', run(false), run(false), 'after JSON checkpoint at tick 700', run(true));
// does decodeView rebuild a Sim-shaped state?
const s = Sim.init({ seed: 5, mode: 'team', teams: 2, players: mk(8, true, 'normal') }); for (let i = 0; i < 400; i++) Sim.step(s, {});
const d = decodeView(null, JSON.parse(JSON.stringify(encodeView(s, 's3', { full: true, stuck: true }))), 'you');
console.log('decoded me', d.players[2].id, 'fields', Object.keys(d.players[2]).join(' '));
console.log('sim player fields', Object.keys(s.players[2]).join(' '));
