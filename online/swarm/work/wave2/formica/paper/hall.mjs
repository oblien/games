// Paper model 2 of "Not an Ant": ONE hall that everybody can see. usage: node hall.mjs <rounds> [json {base, runs}]
const N = Number(process.argv[2] ?? 6), OVER = JSON.parse(process.argv[3] ?? '{}');
const rng = (seed) => () => ((seed = (Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x9e3779b9) | 0), ((seed ^ (seed >>> 13)) >>> 0) / 4294967296);
const S = Math.sqrt, dist = (a, b, c, d) => S((a - c) ** 2 + (b - d) ** 2);
export const HALL = [11.5, 8], PILLARS = [[0, 0, 1.7], [-5.2, 3.4, 0.8], [5.2, -3.4, 0.8]];
export const STATIONS = { pantry: [-8.6, -1.2], nursery: [-1.5, -6], queen: [8.6, 1.2], garden: [1.5, 6] };
export const CRACKS = [[-7.6, -5.3], [4.6, -6.9], [10.6, -2.4], [7.6, 5.3], [-4.6, 6.9], [-10.6, 2.4]];
export const field = (x, z) => { const e = S((x / HALL[0]) ** 2 + (z / HALL[1]) ** 2); let v = (1 - e) * 8; for (const [a, b, r] of PILLARS) v = Math.min(v, dist(x, z, a, b) - r); return v; };
const sees = (a, b) => { for (const [x, z, r] of PILLARS) { const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz + 1e-6))); if (dist(x, z, a.x + dx * t, a.z + dz * t) < r) return false; } return true; };
const K = Object.keys(STATIONS), DT = 1 / 20, WALK = 2.2, TURN = 2.8;
const DUTY = { pantry: [['queen', 1], ['nursery', 1], ['queen', 1]], queen: [['nursery', 3], ['garden', 0]], garden: [['nursery', 2], ['pantry', 0]], nursery: [['pantry', 0], ['garden', 0]] };
const base = { real: 0, people: 5, len: 210, drum: 10, sniff: 0, thin: 0.5, trust: 0.5, eyes: 3, bite: 2, miss: 0.16, net: 0.115, react: 0.35, reactSd: 0.09, stray: 0.12 };
function round(seed, o) {
  const R = rng(seed), norm = () => S(-2 * Math.log(R() + 1e-9)) * Math.cos(6.2831 * R()), ants = [], when = [], G = { thefts: 0, pops: 0, wrong: 0, bites: 0, go: 0, full: 0 };
  const real = o.real || 26 + 2 * o.people, thinTo = Math.round(real * 0.45), sniff = o.sniff || Math.max(3, 7 - 0.4 * o.people);
  const spawn = (who) => { const a = { who, x: (R() - 0.5) * 16, z: (R() - 0.5) * 10, yaw: R() * 6.28, at: K[Math.floor(R() * 4)], path: [], wait: R() * 3, pace: 0.96 + 0.08 * R(), freeze: 0, out: 0, lag: 0, drumAt: 0 }; for (let i = 0; i < 40 && field(a.x, a.z) < 0.4; i++) { a.x = (R() - 0.5) * 18; a.z = (R() - 0.5) * 12; } ants.push(a); return a; };
  for (let i = 0; i < real; i++) spawn(-1); const people = Array.from({ length: o.people }, (_, i) => Object.assign(spawn(i), { score: 0, sus: new Map(), popped: 0, loot: 0, skill: 0.6 + 0.8 * R() }));
  let drum = 8, sniffAt = 1, count = real;
  const go = (a, to) => { const [x, z] = STATIONS[to], [fx, fz] = [a.x, a.z], q = R() * 6.28; a.path = []; const cross = fx * z - fz * x, near = dist(0, 0, (fx + x) / 2, (fz + z) / 2) < 3.4; if (near) { const s = R() < 0.85 ? Math.sign(cross || 1) : -1, mx = -(z - fz), mz = x - fx, l = S(mx * mx + mz * mz) || 1; a.path.push([(mx / l) * 3.1 * s, (mz / l) * 3.1 * s]); } a.path.push([x + Math.cos(q) * 1.3, z + Math.sin(q) * 1.1, to]); };
  for (let t = 0; t < o.len; t += DT) {
    if (t > drum) { drum = t + o.drum * (t > o.len * 0.75 ? 0.65 : 1); for (const a of ants) { const nat = o.react + norm() * o.reactSd; a.lag = a.who < 0 ? nat : Math.max(nat, (R() < o.miss * (2 - a.skill) ? 0.7 + 0.4 * R() : 0.06 + norm() * 0.11) + o.net); a.drumAt = t + dist(a.x, a.z, 8.6, 1.2) / 14 + a.lag; }
      for (const p of people) if (!(p.out > 0)) { const near = ants.filter((b) => b !== p && !(b.out > 0) && sees(p, b)).map((b) => [(p.sus.get(b) ?? 0) + R() - dist(p.x, p.z, b.x, b.z) * 0.12, b]).sort((a, b) => b[0] - a[0]).slice(0, o.eyes); for (const [, b] of near) { const d = b.lag + norm() * 0.08, w = 0.14, pr = Math.exp(-0.5 * ((d - o.react) / w) ** 2) / w, ph = 0.78 * pr + 0.22 * Math.exp(-0.5 * ((d - 0.9) / 0.17) ** 2) / 0.17; p.sus.set(b, (p.sus.get(b) ?? 0) + Math.log((ph + 0.03) / (pr + 0.03))); } } }
    if (o.scent !== false && t > sniffAt) { sniffAt = t + 1.5; for (const p of people) if (!(p.out > 0)) { const inside = ants.filter((b) => b !== p && !(b.out > 0) && dist(b.x, b.z, p.x, p.z) < sniff), hit = inside.some((b) => b.who >= 0); for (const b of inside) { const s = p.sus.get(b) ?? 0; p.sus.set(b, hit ? Math.min(5, s + 0.55 * Math.log(1 + 6 / inside.length)) : s - 1.5); } } }
    if (t > o.len * o.thin && count > thinTo && R() < DT / 3) { const i = ants.findIndex((a) => a.who < 0); ants.splice(i, 1); count--; }
    const prior = Math.log(Math.max(1, o.people - 1) / count);
    for (const a of ants) {
      if (a.out > 0) { a.out -= DT; if (a.out <= 0) { const c = CRACKS[Math.floor(R() * 6)]; a.x = c[0] * 0.92; a.z = c[1] * 0.92; a.path = []; a.wait = 0.2; a.loot = 0; for (const p of people) p.sus.delete(a); } continue; }
      if (a.drumAt && t > a.drumAt) { a.freeze = 1.2; a.drumAt = 0; } if (a.freeze > 0) { a.freeze -= DT; continue; }
      let goal = null;
      if (a.who >= 0) {
        if (!a.target) for (const [b, w] of a.sus) { if (b.out > 0 || b.gone) continue; const pr = 1 / (1 + Math.exp(-prior - w)); if (pr > o.trust * (1.25 - 0.25 * a.skill) && dist(a.x, a.z, b.x, b.z) < 6 && R() < DT * 1.5 && ants.includes(b)) { a.target = b; a.hunt = 6; break; } }
        if (a.target) { const b = a.target; a.hunt -= DT; if (b.out > 0 || a.hunt < 0) { a.target = null; a.path = []; } else { goal = [b.x, b.z]; if (dist(a.x, a.z, b.x, b.z) < 1.1) { a.target = null; a.path = []; G.bites++; const v = b.who >= 0 ? b : a; if (v === b) a.score += o.bite; else { G.wrong++; } G.pops++; when.push(t); v.popped++; v.loot = 0; v.target = null; if (R() < 0.3) v.score = Math.max(0, v.score - 1); v.out = 7; for (const p of people) p.sus.delete(v === b ? b : a); if (v === a) { a.sus.set(b, -9); continue; } } } }
        else if (a.loot && a.crack && (a.leave ||= !a.path.length || dist(a.x, a.z, ...a.crack) < 5)) { goal = [a.crack[0] * 0.93, a.crack[1] * 0.93]; if (dist(a.x, a.z, ...goal) < 0.6) { a.score++; G.thefts++; a.loot = 0; a.leave = false; a.path = []; a.wait = 0.8; for (const p of people) if (p !== a && !(p.out > 0) && dist(p.x, p.z, a.x, a.z) < 9 && sees(p, a) && R() < 0.3) p.sus.set(a, (p.sus.get(a) ?? 0) + 2); } }
      }
      if (!goal) {
        if (a.wait > 0) { a.wait -= DT; continue; }
        if (!a.path.length) { let to; if (a.who >= 0) { if (a.at === 'pantry') { a.loot = 1; a.leave = false; to = R() < 0.6 ? 'queen' : 'nursery'; const s = STATIONS[to]; a.crack = [...CRACKS].sort((p, q) => dist(...p, ...s) - dist(...q, ...s))[Math.floor(R() * 4)]; } else to = R() < 0.8 ? 'pantry' : K[Math.floor(R() * 4)]; } else { const d = DUTY[a.at]; to = R() < o.stray ? K[Math.floor(R() * 4)] : d[Math.floor(R() * d.length)][0]; } go(a, to); continue; }
        goal = a.path[0]; if (dist(a.x, a.z, goal[0], goal[1]) < 0.7) { if (goal[2]) { a.at = goal[2]; a.wait = 1.2 + 1.4 * R(); } a.path.shift(); continue; }
      }
      const d0 = Math.atan2(goal[0] - a.x, goal[1] - a.z) - a.yaw, d = Math.atan2(Math.sin(d0), Math.cos(d0)); a.yaw += Math.max(-TURN * DT, Math.min(TURN * DT, d)); const v = WALK * a.pace * Math.max(0.2, Math.cos(d));
      let nx = a.x + Math.sin(a.yaw) * v * DT, nz = a.z + Math.cos(a.yaw) * v * DT; const ox = a.x, oz = a.z;
      for (const b of ants) { const dx = nx - b.x; if (dx > 0.6 || dx < -0.6) continue; const dz = nz - b.z; if (dz > 0.6 || dz < -0.6 || b === a || b.out > 0) continue; const q = dx * dx + dz * dz; if (q < 0.36 && q > 1e-6) { const l = S(q), k = ((0.6 - l) / l) * 0.35; nx += dx * k + (dz / l) * 0.012; nz += dz * k - (dx / l) * 0.012; } }
      for (let i = 0; i < 2 && field(nx, nz) < 0.35; i++) { const e = 0.05, gx = field(nx + e, nz) - field(nx - e, nz), gz = field(nx, nz + e) - field(nx, nz - e), g = S(gx * gx + gz * gz) || 1, m = 0.35 - field(nx, nz); nx += (gx / g) * m; nz += (gz / g) * m; }
      a.x = nx; a.z = nz; G.full += WALK * DT; G.go += dist(ox, oz, nx, nz);
    }
  }
  return { ...G, when, scores: people.map((p) => p.score), outs: people.map((p) => p.popped) };
}
const mean = (a) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : 0), med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1] ?? 0;
if (process.argv[1].endsWith("hall.mjs")) for (const [name, extra] of OVER.runs ?? [2, 3, 5, 8, 12].map((p) => [String(p), { people: p }])) {
  const o = { ...base, ...OVER.base, ...extra }, g = Array.from({ length: N }, (_, i) => round(77 + i * 131, o)), m = o.len / 60, w = g.flatMap((r) => r.when);
  console.log(name.padEnd(13), 'thefts each', mean(g.map((r) => r.thefts / o.people)).toFixed(1), '| pops per min', mean(g.map((r) => r.pops / m)).toFixed(1), '| popped each', mean(g.flatMap((r) => r.outs)).toFixed(1), '| wrong bites', Math.round((100 * mean(g.map((r) => r.wrong))) / Math.max(0.01, mean(g.map((r) => r.bites)))) + '%', '| first pop', med(g.map((r) => r.when[0] ?? 999)).toFixed(0) + ' s', '| after half time', Math.round((100 * w.filter((t) => t > o.len / 2).length) / Math.max(1, w.length)) + '%', '| points', mean(g.map((r) => Math.max(...r.scores))).toFixed(0) + '..' + mean(g.map((r) => Math.min(...r.scores))).toFixed(0), '| pace', Math.round(100 * mean(g.map((r) => r.go / r.full))) + '%');
}
if (!OVER.runs && process.argv[1].endsWith("hall.mjs")) { // does a laggy friend look like a fake? share of on-time players whose reaction still looks late (more than 2 sd after a real ant)
  const R = rng(5), norm = () => S(-2 * Math.log(R() + 1e-9)) * Math.cos(6.2831 * R());
  for (const hz of [15, 9]) console.log('input', hz, 'Hz:', [20, 60, 120, 200].map((ms) => { let late = 0; for (let i = 0; i < 20000; i++) { const arrive = 0.06 + norm() * 0.11 + ms / 1000 + R() / hz; if (Math.max(arrive, 0.35 + norm() * 0.09) > 0.53) late++; } return ms + ' ms one way: ' + (late / 200).toFixed(1) + '% look late'; }).join(' | '), '(real ants', (100 * 0.0228).toFixed(1) + '%)');
}
