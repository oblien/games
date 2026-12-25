// What becomes of each lunge? And what keeps riders from biting?
import * as T from '/home/games/online/games/dune-spice-run/src/tune.js';
import { addPerson, createWorld, lineUp, stepWorld, ST, MODE } from '/home/games/online/games/dune-spice-run/src/sim/world.js';
import { think } from '/home/games/online/games/dune-spice-run/src/sim/bots.js';
const n = +process.argv[2] || 5, M = +process.argv[3] || 6;
for (const [k, v] of Object.entries(JSON.parse(process.argv[4] ?? '{}'))) Object.assign(T[k], v);
const L = [0.5, 0.35, 0.65, 0.45, 0.55, 0.4, 0.6, 0.5];
const c = { bites: 0, eaten: 0, dodged: 0, roped: 0, rock: 0, wide: 0, crash: 0, gone: 0, dist: [] }, seat = { t: 0, noPrey: 0, far: 0, near: 0, turned: 0, wall: 0, stone: 0, mode: 0, ok: 0 };
for (let m = 1; m <= M; m++) {
  const W = createWorld({ seed: m * 7919, people: n });
  for (let i = 0; i < n; i++) lineUp(W, addPerson(W, { bot: true, name: 'B' + i, level: L[i] }), Math.floor(i / W.worms.length), i % W.worms.length);
  let cur = null;
  while (!W.over) {
    stepWorld(W, 1 / 30, think);
    const ev = W.events.splice(0);
    for (const [name, e] of ev) if (name === 'roar') {
      const w = W.worms[e.w]; let best = null, s = 1e9;
      for (const p of W.people) if (p.st === ST.FOOT) { const dx = p.x - w.x, dz = p.z - w.z, a = dx * Math.sin(w.yaw) + dz * Math.cos(w.yaw), l = Math.abs(-dx * Math.cos(w.yaw) + dz * Math.sin(w.yaw)); if (a > 5 && a < 42 && l + a * 0.1 < s) (s = l + a * 0.1), (best = p); }
      if (cur) c.gone++;
      cur = { w, p: best, at: W.time, d: best ? Math.hypot(best.x - w.x, best.z - w.z) : 0 }; c.bites++; if (best) c.dist.push(cur.d);
    }
    if (cur) {
      const p = cur.p;
      if (ev.some(([k, e]) => k === 'eat')) (c.eaten++, (cur = null));
      else if (ev.some(([k]) => k === 'crash')) (c.crash++, (cur = null));
      else if (p && p.st !== ST.FOOT) (c.roped++, (cur = null));
      else if (W.time - cur.at > 1650) { if (p && W.time - p.dashed < 1700) c.dodged++; else if (p && W.arena.rocks.some((q) => q.gone <= 0 && Math.hypot(q.x - p.x, q.z - p.z) < 7)) c.rock++; else c.wide++; cur = null; }
    }
    for (const w of W.worms) {
      if (w.rider < 0) continue;
      seat.t++;
      if (w.mode !== MODE.CRUISE || w.off) { seat.mode++; continue; }
      let best = null, s = 1e9;
      for (const p of W.people) if (p.st === ST.FOOT) { const d = Math.hypot(p.x - w.x, p.z - w.z), t = Math.abs(Math.atan2(Math.sin(Math.atan2(p.x - w.x, p.z - w.z) - w.yaw), Math.cos(Math.atan2(p.x - w.x, p.z - w.z) - w.yaw))); if (d + t * 22 < s) (s = d + t * 22), (best = { d, t }); }
      if (!best) seat.noPrey++; else if (best.t > 0.18) seat.turned++; else if (best.d > 31) seat.far++; else if (best.d < 12) seat.near++; else seat.ok++;
      if (Math.hypot(w.x + Math.sin(w.yaw) * 34, w.z + Math.cos(w.yaw) * 34) > W.arena.radius) seat.wall++;
    }
  }
}
c.dist.sort((a, b) => a - b); const D = c.dist; c.dist = [D[0], D[D.length >> 1], D.at(-1)].map((v) => +v?.toFixed(1));
for (const k in seat) if (k !== 't') seat[k] = +(100 * seat[k] / seat.t).toFixed(1);
console.log(JSON.stringify({ perMatch: +(c.bites / M).toFixed(1), ...c })); console.log('rider time % ' + JSON.stringify(seat));
