// Plain arithmetic for the design notes. Constants are copied from `pt` in jeu-B6rSYFbL.js. No game code runs here.
const g = 9.81, grip = 1.1 * g, f = (x, n = 2) => x.toFixed(n);
console.log('--- jump: impulse 1.5 + 3.2*charge^0.85, obstacle is cleared while y > h - 0.12 (class _x check in #s)');
for (const [name, charge] of [['quarter', 0.25], ['half', 0.5], ['full', 1]]) {
  const v = 1.5 + 3.2 * charge ** 0.85;
  const row = [0.35, 0.45, 0.6, 0.8, 1.0].map((h) => { const y = h - 0.12, d = v * v - 2 * g * y; return d <= 0 ? `h${h}: no` : `h${h}: ${f(2 * Math.sqrt(d) / g)} s = ${f(12 * 2 * Math.sqrt(d) / g, 1)} m at 12 m/s`; });
  console.log(name.padEnd(8), `hold ${f(charge * 0.55)} s, v ${f(v)} m/s, apex ${f(v * v / 2 / g)} m, air ${f(2 * v / g)} s |`, row.join(' | '));
}
console.log('--- elbow: sideways push v on the ground is stopped by the tyres at', f(grip), 'm/s2');
for (const v of [3, 4, 5, 6]) console.log(`  ${v} m/s -> ${f(v * v / 2 / grip)} m on the ground, ${f(v * 0.5)} m after 0.5 s in the air`);
console.log('--- wind of 5 m/s2: ground drift', f(5 / (11 * 1.6)), 'm/s, in the air after 0.9 s', f(0.5 * 5 * 0.81), 'm');
console.log('--- mud: extra rolling 0.45 g over 5 m from 12 m/s ->', f(Math.sqrt(144 - 2 * 0.45 * g * 5), 1), 'm/s; planks +14 m/s2 over 4 m from 12 ->', f(Math.sqrt(144 + 2 * 14 * 4), 1), 'm/s');
console.log('--- top speed at slope 0.46 without pedalling', f(Math.sqrt((g * Math.sin(Math.atan(0.46)) - 0.05 * g) / 0.006), 1), 'm/s');
console.log('--- match time');
for (const [runs, len, v] of [[4, 500, 11], [5, 500, 11], [5, 430, 11]]) { const ride = len / v + 12; console.log(`  ${runs} runs, ${len} m at ${v} m/s: ride+gate ${f(ride, 0)} s, run ${f(12 + 3 + ride + 5, 0)} s, match ${f(runs * (20 + ride) / 60, 1)} min`); }
console.log('--- trap density on 460 usable metres (cap 24)');
for (const p of [2, 4, 6, 8, 12]) { const per = Math.min(3, Math.max(1, Math.ceil(6 / p))); let s = `  ${p} players, ${per} each:`; for (let r = 1; r <= 4; r++) { const n = Math.min(24, p * per * r); s += ` run ${r}: ${n} traps, one per ${f(460 / n, 0)} m = ${f(460 / n / 12, 1)} s;`; } console.log(s); }
console.log('--- net');
const bits = { index: 4, s: 17, lat: 11, h: 9, v: 8, vl: 7, vy: 8, heading: 8, pitch: 7, lean: 7, bar: 5, flags: 7, crank: 5 };
const one = Object.values(bits).reduce((a, b) => a + b); for (const n of [4, 8, 12]) console.log(`  ${n} riders: ${one} bits each, ${Math.ceil(one * n / 8)} bytes, ${4 * Math.ceil(Math.ceil(one * n / 8) / 3)} characters`);
for (const guests of [3, 7, 11]) { const hz = Math.max(4, Math.min(15, (120 * 0.95 - 15) / guests)); const age = 1000 / hz / 2 + 40 + 33 + 40; console.log(`  ${guests + 1} players: guest rate ${f(hz, 1)}/s, average age of a guest pose at another guest about ${f(age, 0)} ms (40 ms per hop assumed) = ${f(12 * age / 1000, 1)} m at 12 m/s; error left after extrapolation while braking at 8.4 m/s2 ${f(0.5 * 8.4 * (age / 1000) ** 2)} m`); }
