// Committed bite: wind-up (mouth opens, roar), then a fast lunge with weak steering. Monte Carlo with human reaction times.
const A = a => Math.atan2(Math.sin(a), Math.cos(a)), cl = (v, a, b) => Math.min(b, Math.max(a, v));
let s = 12345; const rnd = () => ((s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0), ((s ^ s >>> 13) >>> 0) / 4294967296), gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / .577 * .5;
function lunge(k, D, dodge) {
  let x = 0, z = 0, a = gauss() * .12, t = 0, dashLeft = 0; const dt = 1 / 60;
  let px = 0, pz = D, h = rnd() * 6.283, moving = rnd() < .8;                       // person busy running somewhere
  const react = Math.max(.16, .30 + gauss() * .08), side = rnd() < .5 ? 1 : -1, wrong = rnd() < .12;
  const hist = []; let vx = moving ? Math.sin(h) * 24 : 0, vz = moving ? Math.cos(h) * 24 : 0, dashed = false;
  const total = k.wind + k.time;
  while (t < total) {
    if (dodge && t > react) {
      const b = Math.atan2(px - x, pz - z), d = side; vx = Math.cos(b) * d * 24; vz = -Math.sin(b) * d * 24;
      const eta = (Math.hypot(px - x, pz - z) - 8) / k.v; const when = t > k.wind && eta < .42 + gauss() * .12;
      if (dodge === 'dash' && !dashed && when) { dashed = true; dashLeft = k.dash; }
      if (dashed && dashLeft > 0) { const m = Math.min(dashLeft, 88 * dt), dd = wrong ? 0 : d; px += Math.cos(b) * dd * m; pz -= Math.sin(b) * dd * m; dashLeft -= m; }
    }
    px += vx * dt; pz += vz * dt; hist.push([px, pz, vx, vz]);
    const o = hist[Math.max(0, hist.length - 1 - 13)];                              // rider sees 0.1 s old picture and needs 0.12 s to correct
    const v = t < k.wind ? k.cruise : k.v, w = t < k.wind ? k.turn : k.w, T = Math.hypot(o[0] - x, o[1] - z) / k.v;
    const goal = Math.atan2(o[0] + o[2] * T - x, o[1] + o[3] * T - z); a = A(a + cl(A(goal - a), -w * dt, w * dt));
    x += Math.sin(a) * v * dt; z += Math.cos(a) * v * dt; t += dt;
    const fx = Math.sin(a), fz = Math.cos(a), along = (px - x) * fx + (pz - z) * fz, sd = Math.abs((px - x) * fz - (pz - z) * fx);
    if (t > k.wind && along > -4 && along < 12 && sd < k.mouth) return 1;
  }
  return 0;
}
const N = 3000;
for (const k of [
  { name: 'FINAL wind .45 lunge 105 for 1.1 s, turn .35, mouth 15, dash 22', cruise: 50, turn: .85, wind: .45, v: 105, w: .35, time: 1.1, mouth: 15, dash: 22 },
  { name: 'A wind .35 lunge 105 for 1.1 s, turn .35, mouth 15, dash 22', cruise: 50, turn: .85, wind: .35, v: 105, w: .35, time: 1.1, mouth: 15, dash: 22 },
  { name: 'B wind .45 lunge 105 for 1.0 s, turn .30, mouth 14, dash 24', cruise: 50, turn: .85, wind: .45, v: 105, w: .30, time: 1.0, mouth: 14, dash: 24 },
  { name: 'C wind .45 lunge 95 for 1.1 s, turn .45, mouth 14, dash 24', cruise: 50, turn: .85, wind: .45, v: 95, w: .45, time: 1.1, mouth: 14, dash: 24 }]) {
  console.log(k.name);
  for (const m of [false, 'run', 'dash']) console.log('  ' + (m === false ? 'did not notice' : m === 'run' ? 'runs aside, dash on cooldown' : 'runs aside and dashes').padEnd(30) + [30, 45, 60, 80, 100, 120].map(D => { let h = 0; for (let i = 0; i < N; i++) h += lunge(k, D, m); return `${D}u ${(100 * h / N).toFixed(0)}%`; }).join('   '));
}
