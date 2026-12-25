// How do the bots look from outside? Idle time, zigzag, camping, first contact, time per job.
import { botMatch } from '/home/games/online/games/archery/test/helpers.mjs';
import { ACT } from '/home/games/online/games/archery/src/config.js';
const [mode='heist', size=3, map='sunCourt', n=6, level=3, seed=1] = process.argv.slice(2);
const S = {}, J = {}, camps = [], firstShot = [], firstDown = [], camp = [];
let steps = 0, stillWhy = {};
for (let s = +seed; s < +seed + +n; s++) {
  const st = []; let fs = 0, fd = 0, t0 = 0;
  const w = botMatch({ mode, size: +size, map, seed: s, level: +level, maxSeconds: 700, each(w) {
    steps++;
    for (const [name, d] of w.events) { if (name === 'phase' && (d.p === 'fight' || d.p === 'play')) t0 = w.time; if (name === 'shot' && !fs) fs = w.time - t0; if (name === 'defeat' && !fd) fd = w.time - t0; }
    for (const a of w.archers) {
      const q = (S[a.hero] ??= { t: 0, idle: 0, flips: 0, draw: 0, vis: 0, shots: 0, hits: 0, sees: 0, air: 0, turn: 0 }), p = (st[a.slot] ??= { x: a.x, z: a.z, vx: 0, vz: 0, k: 0, ax: a.x, az: a.z, at: w.time, yaw: a.yaw });
      if (!a.alive || a.out) { p.at = w.time; p.ax = a.x; p.az = a.z; continue; }
      q.t++;
      const v = Math.hypot(a.vx, a.vz), job = a.brain?.job?.k ?? 'none';
      J[job] = (J[job] ?? 0) + 1;
      if (v < 0.8 && !['bank', 'rob'].includes(job) && a.act === ACT.RUN) { q.idle++; const why = job + (a.brain.cover ? '+cover' : '') + (a.st.tipping > w.time ? '+tip' : '') + (a.st.rooted > w.time ? '+root' : ''); stillWhy[why] = (stillWhy[why] ?? 0) + 1; }
      if (a.brain?.foe >= 0) q.sees++;
      if (a.drawing > 0) q.draw++;
      if (a.act === ACT.PAD || a.act === ACT.AIR) q.air++;
      q.turn += Math.abs(Math.atan2(Math.sin(a.yaw - p.yaw), Math.cos(a.yaw - p.yaw))); p.yaw = a.yaw;
      if (++p.k % 6 === 0) { const dx = a.x - p.x, dz = a.z - p.z, l = Math.hypot(dx, dz), m = Math.hypot(p.vx, p.vz); if (l > 0.4 && m > 0.4 && (dx * p.vx + dz * p.vz) / l / m < -0.4) q.flips++; p.vx = dx; p.vz = dz; p.x = a.x; p.z = a.z; }
      if (Math.hypot(a.x - p.ax, a.z - p.az) > 3) { const len = (w.time - p.at) / 1000; if (len > 8) camp.push([Math.round(len), a.hero, Math.round(p.ax) + ',' + Math.round(p.az), job]); p.ax = a.x; p.az = a.z; p.at = w.time; }
    }
  } });
  for (const a of w.archers) S[a.hero].shots += a.c.shots, S[a.hero].hits += a.c.hits;
  firstShot.push((fs / 1000).toFixed(1)); firstDown.push((fd / 1000).toFixed(1));
}
for (const [id, q] of Object.entries(S).sort()) { const m = q.t / 1800; console.log(id.padEnd(9), 'idle', (100 * q.idle / q.t).toFixed(1) + '%', 'flips/min', (q.flips / m).toFixed(1), 'drawing', (100 * q.draw / q.t).toFixed(0) + '%', 'has target', (100 * q.sees / q.t).toFixed(0) + '%', 'shots/min', (q.shots / m).toFixed(1), 'hit', (100 * q.hits / q.shots).toFixed(0) + '%', 'air', (100 * q.air / q.t).toFixed(1) + '%', 'turn rad/s', (q.turn / q.t * 30).toFixed(1)); }
const all = Object.values(J).reduce((a, b) => a + b, 0);
console.log('jobs', Object.entries(J).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + (100 * v / all).toFixed(0) + '%').join(', '));
console.log('still because', Object.entries(stillWhy).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => k + ' ' + (100 * v / all).toFixed(1) + '%').join(', '));
console.log('first shot', firstShot.join(' '), '| first defeat', firstDown.join(' '));
camp.sort((a, b) => b[0] - a[0]); console.log('stayed in one place (s, hero, place, job)', camp.length, camp.slice(0, 12).map((c) => c.join(' ')).join(' | '));
