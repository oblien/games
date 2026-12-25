// How fair are hits for a remote shooter? Original stepArrows (tests CURRENT victim positions) vs the same code with a
// per-player position history ("rewind"). The rewind variant is a 4-line text patch on a scratch copy of sim.js.
import fs from 'node:fs';
const A = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/archery/src/sim.js';
let src = fs.readFileSync(A, 'utf8');
const rep = (a, b) => { if (src.split(a).length !== 2) throw Error('anchor not unique: ' + a + ' x' + (src.split(a).length - 1)); src = src.replace(a, b); };
rep('const t = bodyEntry(ox, oy, oz, x-ox, y-oy, z-oz, p);', 'const t = bodyEntry(ox, oy, oz, x-ox, y-oy, z-oz, seenAt(s, p, a.lag));');
rep('function stepArrows(s, dt) {', `function seenAt(s, p, lag) { const h = p.hist; if (!lag || !h || !h.length) return p;
  const k = Math.min(h.length - 1, lag), i = Math.floor(k), f = k - i, a = h[h.length - 1 - i], b = h[Math.max(0, h.length - 2 - i)];
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f }; }
function stepArrows(s, dt) {`);
rep("s.arrows.push(a); p.invulnT = 0;", "a.lag = p.lag || 0; s.arrows.push(a); p.invulnT = 0;");
rep('  stepArrows(s, dt);\n', '  for (const p of s.players) { (p.hist ||= []).push([p.x, p.y]); if (p.hist.length > 12) p.hist.shift(); }\n  stepArrows(s, dt);\n');
fs.writeFileSync('sim-rewind.mjs', src);
const base = (await import(A)), rew = (await import('./sim-rewind.mjs'));
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function trial(M, { dist, lagTicks, rewind, seconds = 240, mode }) {
  const { Sim, CFG, WALLS } = M; WALLS.length = 0;                         // open field: isolates latency from cover
  const s = Sim.init({ seed: 3, players: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }] });
  CFG.KILLS_TO_WIN = 1e9; CFG.MATCH_T = 1e9; CFG.RESPAWN = 0.05; CFG.SPAWN_SAFE = 0;
  const a = s.players[0], b = s.players[1], r = rng(99), hist = []; let shots = 0, hits = 0, heads = 0, dir = 1, turn = 0, y = 22;
  for (let i = 0; i < seconds * 20; i++) {
    a.x = 10; a.y = 22; a.hp = 100; b.hp = 100; b.alive = a.alive = true;
    if (mode === 'strafe') { turn -= .05; if (turn <= 0) { dir = r() < .5 ? -1 : 1; turn = .35 + r() * .9; } if (b.y > 32) dir = -1; if (b.y < 12) dir = 1; } else dir = 0;
    b.x = 10 + dist; if (i === 0) b.y = y;
    hist.push([b.x, b.y]); if (hist.length > 30) hist.shift();
    // what the shooter had on screen when this input was made
    const k = Math.min(hist.length - 1, lagTicks), q = Math.floor(k), f = k - q, h0 = hist[hist.length - 1 - q], h1 = hist[Math.max(0, hist.length - 2 - q)];
    const tx = h0[0] + (h1[0] - h0[0]) * f, ty = h0[1] + (h1[1] - h0[1]) * f;
    a.lag = rewind ? lagTicks : 0;
    const dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy);
    const phase = i % 14, draw = phase < 6;                                 // full draw, release, recover
    Sim.step(s, { a: { mx: 0, my: 0, ax: dx, ay: dy, ap: Math.atan2(1.1 - CFG.ARROW_Z0, d - .4), draw }, b: { mx: 0, my: dir, ax: -1, ay: 0, ap: 0, draw: false } });
    for (const e of s.events) { if (e.type === 'shot') shots++; if (e.type === 'hit' && e.by === 'a') { hits++; if (e.head) heads++; } }
  }
  return (100 * hits / shots).toFixed(0).padStart(4) + '%';
}
console.log('Shooter aims EXACTLY at the body it sees (no lead). Target strafes at 6.6 m/s, turning every 0.35-1.25 s. Interp delay 100 ms.');
for (const dist of [8, 15, 25]) for (const rtt of [0, 40, 80, 120, 200]) {
  const lag = rtt === 0 ? 0 : (rtt + 100) / 50;                             // ticks behind: RTT + interpolation
  console.log(`d=${String(dist).padStart(2)}m rtt=${String(rtt).padStart(3)}ms total staleness ${String(rtt ? rtt + 100 : 0).padStart(3)}ms = ${(lag * .05 * 6.6).toFixed(2)}m of strafe | original ${trial(base, { dist, lagTicks: lag, rewind: false, mode: 'strafe' })} | rewind ${trial(rew, { dist, lagTicks: lag, rewind: true, mode: 'strafe' })}`);
}
console.log('body hit radius', base.CFG.BODY_R + .08, 'm; flight time 25 m =', (25 / 300 * 1000).toFixed(0), 'ms');
