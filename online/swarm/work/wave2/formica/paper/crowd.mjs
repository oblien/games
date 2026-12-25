// Paper model of "Not an Ant": real ants follow duties on lanes, thieves in ant suits copy them, steal sugar, react late to the drum, bite each other.
// usage: node crowd.mjs <rounds> [json overrides]
const N = Number(process.argv[2] ?? 6), OVER = JSON.parse(process.argv[3] ?? '{}');
const rng = (seed) => () => ((seed = (Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x9e3779b9) | 0), ((seed ^ (seed >>> 13)) >>> 0) / 4294967296);
const S = Math.sqrt, dist = (ax, az, bx, bz) => S((ax - bx) ** 2 + (az - bz) ** 2);
export const ROOMS = { H: [0, 0, 5.2], P: [-11, -5, 3.8], N: [0.5, -11.5, 3.6], Q: [11.5, -4.5, 4.2], G: [7, 9.5, 3.8], D: [-7.5, 9, 3.4] };
export const HALLS = [['H', 'P', 1.5], ['H', 'N', 1.5], ['H', 'Q', 1.5], ['H', 'G', 1.5], ['H', 'D', 1.5], ['P', 'N', 1.35], ['N', 'Q', 1.35], ['Q', 'G', 1.35], ['G', 'D', 1.35], ['D', 'P', 1.35]];
export const CRACKS = [[-14.2, -7.2], [-5.6, -9.4], [7.2, -9.3], [15.2, -2.4], [10.6, 3.2], [0, 11.2], [-10.8, 2.6], [-3.6, 3.4]];
const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return dist(x, z, a[0] + dx * t, a[1] + dz * t); };
export const field = (x, z) => { let v = -9; for (const k in ROOMS) v = Math.max(v, ROOMS[k][2] - dist(x, z, ROOMS[k][0], ROOMS[k][1])); for (const [a, b, r] of HALLS) v = Math.max(v, r - seg(x, z, ROOMS[a], ROOMS[b])); return v; };
for (const c of CRACKS) for (let i = 0; i < 400 && Math.abs(field(...c) - 0.35) > 0.02; i++) { const e = 0.05, gx = field(c[0] + e, c[1]) - field(c[0] - e, c[1]), gz = field(c[0], c[1] + e) - field(c[0], c[1] - e), g = Math.sqrt(gx * gx + gz * gz) || 1, m = (0.35 - field(...c)) * 0.3; c[0] += (gx / g) * m; c[1] += (gz / g) * m; }
const NEXT = {}; for (const [a, b] of HALLS) { (NEXT[a] ??= []).push(b); (NEXT[b] ??= []).push(a); }
const route = (a, b, R) => { if (NEXT[a].includes(b)) return R() < 0.75 || a === 'H' || b === 'H' ? [b] : ['H', b]; return ['H', b]; };
const DUTIES = [['P', 'Q', 1], ['P', 'N', 1], ['D', 'G', 2], ['Q', 'N', 3], ['G', 'D', 0], ['H', 'P', 0], ['N', 'P', 0]];
const DT = 1 / 20, WALK = 2.2, TURN = 2.8;
const base = { real: 44, people: 5, len: 210, drum: 16, thin: true, thinTo: 18, human: { late: 0.06, sd: 0.11, miss: 0.14 }, net: 0.115, react: 0.35, reactSd: 0.09, eyes: 3, bite: 2, trust: 0.5, bold: 1 };
function round(seed, o) {
  const R = rng(seed), norm = () => S(-2 * Math.log(R() + 1e-9)) * Math.cos(6.2831 * R()), ants = [], log = { thefts: 0, pops: 0, wrong: 0, popped: [], when: [], slow: 0, walk: 0, crowd: 0, first: 0, late: [] };
  const slot = (k, i) => { const [x, z, r] = ROOMS[k], a = i * 0.785 + 0.3; return [x + Math.cos(a) * (r - 1), z + Math.sin(a) * (r - 1)]; };
  const spawn = (who) => { const ks = Object.keys(ROOMS), k = ks[Math.floor(R() * 6)], p = ROOMS[k], a = { who, x: p[0] + (R() - 0.5) * 3, z: p[1] + (R() - 0.5) * 3, yaw: R() * 6.28, at: k, path: [], load: 0, wait: R() * 2, act: 0, pace: 0.96 + 0.08 * R(), job: null, freeze: 0, out: 0, gen: 0 }; ants.push(a); return a; };
  for (let i = 0; i < o.real; i++) spawn(-1); const people = Array.from({ length: o.people }, (_, i) => Object.assign(spawn(i), { score: 0, sus: new Map(), popped: 0, mode: 'duty', target: null, crack: null, skill: 0.6 + 0.8 * R(), bites: 0 }));
  let nextDrum = 12, ring = -1, ringAt = 0; const N0 = () => ants.filter((a) => a.who < 0).length;
  const walkTo = (a, k) => { a.path = []; for (const n of route(a.at, k, R)) { const p = ROOMS[n], q = ROOMS[a.path.length ? a.path[a.path.length - 1].k : a.at], dx = p[0] - q[0], dz = p[1] - q[1], l = S(dx * dx + dz * dz), off = 0.5; a.path.push({ k: n, x: q[0] + dx * 0.5 - (dz / l) * off, z: q[1] + dz * 0.5 + (dx / l) * off }); if (n !== k) a.path.push({ k: n, x: p[0] - (dz / l) * 1.2, z: p[1] + (dx / l) * 1.2 }); } const s = slot(k, Math.floor(R() * 8)); a.path.push({ k, x: s[0], z: s[1], end: true }); };
  const duty = (a) => { const fit = DUTIES.filter((d) => d[0] === a.at), d = fit.length && R() < 0.9 ? fit[Math.floor(R() * fit.length)] : null; if (d) { a.load = d[2]; walkTo(a, d[1]); } else { a.load = 0; walkTo(a, NEXT[a.at][Math.floor(R() * NEXT[a.at].length)]); } };
  for (let t = 0; t < o.len; t += DT) {
    if (t > nextDrum) { ring = 0; ringAt = t; nextDrum = t + o.drum * (t > o.len * 0.75 ? 0.6 : 1); for (const a of ants) { const d = dist(a.x, a.z, 11.5, -4.5) / 14; const own = a.who < 0 ? o.react + norm() * o.reactSd : Math.max(o.react + norm() * o.reactSd, (R() < o.human.miss * (2 - a.skill) ? 0.75 + 0.35 * R() : o.human.late + norm() * o.human.sd) + o.net); a.lag = own; a.drumAt = t + d + own; if (a.who >= 0) log.late.push(own); }
      for (const p of people) if (!p.out) { // an observer can only watch a few ants closely
        const seen = ants.filter((b) => b !== p && !b.out && dist(b.x, b.z, p.x, p.z) < 8 && field((b.x + p.x) / 2, (b.z + p.z) / 2) > 0).sort((a, b) => (p.sus.get(b) ?? 0) - (p.sus.get(a) ?? 0) + (R() - 0.5) * 2).slice(0, o.eyes);
        for (const b of seen) { const d = b.lag + norm() * 0.07, zr = (d - o.react) / (o.reactSd + 0.05), pr = Math.exp(-0.5 * zr * zr) / (o.reactSd + 0.05), zl = (d - 0.9) / 0.16, ph = 0.8 * pr + 0.2 * Math.exp(-0.5 * zl * zl) / 0.16; p.sus.set(b, (p.sus.get(b) ?? 0) + Math.log((ph + 0.02) / (pr + 0.02))); } } }
    if (o.thin && t > o.len * 0.55 && R() < DT / 3 && N0() > o.thinTo) { const i = ants.findIndex((a) => a.who < 0 && a.act <= 0); if (i >= 0) ants.splice(i, 1); }
    const prior = Math.log(Math.max(1, people.length - 1) / Math.max(1, N0()));
    for (const a of ants) {
      if (a.out > 0) { a.out -= DT; if (a.out <= 0) { const e = CRACKS[Math.floor(R() * CRACKS.length)]; a.x = e[0]; a.z = e[1]; a.at = Object.keys(ROOMS).sort((p, q) => dist(a.x, a.z, ...ROOMS[p]) - dist(a.x, a.z, ...ROOMS[q]))[0]; a.path = []; a.wait = 0.2; a.mode = 'duty'; a.load = 0; for (const p of people) p.sus.delete(a); } continue; }
      if (a.drumAt && t > a.drumAt) { a.freeze = 1.5; a.drumAt = 0; } if (a.freeze > 0) { a.freeze -= DT; continue; }
      let goal = null;
      if (a.who >= 0) {
        if (a.mode === 'duty' || a.mode === 'loot') if (!a.target) for (const [b, w] of a.sus) if (w > 1 && b !== a && !(b.out > 0) && !a.target && ants.includes(b)) { const d = dist(a.x, a.z, b.x, b.z); if (d < 5) { const lo = prior + (a.sus.get(b) ?? 0); if (1 / (1 + Math.exp(-lo)) > o.trust && R() < o.bold * DT * 2) { a.target = b; a.hunt = 6; } } }
        if (a.target) { const b = a.target; a.hunt -= DT; if (b.out > 0 || a.hunt < 0 || !ants.includes(b)) a.target = null; else { goal = b; if (dist(a.x, a.z, b.x, b.z) < 1.05) { a.target = null; a.bites++; const lose = (v, by) => { log.pops++; v.popped++; log.popped.push(v.who); log.when.push(t); if (!log.first) log.first = t; if (by) by.score += o.bite; v.load = 0; if (R() < 0.3) v.score = Math.max(0, v.score - 1); v.out = 5 + 3; for (const p of people) p.sus.delete(v); }; if (b.who >= 0) lose(b, a); else { log.wrong++; lose(a, null); continue; } } } }
        if (!a.target && a.mode === 'loot' && a.crack) { const d = dist(a.x, a.z, a.crack[0], a.crack[1]); if (d < 6.5 && !a.leave) a.leave = true; if (a.leave) goal = { x: a.crack[0], z: a.crack[1] }; if (d < 0.7) { a.score++; log.thefts++; a.load = 0; a.mode = 'duty'; a.crack = null; a.leave = false; a.wait = 1; a.at = Object.keys(ROOMS).sort((p, q) => dist(a.x, a.z, ...ROOMS[p]) - dist(a.x, a.z, ...ROOMS[q]))[0]; a.path = [];
          for (const p of people) if (p !== a && !p.out && dist(p.x, p.z, a.x, a.z) < 7) p.sus.set(a, (p.sus.get(a) ?? 0) + (R() < 0.45 ? 2.6 : 0)); } }
      }
      if (!goal) {
        if (a.wait > 0) { a.wait -= DT; continue; }
        if (!a.path.length) { if (a.who >= 0) { if (a.at === 'P') { a.load = 1; a.mode = 'loot'; a.leave = false; a.crack = CRACKS[Math.floor(R() * CRACKS.length)]; walkTo(a, R() < 0.5 ? 'Q' : 'N'); } else walkTo(a, a.at === 'H' || NEXT[a.at].includes('P') ? 'P' : 'H'); } else duty(a); continue; }
        goal = a.path[0]; if (dist(a.x, a.z, goal.x, goal.z) < (goal.end ? 0.35 : 0.9)) { a.at = goal.k; a.path.shift(); if (goal.end) a.wait = 1.4 + 1.6 * R(); continue; }
      }
      const want = Math.atan2(goal.x - a.x, goal.z - a.z); let d = want - a.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); a.yaw += Math.max(-TURN * DT, Math.min(TURN * DT, d)); const v = WALK * a.pace * Math.max(0.15, Math.cos(d));
      let nx = a.x + Math.sin(a.yaw) * v * DT, nz = a.z + Math.cos(a.yaw) * v * DT; const ox = a.x, oz = a.z;
      for (const b of ants) { const dx = nx - b.x; if (dx > 0.6 || dx < -0.6) continue; const dz = nz - b.z; if (dz > 0.6 || dz < -0.6 || b === a || b.out > 0) continue; const q = dx * dx + dz * dz; if (q < 0.36 && q > 1e-6) { const l = S(q), k = ((0.6 - l) / l) * 0.35; nx += dx * k + (dz / l) * 0.012; nz += dz * k - (dx / l) * 0.012; } }
      if (field(nx, nz) < 0.3) { const e = 0.05, gx = field(nx + e, nz) - field(nx - e, nz), gz = field(nx, nz + e) - field(nx, nz - e), g = S(gx * gx + gz * gz) || 1, m = 0.3 - field(nx, nz); nx += (gx / g) * m; nz += (gz / g) * m; }
      a.x = nx; a.z = nz; log.walk += WALK * DT; log.slow += dist(ox, oz, nx, nz);
    }
  }
  return { ...log, scores: people.map((p) => p.score), outs: people.map((p) => p.popped), bites: people.reduce((s, p) => s + p.bites, 0) };
}
const mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0), med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1] ?? 0;
for (const [name, extra] of (OVER.runs ?? [['2 people', { people: 2 }], ['5', { people: 5 }], ['8', { people: 8 }], ['12', { people: 12 }]])) {
  const o = { ...base, ...OVER.base, ...extra }, g = Array.from({ length: N }, (_, i) => round(77 + i * 131, o)), min = o.len / 60;
  const late = g.flatMap((r) => r.when).filter((t) => t > o.len * 0.55).length, all = g.flatMap((r) => r.when).length;
  console.log(name.padEnd(12), 'thefts each', mean(g.flatMap((r) => r.thefts / o.people)).toFixed(1), '| suits popped per min', mean(g.map((r) => r.pops / min)).toFixed(1), '| each player popped', mean(g.flatMap((r) => r.outs)).toFixed(1), '| wrong bites', Math.round((100 * mean(g.map((r) => r.wrong))) / Math.max(0.01, mean(g.map((r) => r.bites)))) + '%', '| first pop', med(g.map((r) => r.first)).toFixed(0) + ' s', '| in last 45% of time', Math.round((100 * late) / Math.max(1, all)) + '%', '| score', mean(g.map((r) => Math.max(...r.scores))).toFixed(1), 'best', mean(g.map((r) => Math.min(...r.scores))).toFixed(1), 'last', '| walking pace', Math.round(100 * mean(g.map((r) => r.slow / r.walk))) + '%');
}
let area = 0; for (let x = -17; x < 17; x += 0.2) for (let z = -17; z < 17; z += 0.2) if (field(x, z) > 0.3) area += 0.04; console.log('walkable area', area.toFixed(0), 'cracks inside', CRACKS.map((c) => field(...c).toFixed(2) + '@' + c.map((v) => v.toFixed(1)).join(',')).join(' '));
