// Headless prototype of the saddle fight. Flat ground, simple bots. Purpose: are reigns, seat changes and scores in a fun range?
// 1 unit = 0.3 m. Everything on the back lives in worm coordinates (along = distance behind the head).
const TAU = Math.PI * 2, A = a => Math.atan2(Math.sin(a), Math.cos(a)), cl = (v, a, b) => Math.min(b, Math.max(a, v));
export const T = { R: 330, len: 210, saddle: 22, cruise: 50, turn: .85, wind: .45, lungeV: 105, lungeT: 1.1, lungeTurn: .35, recover: .8, mouth: 15,
  buckV: 52, g: 45, ride: 2, lungeAnger: 6, buckAnger: 4, diveAnger: 9, feed: 40, rage: 100, calm: 12, start: 84, foot: 24, dash: 22, dashCd: 3, hook: 60, hookCd: 3, back: 26, grip: 2.2, gripRegen: .8,
  shoveCd: .7, shoveReach: 9, shovePush: 16, kickCd: 1.6, kickReach: 12, kickPush: 22, riderGrip: 3, riderRegen: 5, belly: 2.5, seatPay: 1, swallow: 5, dethrone: 5, matador: 5, amber: .8, last: 20, lastMul: 3, horn: 10 };
export function match(seed, n, secs = 240, t = T, skill = () => .5) {
  let r = seed * 2654435761 >>> 0; const rnd = () => ((r = Math.imul(r ^ r >>> 15, 2246822519) + 0x9e3779b9 >>> 0), ((r ^ r >>> 13) >>> 0) / 4294967296);
  const dt = 1 / 30, rocks = Array.from({ length: 7 }, (_, i) => ({ x: Math.cos(i * TAU / 7 + .4) * (110 + (i % 2) * 110), z: Math.sin(i * TAU / 7 + .4) * (110 + (i % 2) * 110), r: 20 }));
  const amber = [0, 1].map(() => ({ x: (rnd() - .5) * 360, z: (rnd() - .5) * 360, left: 15 }));
  const w = { x: 0, z: 0, yaw: rnd() * TAU, off: 0, vy: 0, v: t.cruise, steer: 0, anger: 0, mode: 'cruise', mt: 0, s: 0, dive: 0, stun: 0, wild: 4 }, trail = [];
  for (let s = -260; s <= 0; s += 2) trail.push([s, w.x + Math.sin(w.yaw) * s, w.z + Math.cos(w.yaw) * s, 0]);
  const body = a => { const s = w.s - a; let i = Math.round((s - trail[0][0]) / 2); i = cl(i, 1, trail.length - 1); return trail[i]; };
  const lift = a => (body(a)[3] - body(a + 4)[3]) / 4 * w.v;
  let rider = null, grip = t.riderGrip, gripAt = 0, kick = 0, since = 0;
  const log = { reigns: [], swallows: 0, thrown: 0, dethrones: 0, crashes: 0, rages: 0, empty: 0, first: null, wait: Array(n).fill(0), sits: Array(n).fill(0), lead: 0 };
  const P = Array.from({ length: n }, (_, i) => ({ i, k: skill(i), st: 'back', a: t.start + i * 12, x: 0, z: 0, hold: 0, grip: t.grip, dash: 0, hook: 0, shove: 0, stun: 0, tm: 0, score: 0, sawWave: 0, will: false, dodge: false, vx: 0, vz: 0, eaten: 0 }));
  const seat = p => { rider = p; p.st = 'seat'; grip = t.riderGrip; since = time; log.sits[p.i]++; log.first ??= time; };
  const off = (p, stun = .8) => { const b = body(p.a); p.st = 'foot'; const h = rnd() * TAU; p.x = b[1] + Math.cos(h) * 34; p.z = b[2] + Math.sin(h) * 34; p.stun = stun; };
  const unseat = () => { log.reigns.push(time - since); rider = null; w.wild = 3; };
  let time = 0, leader = null;
  for (; time < secs; time += dt) {
    const lastCall = time > secs - t.last;
    const best = P.reduce((q, p) => p.score > q.score ? p : q, P[0]); if (best !== leader && best.score > (leader?.score ?? -1)) { leader = best; log.lead++; }
    // --- rider brain
    let want = 0, lunge = false, buck = false, dive = false;
    const prey = P.filter(p => p.st === 'foot' && !rocks.some(q => Math.hypot(q.x - p.x, q.z - p.z) < q.r + 2)).map(p => ({ p, d: Math.hypot(p.x - w.x, p.z - w.z), b: A(Math.atan2(p.x - w.x, p.z - w.z) - w.yaw) })).sort((a, b) => a.d + Math.abs(a.b) * 90 - b.d - Math.abs(b.b) * 90)[0];
    const near = P.filter(p => p.st === 'back').sort((a, b) => a.a - b.a)[0];
    if (prey) { want = cl(prey.b * 3, -1, 1); lunge = Math.abs(prey.b) < .16 && prey.d > 40 && prey.d < 100 && rnd() < dt * (rider ? 1.2 + rider.k * 2 : .5); }
    const cd = Math.hypot(w.x, w.z); if (cd > t.R - 70) want = cl(A(Math.atan2(-w.x, -w.z) - w.yaw) * 2, -1, 1);
    for (const q of rocks) { const d = Math.hypot(q.x - w.x, q.z - w.z), b = A(Math.atan2(q.x - w.x, q.z - w.z) - w.yaw); if (d < 110 && Math.abs(b) < .55 && w.mode === 'cruise') { want = b > 0 ? -1 : 1; lunge = lunge && rnd() < .35; } }
    if (rider && near) { if (near.a < 90 && w.anger < 88 && rnd() < dt * (.5 + rider.k * .8)) buck = true; else if (near.a < 70 && w.anger < 60 && rnd() < dt * .3) dive = true; }
    // --- worm
    w.steer += cl(want - w.steer, -dt * 5, dt * 5); w.mt -= dt; if (rider) w.anger += t.ride * (lastCall ? 0 : 1) * dt; else w.anger = Math.max(0, w.anger - t.calm * dt); w.stun = Math.max(0, w.stun - dt);
    let v = t.cruise, turn = t.turn;
    if (w.stun > 0) { v = 0; turn = 0; w.mode = 'cruise'; }
    else if (w.mode === 'wind') { if (w.mt <= 0) { w.mode = 'lunge'; w.mt = t.lungeT; } }
    else if (w.mode === 'lunge') { v = t.lungeV; turn = t.lungeTurn; if (w.mt <= 0) { w.mode = 'recover'; w.mt = t.recover; } }
    else if (w.mode === 'recover') { v = 36; if (w.mt <= 0) w.mode = 'cruise'; }
    else if (w.off === 0 && !w.dive) {
      if (lunge) { w.mode = 'wind'; w.mt = t.wind; if (rider) w.anger += t.lungeAnger; for (const p of P) { p.dodge = rnd() < .45 + p.k * .4; } }
      else if (buck) { w.vy = t.buckV; w.anger += t.buckAnger; }
      else if (dive) { w.dive = 1 + rnd() * 1.2; }
    }
    if (w.dive > 0) { w.dive -= dt; w.anger += t.diveAnger * dt; w.vy += ((-22 - w.off) * 9 - w.vy) * Math.min(1, dt * 7); w.off += w.vy * dt; if (w.dive <= 0) w.dive = 0; }
    else if (w.off < 0) { w.vy += ((0 - w.off) * 9 - w.vy) * Math.min(1, dt * 7); w.off += w.vy * dt; if (w.off > -.6) { w.off = 0; w.vy = 0; } }
    else if (w.off > 0 || w.vy > 0) { w.vy -= (t.g + w.vy * .12) * dt; w.off += w.vy * dt; if (w.off <= 0) { w.off = 0; w.vy = 0; } }
    w.v += (v - w.v) * (1 - Math.exp(-dt * (w.mode === 'lunge' ? 8 : 3))); w.yaw = A(w.yaw + w.steer * turn * dt);
    w.x += Math.sin(w.yaw) * w.v * dt; w.z += Math.cos(w.yaw) * w.v * dt; w.s += w.v * dt;
    while (trail.at(-1)[0] + 2 <= w.s) trail.push([trail.at(-1)[0] + 2, w.x, w.z, w.off]); while (trail.length > 140) trail.shift();
    if (w.mode === 'lunge' && w.off < 10) for (const q of rocks) if (Math.hypot(q.x - w.x, q.z - w.z) < q.r + 14) {
      w.stun = 3.5; w.v = 0; w.mode = 'cruise'; log.crashes++; if (rider) { const p = rider; unseat(); off(p, 1.6); const m = P.find(o => o.dodged && time - o.dodged < 1.6); if (m) m.score += t.matador; } for (const p of P) if (p.st === 'back') off(p); break;
    }
    if (rider && w.anger >= t.rage) { const p = rider; unseat(); off(p, 1); log.rages++; w.stun = 1.2; for (const o of P) if (o.st === 'back') off(o); }
    // --- seat
    if (rider) { rider.score += dt * t.seatPay * (lastCall ? t.lastMul : 1); if (grip < t.riderGrip && (gripAt += dt) > t.riderRegen) { grip++; gripAt = 0; } kick -= dt;
      const c = P.filter(p => p.st === 'back' && p.a - t.saddle < t.kickReach); if (c.length && kick <= 0 && rnd() < dt * (1.4 + rider.k * 2.6)) { kick = t.kickCd; for (const p of c) { p.a += t.kickPush; p.stun = .5; } }
    } else { log.empty += dt; w.wild -= dt; }
    // --- people
    for (const p of P) {
      p.dash -= dt; p.hook -= dt; p.shove -= dt; p.stun -= dt; if (!p.hold) p.grip = Math.min(t.grip, p.grip + t.gripRegen * dt);
      if (p.st === 'belly') { p.tm -= dt; log.wait[p.i] += dt; if (p.tm <= 0) { p.a = 190; off(p, .8); p.safe = 1.5; } continue; }
      if (p.st === 'seat') continue;
      if (p.st === 'rope') { p.tm -= dt; if (p.tm <= 0) p.st = 'back'; continue; }
      if (p.st === 'back') {
        const L = lift(p.a), ahead = lift(Math.max(2, p.a - 14)), under = body(p.a)[3] < -12, soon = body(Math.max(2, p.a - 14))[3] < -12;
        const danger = L > 28 || under; if ((ahead > 28 || soon) && !p.sawWave) { p.sawWave = 1; p.will = rnd() < .5 + p.k * .45; } if (!danger && !(ahead > 28 || soon)) p.sawWave = 0;
        p.hold = p.will && p.sawWave && p.grip > 0; if (p.hold) p.grip -= dt;
        if (danger && !p.hold) { log.thrown++; off(p, .9); continue; }
        if (p.stun > 0 || p.hold) continue;
        const goal = rider ? t.saddle + 7 : t.saddle; if (p.a > goal) p.a = Math.max(goal, p.a - t.back * (w.mode === 'lunge' ? .4 : 1) * dt);
        if (!rider && p.a <= t.saddle + .5) { seat(p); continue; }
        const foe = P.find(o => o !== p && o.st === 'back' && Math.abs(o.a - p.a) < t.shoveReach);
        if (rider && p.a - t.saddle < t.shoveReach && p.shove <= 0 && rnd() < dt * 5) { p.shove = t.shoveCd; grip--; gripAt = 0; if (grip <= 0) { const q = rider; unseat(); q.a = 40; off(q, 1); p.score += t.dethrone; log.dethrones++; } }
        else if (foe && p.shove <= 0 && rnd() < dt * 1.6) { p.shove = t.shoveCd; if (foe.hold) foe.grip -= .5; else if (rnd() < .4) off(foe, .6); else { foe.a += t.shovePush; foe.stun = .4; } }
        if (p.a > 205) off(p); continue;
      }
      // on foot: gather amber, take cover sometimes, board when the body is close
      if (p.stun > 0) continue; p.safe = Math.max(0, (p.safe || 0) - dt);
      const on = rocks.find(q => Math.hypot(q.x - p.x, q.z - p.z) < q.r);
      let bd = 1e9, ba = 0; for (let a = 30; a <= 200; a += 10) { const b = body(a), d = Math.hypot(b[1] - p.x, b[2] - p.z); if (b[3] > -8 && d < bd) { bd = d; ba = a; } }
      if (bd < t.hook && p.hook <= 0 && rnd() < dt * (lastCall ? 3 : 1.1)) { p.hook = t.hookCd; if (rnd() < .55 + p.k * .35) { p.st = 'rope'; p.tm = .45; p.a = ba; p.sawWave = 0; p.will = false; continue; } }
      const hd = Math.hypot(w.x - p.x, w.z - p.z), hb = Math.abs(A(Math.atan2(p.x - w.x, p.z - w.z) - w.yaw)); let gx, gz, sp = t.foot;
      if ((w.mode === 'wind' || w.mode === 'lunge') && hd < 150 && hb < .6 && p.dodge && !on) { const b = Math.atan2(p.x - w.x, p.z - w.z), s = p.i % 2 ? 1 : -1; gx = p.x + Math.cos(b) * s * 50; gz = p.z - Math.sin(b) * s * 50; if (w.mode === 'lunge' && (hd - 8) / t.lungeV < .4 && p.dash <= 0) { p.dash = t.dashCd; p.dashing = .25; p.dodged = time; } if (p.dashing > 0) { sp = 88; } }
      else { const g = amber.map(q => ({ q, d: Math.hypot(q.x - p.x, q.z - p.z) })).sort((a, b) => a.d - b.d)[p.i % 2 && lastCall ? 1 : 0]; if (g.d < 24) { p.score += dt / t.amber; g.q.left -= dt / t.amber; if (g.q.left <= 0) Object.assign(g.q, { x: (rnd() - .5) * 420, z: (rnd() - .5) * 420, left: 15 }); } if (lastCall) { gx = body(100)[1]; gz = body(100)[2]; } else { gx = g.q.x; gz = g.q.z; } }
      p.dashing = Math.max(0, (p.dashing || 0) - dt); const h = Math.atan2(gx - p.x, gz - p.z), gd = Math.hypot(gx - p.x, gz - p.z); if (gd > 4) { p.x += Math.sin(h) * sp * dt; p.z += Math.cos(h) * sp * dt; }
      if (w.mode === 'lunge' && w.off < 10 && w.off > -10 && !on && !p.safe && !(p.dashing > 0)) { const fx = Math.sin(w.yaw), fz = Math.cos(w.yaw), al = (p.x - w.x) * fx + (p.z - w.z) * fz, sd = Math.abs((p.x - w.x) * fz - (p.z - w.z) * fx); if (al > -4 && al < 12 && sd < t.mouth) { p.st = 'belly'; p.tm = t.belly; p.eaten++; log.swallows++; if (rider) { rider.score += p === leader ? t.swallow * 2 : t.swallow; w.anger = Math.max(0, w.anger - t.feed); } } }
    }
  }
  if (rider) { rider.score += t.horn; log.reigns.push(time - since); }
  return { score: P.map(p => p.score), log };
}
if (process.argv[1].endsWith('rodeo-proto.mjs')) {
  const q = (a, p) => { a = [...a].sort((x, y) => x - y); return a.length ? a[Math.floor(p * (a.length - 1))] : 0; }, avg = a => a.reduce((x, y) => x + y, 0) / a.length, f = v => v.toFixed(1);
  for (const n of JSON.parse(process.argv[4] || '[2,3,5,7]')) {
    const M = Array.from({ length: +(process.argv[2] || 12) }, (_, i) => match(i + 1, n, 240, { ...T, ...JSON.parse(process.argv[3] || '{}') }, k => [.5, .35, .65, .5, .4, .6, .5][k])), re = M.flatMap(m => m.log.reigns);
    const sorted = M.map(m => [...m.score].sort((a, b) => b - a));
    console.log(`${n} on one worm: first in the saddle after ${f(q(M.map(m => m.log.first ?? 240), .5))} s | reign median ${f(q(re, .5))} s, long ones (p90) ${f(q(re, .9))} s | new rider ${f(avg(M.map(m => m.log.reigns.length)))} times a match | nobody rides ${(100 * avg(M.map(m => m.log.empty)) / 240).toFixed(0)}% | everyone sat at least once in ${(100 * avg(M.map(m => m.log.sits.every(Boolean) ? 1 : 0))).toFixed(0)}% | eaten per person ${f(avg(M.map(m => m.log.swallows / n)))}, waiting ${f(avg(M.map(m => avg(m.log.wait))))} s of 240 | thrown ${f(avg(M.map(m => m.log.thrown)))} dethroned ${f(avg(M.map(m => m.log.dethrones)))} crashes ${f(avg(M.map(m => m.log.crashes)))} raged ${f(avg(M.map(m => m.log.rages)))} | winner ${f(avg(sorted.map(s => s[0])))} second ${f(avg(sorted.map(s => s[1])))} last ${f(avg(sorted.map(s => s.at(-1))))} | lead changes ${f(avg(M.map(m => m.log.lead)))}`);
  }
}
