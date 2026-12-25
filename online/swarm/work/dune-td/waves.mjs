// Why do climbers fly? Counts danger intervals per climber and what became of them.
import * as T from '/home/games/online/games/dune-spice-run/src/tune.js';
import { addPerson, createWorld, lineUp, stepWorld, ST } from '/home/games/online/games/dune-spice-run/src/sim/world.js';
import { think } from '/home/games/online/games/dune-spice-run/src/sim/bots.js';
import { danger } from '/home/games/online/games/dune-spice-run/src/sim/people.js';
const n = +process.argv[2] || 5, M = +process.argv[3] || 6;
const L = [0.5, 0.35, 0.65, 0.45, 0.55, 0.4, 0.6, 0.5];
const c = { waves: 0, held: 0, thrown: 0, noHold: 0, late: 0, dropped: 0, kind: {}, len: [] , why: {}, roar: 0, eat: 0, roarNone: 0, off:{} };
for (let m = 1; m <= M; m++) {
  const W = createWorld({ seed: m * 7919, people: n });
  for (let i = 0; i < n; i++) lineUp(W, addPerson(W, { bot: true, name: 'B' + i, level: L[i] }), Math.floor(i / W.worms.length), i % W.worms.length);
  const st = W.people.map(() => ({ d: 0, t: 0, held: 0 }));
  while (!W.over) {
    const before = W.people.map((p) => p.st);
    stepWorld(W, 1 / 30, think);
    for (const p of W.people) {
      const q = st[p.i], w = W.worms[p.w];
      const d = p.st === ST.BACK ? danger(w, p.a, w.s, w.v) : 0;
      if (d && !q.d) { q.t = 0; q.held = 0; c.waves++; q.k = d; }
      if (d) { q.t++; if (p.hold) q.held++; }
      if (!d && q.d && p.st === ST.BACK) { c.held++; c.len.push(q.t); }
      q.d = d;
    }
    for (const [name, e] of W.events.splice(0)) {
      if (name === 'fly') { c.why[e.why] = (c.why[e.why] ?? 0) + 1; if (e.why === 'wave') { const q = st[e.i]; c.thrown++; const k = q.k === 2 ? 'buried' : 'rise'; c.kind[k] = (c.kind[k] ?? 0) + 1; if (!q.held) c.noHold++; else c.dropped++; } }
      if (name === 'roar') { c.roar++; }
      if (name === 'eat') c.eat++;
    }
  }
}
c.len.sort((a, b) => a - b);
console.log(JSON.stringify({ ...c, len: [c.len[0], c.len[c.len.length >> 1], c.len.at(-1)], perMatch: { waves: c.waves / M, thrown: c.thrown / M } }));
