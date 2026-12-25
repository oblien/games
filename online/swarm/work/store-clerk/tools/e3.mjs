// CPU, awake bodies and network-size over a simulated shift with N human-like clerks that run, grab, throw, shove
import { boot } from './boot.mjs';
const [day, clerks, secs, chaos] = process.argv.slice(2).map(Number);
const a = await boot({ seed: 7, tune: { shift_seconds: secs + 5, rivals: 4 } }); const { G, S } = a; const game = G.game;
a.step(); game.day = day; G.startRun(); const P = S.player.constructor;
const all = [S.player]; for (let i = 1; i < clerks; i++) all.push(new P('player', -4 + i * 1.3, 6.8, 'player'));
let phys = 0; const ws = S.world.step.bind(S.world); S.world.step = (...x) => { const t = performance.now(); ws(...x); phys += performance.now() - t; };
const keysHeld = new Set(); const set = (k, on) => { if (on !== keysHeld.has(k)) { on ? keysHeld.add(k) : keysHeld.delete(k); a.key(k, on); } };
const ft = [], pt = [], awake = [], act = [], cont = [], its = []; let changed = [], last = new Map(); let r = 1; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
const goal = all.map(() => ({ x: 0, z: 0, t: 0 })); const ev = { knocks: 0, falls: 0, spills: 0, tasks: 0 }; let prevDown = new Map();
for (let f = 0; f < secs * 60 && game.state === 'play'; f++) {
  all.forEach((c, i) => { const q = goal[i]; q.t -= 1 / 60; if (q.t <= 0) { q.t = 0.8 + R() * 2; const an = R() * 6.283; q.x = Math.cos(an); q.z = Math.sin(an); if (c.body.position.x > 12) q.x = -1; if (c.body.position.x < -12) q.x = 1; if (c.body.position.z > 10) q.z = -1; if (c.body.position.z < -10) q.z = 1; }
    const go = R(); const act = go < 0.010 * chaos ? 'grab' : go < 0.013 * chaos ? 'shove' : go < 0.016 * chaos ? 'slap' : go < 0.017 * chaos ? 'drop' : null;
    if (i === 0) { const sx = (q.x - q.z) / Math.SQRT2, sy = (q.x + q.z) / Math.SQRT2; set('KeyD', sx > 0.38); set('KeyA', sx < -0.38); set('KeyS', sy > 0.38); set('KeyW', sy < -0.38); if (act === 'grab') { a.key('KeyJ', true); a.key('KeyJ', false); } if (act === 'shove') a.key('KeyK'); if (act === 'slap') a.key('KeyL'); }
    else { c.input.x = q.x; c.input.z = q.z; if (act) c.input[act] = true; } });
  phys = 0; const t = performance.now(); a.step(); ft.push(performance.now() - t); pt.push(phys);
  for (const s of S.shelves) { const u = s.upright(); if (!u && s._u !== false) ev.falls++; s._u = u; } for (const c of S.actors) { if (c.down > 0 && !(prevDown.get(c) > 0)) ev.knocks++; prevDown.set(c, c.down); }
  if (f % 4 === 0) { let n = 0; for (const it of S.items) if (it.state === 'free') { const p = it.body.position, l = last.get(it); if (!l || Math.hypot(p.x - l.x, p.y - l.y, p.z - l.z) > 0.01) n++; last.set(it, { x: p.x, y: p.y, z: p.z }); } changed.push(n); awake.push(S.items.filter(i => i.state === 'free' && i.body.sleepState !== 2).length); act.push(S.actors.length); cont.push(S.world.contacts.length); its.push(S.items.length); }
}
const q = (v, p) => { const s = [...v].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; }; const avg = v => v.reduce((x, y) => x + y, 0) / v.length;
const line = (n, v, d = 2) => console.log(`${n.padEnd(34)} avg ${avg(v).toFixed(d)}  p50 ${q(v, .5).toFixed(d)}  p95 ${q(v, .95).toFixed(d)}  p99 ${q(v, .99).toFixed(d)}  max ${q(v, 1).toFixed(d)}`);
console.log(`== day ${day}, ${clerks} clerks, ${secs}s, chaos x${chaos}: score ${game.score}, spills ${S.world ? G.spills.length : 0}, tasks open ${game.tasks.length}, knockdowns ${ev.knocks}, shelves toppled ${ev.falls}, state ${game.state}`);
line('frame CPU ms (sim+anim+matrices)', ft); line('  of it cannon world.step ms', pt); line('awake loose items', awake, 0); line('items moved >1cm per 66ms', changed, 0); line('contacts', cont, 0); line('items total', its, 0); line('actors', act, 0);
