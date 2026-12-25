import { p6 } from '../node/sim-raw.mjs';
import { createHash } from 'node:crypto';
import { f as setArena } from '../node/world-3qRJ45ut.js';
const K = ['orc-warrior','orc-shaman','undead-rogue','gnome-mage','human-paladin'];
export function match({ seed, a, b, diff = 'normal', prep = 3, arena = 'stottannringen', net = false, max = 400, onTick }) {
  setArena(arena);
  const sim = p6({ seed, difficulty: diff, prep, net, teams: [a.map(k => ({ klass: k, control: 'bot' })), b.map(k => ({ klass: k, control: 'bot' }))] });
  const h = createHash('sha1'); const ev = {}; let steps = 0, t0 = performance.now(), worst = 0;
  while (sim.phase !== 'over' && steps < max * 30) { const s0 = performance.now(); sim.step(); worst = Math.max(worst, performance.now() - s0); const E = sim.drainEvents(); for (const e of E) ev[e.type] = (ev[e.type] ?? 0) + 1; steps++; onTick?.(sim, E);
    if (steps % 15 === 0) h.update(JSON.stringify(sim.list.map(u => [u.pos.x, u.pos.z, u.hp, u.res]))); }
  return { sim, steps, ev, ms: performance.now() - t0, worst, hash: h.digest('hex').slice(0, 12) };
}
if (import.meta.url === 'file://' + process.argv[1]) {
  const gl = Object.keys(globalThis).length;
  for (const [n, a, b] of [['1v1', [K[0]], [K[3]]], ['2v2', [K[0], K[1]], [K[2], K[4]]], ['3v3', [K[0], K[1], K[3]], [K[2], K[4], K[3]]]]) {
    const r = [1, 1, 2].map(seed => match({ seed, a, b }));
    console.log(n, 'same-seed identical:', r[0].hash === r[1].hash, '| seed2 differs:', r[2].hash !== r[0].hash, '|', r.map(x => `win=${x.sim.winner} fight=${x.sim.fightTime.toFixed(0)}s avgStep=${(x.ms / x.steps * 1000).toFixed(0)}us worst=${x.worst.toFixed(1)}ms`).join(' ; '));
    console.log('   events/s', Object.entries(r[0].ev).map(([k, v]) => k + ':' + (v / r[0].steps * 30).toFixed(2)).join(' '));
  }
}
