// Naive bots that see ONLY snapshot(id) and act ONLY through command(). Proves bots need no engine hook.
import { conductor } from '../copy/src/rules.js';
import { stations, approachPoint } from '../copy/src/layout.js';
import { nearStation } from '../copy/src/deck.js';
const solve = ({ layout: l, i, step }) => [() => l, () => l, () => l.map((v, j) => v * 4 + j), () => l.flatMap((v, j) => Array(4 - v).fill(j)), () => l.map((_, j) => l.indexOf(j)), () => [0, 1, 0, 1, 0, 1, 0, 1], () => l][i]()[step];
function play(n, seed) {
  let s = seed; const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  const ids = Array.from({ length: n }, (_, i) => 'bot0000' + i);
  const sim = conductor({ random: rnd, stamp: () => 't' + rnd() });
  const all = { host: ids[0], players: ids, reserved: ids }; sim.update(all);
  sim.command(ids[0], [sim.state.token, 'begin']);
  const mind = ids.map(() => ({ wait: 0, goal: -1, ser: 0, sus: null })); let t = 0, meetings = 0, kills = 0, wasVote = false;
  while (sim.state.phase !== 'result' && t < 900) {
    sim.tick(0.05); t += 0.05;
    const vote = sim.state.phase === 'vote'; if (vote && !wasVote) meetings++; wasVote = vote;
    if (Math.round(t * 20) % 4) continue;
    ids.forEach((id, k) => {
      const v = sim.snapshot(id), m = mind[k], me = v.players[k], send = (...a) => sim.command(id, [v.token, ...a]);
      if (!me || v.final) return;
      if (v.vote) { if (!me.dead && v.vote.mine === null && rnd() < 0.05) { const alive = v.players.filter((p) => !p.dead && p.i !== k); const pick = m.sus != null && !v.players[m.sus].dead ? m.sus : rnd() < 0.45 ? -1 : alive[Math.floor(rnd() * alive.length)].i; send('ballot', pick, v.vote.id); } return; }
      if (v.intro || t < m.wait) return;
      if (v.role === 'crew') { if (v.report >= 0 && !me.dead) { const near = v.players.filter((p) => p.x != null && p.i !== k && !p.dead); m.sus = near.length === 1 ? near[0].i : m.sus; send('report'); return; } if (v.leak && !me.dead) { const g = v.leak.sites[k % v.leak.sites.length]; if (nearStation(me) === g) { if (!v.sealing) send('seal'); } else if (!me.move) send('go', ...Object.values(approachPoint(k, g)), ++m.ser); return; } }
      if (v.role === 'killer') { const others = v.players.filter((p) => p.x != null && p.i !== k && !p.dead); if (v.kill === 0 && v.victim >= 0 && others.length <= 1) { send('kill', v.victim); kills++; m.wait = t + 0.4; return; } if (!v.breach && rnd() < 0.02) send('breach'); if (v.kill === 0 && others.length === 1) { send('go', others[0].x, others[0].y, ++m.ser); return; } }
      if (v.work) { send('key', v.work.id, solve(v.work)); m.wait = t + 0.5 + rnd() * 0.5; return; }
      const near = nearStation(me);
      if (m.goal >= 0 && near === m.goal && !me.move) { if (v.role === 'crew' && !v.done.includes(near)) send('task'); m.goal = -1; m.wait = t + 0.6 + rnd(); return; }
      if (m.goal < 0 || !me.move) { const open = stations.slice(0, 7).filter((q) => !v.done.includes(q.id)); if (!open.length) return; m.goal = open[Math.floor(rnd() * open.length)].id; send('go', ...Object.values(approachPoint(k, m.goal)), ++m.ser); }
    });
  }
  return { crew: sim.state.final?.crew, reason: sim.state.final?.reason, t, meetings, bodies: sim.state.members.filter((p) => p.dead).length };
}
const a = performance.now(); let total = 0;
for (const n of [2, 3, 4, 5, 6, 8]) {
  const r = Array.from({ length: 60 }, (_, i) => play(n, 1000 * n + i * 17 + 1)); total += r.length;
  const reasons = {}; r.forEach((x) => (reasons[x.reason] = (reasons[x.reason] ?? 0) + 1));
  console.log(n + 'p', 'crew win', Math.round((r.filter((x) => x.crew).length / r.length) * 100) + '%', 'avg', Math.round(r.reduce((q, x) => q + x.t, 0) / r.length) + 's', 'meetings', (r.reduce((q, x) => q + x.meetings, 0) / r.length).toFixed(1), JSON.stringify(reasons));
}
console.log(total, 'full matches in', Math.round(performance.now() - a), 'ms');
