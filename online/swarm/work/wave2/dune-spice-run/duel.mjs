// Person on foot against a steered worm head. Units: 1 = 0.3 m, person 6 tall, worm radius 17.
const A = a => Math.atan2(Math.sin(a), Math.cos(a)), cl = (v, a, b) => Math.min(b, Math.max(a, v));
const MOUTH = 15;                      // sideways reach of the bite
function duel({ v, w, foot, react, dash, dashDist, start, lead = true, delay = .15, reverse = false }) {
  // worm at origin heading +z, person at distance start. Person runs sideways once the head is closer than react seconds.
  let x = 0, z = 0, a = 0, px = 0, pz = start, t = 0, dashed = 0, dir = 1, best = 1e9; const dt = 1 / 60, hist = [];
  while (t < 14) {
    const d = Math.hypot(px - x, pz - z), eta = d / v;
    let vx = 0, vz = 0;
    if (eta < react) { const h = Math.atan2(px - x, pz - z); vx = Math.cos(h) * dir * foot; vz = -Math.sin(h) * dir * foot; }
    if (dash && eta < dash && dashed < dashDist) { const s = Math.min(dashDist - dashed, 80 * dt); const h = Math.atan2(px - x, pz - z), dd = reverse ? -dir : dir; px += Math.cos(h) * dd * s; pz -= Math.sin(h) * dd * s; dashed += s; if (reverse && dashed >= dashDist) dir = -dir; }
    px += vx * dt; pz += vz * dt; hist.push([px, pz, vx, vz]);
    const seen = hist[Math.max(0, hist.length - 1 - Math.round(delay / dt))];       // rider sees and reacts late
    const T = lead ? Math.min(2, Math.hypot(seen[0] - x, seen[1] - z) / v) : 0;
    const goal = Math.atan2(seen[0] + seen[2] * T - x, seen[1] + seen[3] * T - z);
    a = A(a + cl(A(goal - a), -w * dt, w * dt)); x += Math.sin(a) * v * dt; z += Math.cos(a) * v * dt; t += dt;
    const fx = Math.sin(a), fz = Math.cos(a), along = (px - x) * fx + (pz - z) * fz, side = Math.abs((px - x) * fz - (pz - z) * fx);
    best = Math.min(best, Math.hypot(px - x, pz - z));
    if (along > -4 && along < 12 && side < MOUTH) return { hit: true, t };
    if (along < -30) return { hit: false, t, miss: best };
  }
  return { hit: false, t, miss: best };
}
const rows = [];
for (const [name, v, w] of [['cruise 50, turn .85', 50, .85], ['surge 82, turn .60', 82, .6], ['original 58, turn .64', 58, .64], ['original surge 94, turn .64', 94, .64]])
  for (const [m, foot, dash, dashDist, reverse] of [['run only, 24/s', 24, 0, 0, false], ['run 24 + dash 20 at the end', 24, .45, 20, false], ['juke: run, then dash back', 24, .5, 20, true]]) {
    const ok = []; for (const react of [.4, .6, .8, 1, 1.3, 1.6, 2, 2.5, 3]) { const r = duel({ v, w, foot, react, dash, dashDist, start: 260, reverse }); ok.push(`${react}s:${r.hit ? 'EATEN' : 'safe+' + (r.miss - MOUTH).toFixed(0)}`); }
    rows.push(`${name} | ${m} | ${ok.join('  ')}`);
  }
console.log('Person starts to move when the head is this many seconds away:\n' + rows.join('\n'));
// Climbing time to the seat: rope lands anywhere on the body, seat at 22 behind the head, person runs 26/s on the back
for (const [n, s] of [['calm', 26], ['rider surges (wind -45%)', 26 * .55]]) console.log(`climb ${n}: from 60 -> ${((60 - 26) / s).toFixed(1)}s, from 110 -> ${((110 - 26) / s).toFixed(1)}s, from 190 -> ${((190 - 26) / s).toFixed(1)}s`);
// Buck: same integrator as the original free fall, heavier gravity
for (const [v0, g] of [[48, 18], [52, 45], [60, 45], [60, 60]]) { let y = 0, v = v0, t = 0, p = 0; do { v -= (g + v * .12) / 60; y += v / 60; p = Math.max(p, y); t += 1 / 60; } while (y > 0); console.log(`buck launch ${v0} gravity ${g}: height ${p.toFixed(0)}, air time ${t.toFixed(1)}s, ground covered at 50/s ${(50 * t).toFixed(0)}`); }
