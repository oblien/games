// The body is the path of the head. So a jump of the head travels backwards as a hump. When does it reach somebody on the back?
const V = 50, dt = 1 / 60;
function path(kind) {
  let s = 0, off = 0, vy = 0, t = 0; const tr = [];
  while (t < 9) {
    if (kind === 'buck') { if (Math.abs(t - 1) < dt / 2) vy = 52; if (vy || off > 0) { vy -= (45 + vy * .12) * dt; off += vy * dt; if (off <= 0) { off = 0; vy = 0; } } }
    else { const want = t > 1 && t < 1 + kind ? -22 : 0; vy += ((want - off) * 9 - vy) * Math.min(1, dt * 7); off += vy * dt; }
    s += V * dt; t += dt; tr.push([t, s, off]);
  }
  return tr;
}
const at = (tr, s) => { let lo = 0, hi = tr.length - 1; if (s <= tr[0][1]) return 0; while (hi - lo > 1) { const m = lo + hi >> 1; tr[m][1] < s ? lo = m : hi = m; } return tr[hi][2]; };
for (const kind of ['buck', 1.0, 2.0]) {
  const tr = path(kind); console.log(kind === 'buck' ? 'BUCK pressed at 0.0 s' : `DIVE held ${kind} s from 0.0 s`);
  for (const a of [22, 45, 80, 120, 170]) {
    let from = null, to = null, peak = 0;
    for (const [t, s] of tr) { const o = at(tr, s - a), v = (at(tr, s - a + 1) - at(tr, s - a - 1)) / 2 * V; peak = Math.abs(o) > Math.abs(peak) ? o : peak; const need = kind === 'buck' ? v > 28 : o < -12; if (need) { from ??= t - 1; to = t - 1; } }
    console.log(`  at ${String(a).padStart(3)} units behind the head: HOLD needed from ${from?.toFixed(2)} s for ${(to - from).toFixed(2)} s, extreme height ${peak.toFixed(0)}`);
  }
}
