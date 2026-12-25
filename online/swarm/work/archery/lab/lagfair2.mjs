// Same test as lagfair.mjs, but the target strafes on a circle of constant radius (clean distance), plus a third variant:
// rewind + sub-tick sweep (victim position interpolated inside the 50 ms tick instead of jumping to its end).
import fs from 'node:fs';
const A = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/archery/src/sim.js';
const build = (file, sub) => { let src = fs.readFileSync(A, 'utf8');
  const rep = (a, b) => { if (src.split(a).length !== 2) throw Error('anchor not unique: ' + a); src = src.replace(a, b); };
  rep('const t = bodyEntry(ox, oy, oz, x-ox, y-oy, z-oz, p);', `const t = bodyEntry(ox, oy, oz, x-ox, y-oy, z-oz, seenAt(p, a.lag${sub ? ' + 1 - (i + .5) / n' : ''}));`);
  rep('function stepArrows(s, dt) {', `function seenAt(p, lag) { const h = p.hist; if (!lag || !h || !h.length) return p; const k = Math.min(h.length - 1, lag), i = Math.floor(k), f = k - i, a = h[h.length - 1 - i], b = h[Math.max(0, h.length - 2 - i)]; return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f }; }\nfunction stepArrows(s, dt) {`);
  rep('s.arrows.push(a); p.invulnT = 0;', 'a.lag = p.lag || 0; s.arrows.push(a); p.invulnT = 0;');
  rep('  stepArrows(s, dt);\n', '  for (const p of s.players) { (p.hist ||= []).push([p.x, p.y]); if (p.hist.length > 12) p.hist.shift(); }\n  stepArrows(s, dt);\n');
  fs.writeFileSync(file, src); return import('./' + file); };
const V = { original: await import(A), rewind: await build('sim-rw.mjs', false), 'rewind+subtick': await build('sim-rws.mjs', true) };
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
function trial(M, { dist, lag, rewind }) {
  const { Sim, CFG, WALLS } = M; WALLS.length = 0; const s = Sim.init({ seed: 3, players: [{ id: 'a' }, { id: 'b' }] });
  CFG.KILLS_TO_WIN = 1e9; CFG.MATCH_T = 1e9; CFG.SPAWN_SAFE = 0; for (const p of s.players) p.invulnT = 0;
  const [a, b] = s.players, r = rng(99), hist = []; let shots = 0, hits = 0, dir = 1, turn = 0, th = 0;
  for (let i = 0; i < 6000; i++) {
    a.x = 32; a.y = 22; a.hp = b.hp = 100; turn -= .05; if (turn <= 0) { dir = r() < .5 ? -1 : 1; turn = .35 + r() * .9; }
    if (i) th = Math.atan2(b.y - 22, b.x - 32); b.x = 32 + Math.cos(th) * dist; b.y = 22 + Math.sin(th) * dist;   // stay on the circle
    hist.push([b.x, b.y]); if (hist.length > 30) hist.shift();
    const k = Math.min(hist.length - 1, lag), q = Math.floor(k), f = k - q, h0 = hist[hist.length - 1 - q], h1 = hist[Math.max(0, hist.length - 2 - q)];
    const dx = h0[0] + (h1[0] - h0[0]) * f - 32, dy = h0[1] + (h1[1] - h0[1]) * f - 22, d = Math.hypot(dx, dy); a.lag = rewind ? lag : 0;
    Sim.step(s, { a: { ax: dx, ay: dy, ap: Math.atan2(1.1 - CFG.ARROW_Z0, d - .4), draw: i % 14 < 6 }, b: { mx: -Math.sin(th) * dir, my: Math.cos(th) * dir, ax: 1, ay: 0 } });
    for (const e of s.events) { if (e.type === 'shot') shots++; if (e.type === 'hit' && e.by === 'a') hits++; }
  }
  return (100 * hits / shots).toFixed(0).padStart(4) + '%';
}
CHECK: for (const dist of [6, 12, 20]) for (const rtt of [0, 60, 120, 200]) { const lag = rtt ? (rtt + 100) / 50 : 0;
  console.log(`d=${String(dist).padStart(2)}m rtt=${String(rtt).padStart(3)}ms stale=${String(lag * 50).padStart(3)}ms  ` + Object.entries(V).map(([n, M]) => n + trial(M, { dist, lag, rewind: n !== 'original' })).join('  ')); }
