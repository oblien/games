import { createWorld, stepWorld } from '../src/sim/world.js';
const w = createWorld({ seed: 5, people: [{ name: 'A' }] });
let go = 0, full = 0, stuck = 0; const t0 = performance.now(), seen = new Map(), crackSugar = [0, 0];
for (let i = 0; i < 30 * 210; i++) {
  const before = w.ants.map((a) => [a.on, a.x, a.z]);
  stepWorld(w, 1 / 30);
  for (const a of w.ants) { if (!a.on || a.who >= 0) continue; const b = before[a.i]; if (!b[0]) continue; const d = Math.hypot(a.x - b[1], a.z - b[2]); if (a.path && !a.act && a.wait <= 0 && w.t < a.pause) { full += 2.4 / 30; go += d; } if (a.act === 6) crackSugar[a.load === 1 ? 1 : 0]++; }
  if (i % 900 === 0) console.log(w.t.toFixed(0), 'inside', w.ants.filter((a) => a.on).length, 'outside', w.outside.length, 'loads', [0, 1, 2, 3].map((l) => w.ants.filter((a) => a.on && a.load === l).length).join('/'), 'minField', Math.min(...w.ants.filter((a) => a.on).map((a) => w.hall.field(a.x, a.z))).toFixed(2));
}
console.log('pace', (go / full * 100).toFixed(0) + '%', 'ms per step', ((performance.now() - t0) / 6300).toFixed(3), 'sugar into cracks by real ants (must be 0)', crackSugar);
