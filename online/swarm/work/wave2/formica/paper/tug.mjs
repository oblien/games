// Paper model of "Picnic War": two colonies haul food, pull against each other, ram and heave. Bots only. No rendering.
// usage: node tug.mjs [matches]
const N = Number(process.argv[2] ?? 60);
const rng = (seed) => () => ((seed = (Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x9e3779b9) | 0), ((seed ^ (seed >>> 13)) >>> 0) / 4294967296);
export const FOOD = {
  crumb: { need: 1, r: 0.35, value: 1 }, sugar: { need: 2, r: 0.55, value: 2 }, berry: { need: 3, r: 0.85, value: 4 },
  straw: { need: 5, r: 1.4, value: 7 }, big: { need: 8, r: 2.0, value: 12 },
};
const DT = 1 / 30, HALF = [22, 15], NEST = 16.5, SPEED = 4.4;
const STONES = [[7, 5.6, 1.3], [-7, -5.6, 1.3], [-7, 5.6, 1.3], [7, -5.6, 1.3], [0, 10.2, 1.5], [0, -10.2, 1.5]];
function match(seed, per, rule) {
  const R = rng(seed), ants = [], items = []; let id = 0;
  for (let t = 0; t < 2; t++) for (let i = 0; i < per; i++) ants.push({ t, x: t ? NEST : -NEST, z: (i - per / 2) * 0.7, hold: null, flip: 0, safe: 0, cd: 0, ram: 0, burst: 0, power: 1, skill: 0.35 + 0.5 * R(), stuck: 0, think: 0, goal: null, dx: 0, dz: 0, contest: 0, idle: 0 });
  const score = [0, 0], log = { deliveries: 0, leads: 0, leader: -1, firstTouch: 0, rams: 0, stale: 0, staleMax: 0, scraped: 0, steals: 0, at180: null, bigBy: -1 };
  const drop = (type, x, z) => items.push({ id: id++, type, ...FOOD[type], x, z, vx: 0, vz: 0, grips: [], stale: 0, last: -1 });
  const drops = ['straw', 'berry', 'sugar', 'crumb'];
  drop('straw', 0, 0); drop('sugar', 0, 7); drop('sugar', 0, -7); drop('crumb', -5, 1); drop('crumb', 5, -1);
  let next = 14, bigDone = false, time = 0, over = false, queen = -1; const len = rule.len ?? 240;
  while (!over && time < len + 60) {
    time += DT; const late = Math.max(0, time - len);
    const goalR = 1.7 + (rule.grow ? Math.min(1, late / 40) * 11 : 0);
    if (time > next && time < len - 50) { // spawn director: keep work for everyone on the field, mirrored for fairness
      next = time + 9; const load = items.reduce((s, i) => s + i.need, 0);
      if (load < per * 2 * rule.load) { const big = R(); if (big < 0.28 && !items.some((i) => i.type === 'straw')) drop('straw', 0, (R() - 0.5) * 12); else if (big < 0.62) { const x = R() * 5, z = (R() - 0.5) * 14; drop('berry', x, z); drop('berry', -x, -z); } else { const x = 2 + R() * 6, z = (R() - 0.5) * 16, k = R() < 0.6 ? 'sugar' : 'crumb'; drop(k, x, z); drop(k, -x, -z); } }
    }
    if (!bigDone && time > len - 45) { bigDone = true; drop('big', 0, 0); }
    if (rule.queen && queen < 0 && time > len - 60 && Math.abs(score[0] - score[1]) >= rule.queen) { queen = score[0] < score[1] ? 0 : 1; ants.push({ t: queen, x: queen ? NEST : -NEST, z: 0, hold: null, flip: 0, safe: 1e9, cd: 1e9, ram: 0, burst: 0, power: 2.5, skill: 0.6, stuck: 0, think: 0, goal: null, dx: 0, dz: 0, contest: 0, idle: 0, slow: 0.55 }); }
    if (log.at180 === null && time > len * 0.75) log.at180 = score[0] - score[1];
    const beat = Math.floor(time / 1.6) !== Math.floor((time - DT) / 1.6);
    for (const a of ants) {
      a.cd -= DT; a.safe -= DT; a.burst -= DT; if (a.flip > 0) { a.flip -= DT; a.x += a.dx * DT; a.z += a.dz * DT; a.dx *= 0.9; a.dz *= 0.9; if (a.flip <= 0) a.safe = 1; continue; }
      const home = a.t ? NEST : -NEST;
      if (a.hold) {
        const it = a.hold, mine = it.grips.reduce((s, g) => s + (g.t === a.t ? g.power : -g.power), 0);
        if (beat && R() < a.skill) a.burst = 0.45;
        a.stuck = mine <= 0 ? a.stuck + DT : 0;
        const rivals = it.grips.filter((g) => g.t !== a.t); if (rivals.length) { a.contest += DT; if (!log.firstTouch) log.firstTouch = time; }
        if (a.stuck > 0.9 + a.skill && rivals.length && a.cd < 0 && !a.slow) { it.grips.splice(it.grips.indexOf(a), 1); a.hold = null; a.goal = it; a.think = 0.7; }
        continue;
      }
      a.think -= DT;
      if (a.think < 0 || !items.includes(a.goal)) {
        a.think = 0.6 + R() * 0.5; let best = -1; a.goal = null;
        for (const it of items) {
          const mates = ants.filter((b) => b !== a && b.t === a.t && (b.hold === it || (b.goal === it && !b.hold))).length, foes = it.grips.filter((g) => g.t !== a.t).length;
          const d = Math.hypot(it.x - a.x, it.z - a.z), way = Math.abs(home - it.x) + 4, net = Math.max(0.25, mates + 1 - foes * 0.7);
          const s = (it.value * Math.min(1.1, net / it.need) / (d / SPEED + way / 2.6)) * (0.75 + 0.5 * R()) * (foes ? 1.25 : 1) * (mates >= it.need + foes ? 0.35 : 1); if (s > best) { best = s; a.goal = it; }
        }
      }
      const it = a.goal; if (!it) { a.idle += DT; continue; }
      let foe = null; if (!a.slow && a.cd < 0) for (const b of ants) if (b.t !== a.t && b.flip <= 0 && b.safe <= 0 && (b.hold === it || b.hold && Math.abs(b.x - home) < 5)) { const d = Math.hypot(b.x - a.x, b.z - a.z); if (d < 2.6 && (!foe || d < foe.d)) foe = { b, d }; }
      const tx = foe ? foe.b.x : it.x, tz = foe ? foe.b.z : it.z; let dx = tx - a.x, dz = tz - a.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
      if (foe && foe.d < 1.7) { a.cd = rule.ramCd; a.think = 0.25; if (R() < 0.45 + 0.4 * a.skill) { const b = foe.b; log.rams++; if (b.hold) { b.hold.grips.splice(b.hold.grips.indexOf(b), 1); b.hold = null; } b.flip = rule.flip; b.dx = dx * 5; b.dz = dz * 5; b.goal = null; } a.x += dx * 1.1; a.z += dz * 1.1; continue; }
      for (const [sx, sz, sr] of STONES) { const ox = a.x - sx, oz = a.z - sz, o = Math.hypot(ox, oz); if (o < sr + 0.8) { dx += (ox / o) * 1.2 + (-oz / o) * 0.7; dz += (oz / o) * 1.2 + (ox / o) * 0.7; } }
      const m = Math.hypot(dx, dz) || 1, v = SPEED * (a.slow ?? 1); a.x += (dx / m) * v * DT; a.z += (dz / m) * v * DT;
      if (Math.hypot(it.x - a.x, it.z - a.z) < it.r + 0.4 && it.grips.length < Math.floor((2 * Math.PI * it.r) / 0.5) + 1) { a.hold = it; it.grips.push(a); a.stuck = 0; a.ang = Math.atan2(a.z - it.z, a.x - it.x); }
    }
    for (const it of [...items]) {
      let fx = 0, fz = 0; const sync = [0, 0]; for (const g of it.grips) if (g.burst > 0) sync[g.t]++;
      for (const g of it.grips) {
        const home = g.t ? NEST : -NEST; let dx = home - it.x, dz = -it.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
        for (const [sx, sz, sr] of STONES) { const ox = it.x - sx, oz = it.z - sz, o = Math.hypot(ox, oz); if (o < sr + it.r + 0.5) { dx += (ox / o) * 0.9; dz += (oz / o) * 0.9 + (oz > 0 ? 0.1 : -0.1); } }
        const m = Math.hypot(dx, dz) || 1, p = g.power * (g.burst > 0 ? rule.heave * (1 + 0.15 * (sync[g.t] - 1)) : 1); fx += (dx / m) * p; fz += (dz / m) * p;
      }
      const need = it.need * (rule.nibble ? Math.max(0.35, 1 - late / 45) : 1), f = Math.hypot(fx, fz), v = 3.4 * Math.max(0, Math.min(1, (f - 0.1 * need) / need)), k = 1 - Math.exp(-DT / (0.12 + 0.05 * it.need));
      it.vx += ((f ? (fx / f) * v : 0) - it.vx) * k; it.vz += ((f ? (fz / f) * v : 0) - it.vz) * k; it.x += it.vx * DT; it.z += it.vz * DT;
      for (const [sx, sz, sr] of STONES) { const ox = it.x - sx, oz = it.z - sz, o = Math.hypot(ox, oz) || 1; if (o < sr + it.r) { it.x = sx + (ox / o) * (sr + it.r); it.z = sz + (oz / o) * (sr + it.r); } }
      for (const g of [...it.grips]) { g.x = it.x + Math.cos(g.ang) * (it.r + 0.35); g.z = it.z + Math.sin(g.ang) * (it.r + 0.35); if (STONES.some(([sx, sz, sr]) => Math.hypot(g.x - sx, g.z - sz) < sr - 0.1)) { it.grips.splice(it.grips.indexOf(g), 1); g.hold = null; g.flip = 0.6; g.dx = g.dz = 0; log.scraped++; } }
      const both = it.grips.some((g) => g.t) && it.grips.some((g) => !g.t); if (both && Math.hypot(it.vx, it.vz) < 0.3) { it.stale += DT; log.stale += DT; log.staleMax = Math.max(log.staleMax, it.stale); } else it.stale = Math.max(0, it.stale - DT * 2);
      for (const t of [0, 1]) if (Math.hypot(it.x - (t ? NEST : -NEST), it.z) < goalR && !it.grips.some((g) => g.t !== t && it.type !== 'big' && !late)) {
        items.splice(items.indexOf(it), 1); for (const g of it.grips) { g.hold = null; g.goal = null; g.think = 0; } it.grips = []; score[t] += it.value; log.deliveries++; if (it.type === 'big') log.bigBy = t;
        const l = Math.sign(score[0] - score[1]); if (l && l !== log.leader) { if (log.leader !== -1) log.leads++; log.leader = l; } break;
      }
    }
    if (time > len && !items.some((i) => i.type === 'big')) over = true;
  }
  return { ...log, score, time, contest: ants.slice(0, per * 2).reduce((s, a) => s + a.contest, 0) / (per * 2 * time), idle: ants.slice(0, per * 2).reduce((s, a) => s + a.idle, 0) / (per * 2 * time), queen };
}
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length, med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1], p90 = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length * 0.9)];
const base = { load: 0.85, ramCd: 1.6, flip: 1.3, heave: 2.2, grow: true, nibble: true, queen: 6 };
const rows = [];
for (const [name, rule] of [['base', base], ['no ram', { ...base, ramCd: 1e9 }], ['no heave', { ...base, heave: 1 }], ['no queen', { ...base, queen: 0 }], ['no overtime help', { ...base, grow: false, nibble: false }]])
  for (const per of name === 'base' ? [1, 2, 3, 4, 6] : [3]) {
    const g = Array.from({ length: N }, (_, i) => match(1000 + i * 77, per, rule)), pick = (f) => g.map(f), behind = g.filter((m) => Math.abs(m.at180) >= 3);
    console.log(JSON.stringify({ rule: name, teams: per + 'v' + per, homeRuns: mean(pick((m) => m.deliveries)).toFixed(1), points: mean(pick((m) => m.score[0] + m.score[1])).toFixed(0), margin: med(pick((m) => Math.abs(m.score[0] - m.score[1]))), leadSwaps: mean(pick((m) => m.leads)).toFixed(1), comeback: behind.length ? Math.round((100 * behind.filter((m) => Math.sign(m.score[0] - m.score[1]) === -Math.sign(m.at180)).length) / behind.length) + '% of ' + behind.length : '-', firstTug: med(pick((m) => m.firstTouch)).toFixed(0) + ' s', tugShare: Math.round(100 * mean(pick((m) => m.contest))) + '%', idle: Math.round(100 * mean(pick((m) => m.idle))) + '%', stuckMax: med(pick((m) => m.staleMax)).toFixed(0) + '/' + p90(pick((m) => m.staleMax)).toFixed(0) + ' s', ramsPerMinEach: mean(pick((m) => m.rams / (per * 2) / (m.time / 60))).toFixed(1), length: med(pick((m) => m.time)).toFixed(0) + '/' + p90(pick((m) => m.time)).toFixed(0), scraped: mean(pick((m) => m.scraped)).toFixed(1) }));
  }

