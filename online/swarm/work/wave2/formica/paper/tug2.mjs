// Paper model 2 of "Picnic War": contested food RIPS into pieces, jaws per colony are capped, rivals hanging on are swallowed with the food.
// usage: node tug2.mjs [matches] [set]
const N = Number(process.argv[2] ?? 20), SET = process.argv[3] ?? 'sizes';
const rng = (seed) => () => ((seed = (Math.imul(seed ^ (seed >>> 15), 0x2c1b3c6d) + 0x9e3779b9) | 0), ((seed ^ (seed >>> 13)) >>> 0) / 4294967296);
const len2 = (x, z) => Math.sqrt(x * x + z * z);
const FOOD = {
  crumb: { need: 1, r: 0.35, value: 1, tear: 3 }, sugar: { need: 2, r: 0.55, value: 2, tear: 4, into: ['crumb', 2] }, berry: { need: 3, r: 0.85, value: 3, tear: 6, into: ['crumb', 3] },
  straw: { need: 4, r: 1.4, value: 6, tear: 8, into: ['berry', 2] }, big: { need: 6, r: 2, value: 12, tear: 12, into: ['straw', 2] },
};
const DT = 1 / 30, NEST = 16.5, SPEED = 4.4, HX = 22, HZ = 15;
const STONES = [[7, 5.6, 1.3], [-7, -5.6, 1.3], [-7, 5.6, 1.3], [7, -5.6, 1.3], [0, 10.6, 1.5], [0, -10.6, 1.5]];
function match(seed, per, rule) {
  const R = rng(seed), ants = [], items = [];
  const make = (t, i, extra) => ({ t, x: t ? NEST : -NEST, z: (i - per / 2) * 0.7, hold: null, flip: 0, safe: 0, cd: 0, burst: 0, power: 1, skill: 0.3 + 0.55 * R(), stuck: 0, think: 0, goal: null, ban: null, banT: 0, dx: 0, dz: 0, contest: 0, idle: 0, carry: 0, v: SPEED, ...extra });
  for (let t = 0; t < 2; t++) for (let i = 0; i < per; i++) ants.push(make(t, i, rule.gap ? { skill: t ? 0.35 : 0.8 } : {}));
  const score = [0, 0], L = { home: 0, swaps: 0, leader: 0, first: 0, rams: 0, stale: 0, scraped: 0, rips: 0, swallowed: 0, mark: null, last: 0, gaps: [] };
  const drop = (type, x, z, vx = 0, vz = 0) => items.push({ type, ...FOOD[type], x, z, vx, vz, grips: [], torn: 0, tug: 0 });
  drop('straw', 0, 0); drop('sugar', 2, 6.5); drop('sugar', -2, -6.5); drop('crumb', -5, 2); drop('crumb', 5, -2);
  let next = 10, bigDone = false, time = 0, queen = -1; const len = rule.len;
  const free = (a) => { const i = a.hold.grips.indexOf(a); a.hold.grips.splice(i, 1); a.hold = null; };
  while (time < len + 45) {
    time += DT; const late = Math.max(0, time - len), goalR = 1.8 + (rule.grow ? Math.min(1, late / 30) * 9 : 0);
    if (time > next && time < len - (rule.bigAt ?? 40)) {
      next = time + (rule.every ?? 6); let load = 0, straw = false; for (const i of items) { load += i.need; straw ||= i.type === 'straw'; }
      if (load < per * 2 * rule.load + (rule.plus ?? 2)) { const k = R(), x = 1 + R() * (rule.spread ?? 6), z = (R() - 0.5) * 17;
        if (R() < (rule.single ?? 0)) { const type = k < 0.34 && !straw ? 'straw' : k < 0.75 ? 'berry' : 'sugar'; drop(type, (R() - 0.5) * 2.4, (R() - 0.5) * 15); }
        else if (k < 0.3 && !straw) drop('straw', 0, (R() - 0.5) * 13); else { const type = k < 0.6 ? 'berry' : k < 0.85 ? 'sugar' : 'crumb'; drop(type, x, z); drop(type, -x, -z); } }
    }
    if (!bigDone && time > len - (rule.bigAt ?? 40)) { bigDone = true; drop('big', 0, 0); }
    if (rule.queen && queen < 0 && time > len - 60 && Math.abs(score[0] - score[1]) >= rule.queen) { queen = score[0] < score[1] ? 0 : 1; ants.push(make(queen, per / 2, { power: rule.queenPower ?? 2.5, safe: 1e9, cd: 1e9, v: 2.4, queen: true, skill: 0.6 })); }
    if (L.mark === null && time > len * 0.7) L.mark = score[0] - score[1];
    const beat = Math.floor(time / 1.6) !== Math.floor((time - DT) / 1.6);
    for (const a of ants) {
      a.cd -= DT; a.safe -= DT; a.burst -= DT; a.banT -= DT;
      if (a.flip > 0) { a.flip -= DT; a.x += a.dx * DT; a.z += a.dz * DT; a.dx *= 0.88; a.dz *= 0.88; if (a.flip <= 0) a.safe = Math.max(a.safe, 0.8); continue; }
      const home = a.t ? NEST : -NEST;
      if (a.hold) {
        const it = a.hold; let mine = 0, foes = 0; for (const g of it.grips) { mine += g.t === a.t ? g.power : -g.power; foes += g.t !== a.t; }
        if (beat && R() < a.skill) { a.burst = 0.45; if (foes) it.torn += 0.12; }
        a.carry += DT; if (foes) { a.contest += DT; if (!L.first) L.first = time; }
        a.stuck = mine <= 0 && foes ? a.stuck + DT : 0;
        if (a.stuck > 1.2 + a.skill * 1.5 && !a.queen && a.cd < 0 && R() < DT * 1.2) { free(a); a.goal = it; a.think = 0.8; } // gives up pulling, goes for a leg
        continue;
      }
      a.think -= DT;
      if (a.think < 0 || !a.goal || a.goal.gone) {
        a.think = 0.5 + R() * 0.5; let best = -1; a.goal = null;
        for (const it of items) {
          if (it === a.ban && a.banT > 0) continue; let mates = 0, foes = 0; for (const b of ants) if (b !== a) { if (b.t === a.t && (b.hold === it || (!b.hold && b.goal === it))) mates++; else if (b.t !== a.t && b.hold === it) foes++; }
          const full = mates >= Math.ceil(it.need * rule.cap); if (full && !foes) continue;
          const way = Math.abs(home - it.x) + 3, net = Math.max(0.2, mates + 1 - foes), rate = Math.min(1, net / it.need);
          const s = ((it.value * rate) / (len2(it.x - a.x, it.z - a.z) / a.v + way / ((rule.haul ?? 3.4) * rate))) * (0.7 + 0.6 * R()) * (foes && Math.abs(it.x + home) < 8 ? 1.6 : 1); if (s > best) { best = s; a.goal = it; }
        }
      }
      const it = a.goal; let foe = null, fd = 3.2; if (!a.queen && a.cd < 0) for (const b of ants) if (b.t !== a.t && b.flip <= 0 && b.safe <= 0 && b.hold) { const d = len2(b.x - a.x, b.z - a.z); if (d < fd) { fd = d; foe = b; } }
      if (!it && !foe) { a.idle += DT; continue; }
      const to = foe ?? it; let dx = to.x - a.x, dz = to.z - a.z; const d = len2(dx, dz) || 1; dx /= d; dz /= d;
      if (foe && fd < 1.7) { a.cd = rule.ramCd; a.think = 0.2; a.x += dx * 1.1; a.z += dz * 1.1; if (R() < 0.35 + 0.45 * a.skill) { L.rams++; free(foe); foe.flip = rule.flip; foe.dx = dx * 5; foe.dz = dz * 5; foe.goal = null; } continue; }
      for (const [sx, sz, sr] of STONES) { const ox = a.x - sx, oz = a.z - sz, o = len2(ox, oz); if (o < sr + 0.8) { dx += (ox / o) * 1.2 - (oz / o) * 0.7; dz += (oz / o) * 1.2 + (ox / o) * 0.7; } }
      const m = len2(dx, dz) || 1; a.x += (dx / m) * a.v * DT; a.z += (dz / m) * a.v * DT;
      if (it && len2(it.x - a.x, it.z - a.z) < it.r + 0.4) { let mates = 0; for (const g of it.grips) mates += g.t === a.t; if (mates < Math.ceil(it.need * rule.cap) || a.queen) { a.hold = it; it.grips.push(a); a.stuck = 0; a.ang = Math.atan2(a.z - it.z, a.x - it.x); } else a.think = 0; }
    }
    for (const it of items.slice()) {
      let fx = 0, fz = 0, A = 0, B = 0; const sync = [0, 0]; for (const g of it.grips) { if (g.burst > 0) sync[g.t]++; if (g.t) B++; else A++; }
      for (const g of it.grips) {
        let dx = (g.t ? NEST : -NEST) - it.x, dz = -it.z; const d = len2(dx, dz) || 1; dx /= d; dz /= d;
        for (const [sx, sz, sr] of STONES) { const ox = it.x - sx, oz = it.z - sz, o = len2(ox, oz); if (o < sr + it.r + 0.6) { dx += (ox / o) * 0.9; dz += (oz / o) * 0.9 + (oz > 0 ? 0.15 : -0.15); } }
        const m = len2(dx, dz) || 1, p = g.power * (g.burst > 0 ? rule.heave * (1 + 0.15 * (sync[g.t] - 1)) : 1); fx += (dx / m) * p; fz += (dz / m) * p;
      }
      const f = len2(fx, fz), v = (rule.haul ?? 3.4) * Math.max(0, Math.min(1, (f * 1.08) / it.need - 0.08)), k = 1 - Math.exp(-DT / (0.12 + 0.05 * it.need));
      it.vx += ((f ? (fx / f) * v : 0) - it.vx) * k; it.vz += ((f ? (fz / f) * v : 0) - it.vz) * k; it.x += it.vx * DT; it.z += it.vz * DT;
      for (const [sx, sz, sr] of STONES) { const ox = it.x - sx, oz = it.z - sz, o = len2(ox, oz) || 1; if (o < sr + it.r) { it.x = sx + (ox / o) * (sr + it.r); it.z = sz + (oz / o) * (sr + it.r); } }
      const e = (it.x / HX) ** 2 + (it.z / HZ) ** 2; if (e > 1) { it.x /= Math.sqrt(e); it.z /= Math.sqrt(e); }
      for (const g of it.grips.slice()) { g.x = it.x + Math.cos(g.ang) * (it.r + 0.35); g.z = it.z + Math.sin(g.ang) * (it.r + 0.35); for (const [sx, sz, sr] of STONES) if (g.hold && len2(g.x - sx, g.z - sz) < sr - 0.1) { free(g); g.flip = 0.6; g.dx = g.dz = 0; L.scraped++; } }
      if (A && B) { it.torn += DT; it.tug += DT; L.stale = Math.max(L.stale, it.tug); } else { it.torn = Math.max(0, it.torn - DT * 0.4); it.tug = 0; }
      if (rule.rip && it.torn > it.tear) { // SNAP: everybody tumbles, the pieces fly apart
        L.rips++; it.gone = true; items.splice(items.indexOf(it), 1); for (const g of it.grips.slice()) { free(g); g.flip = 0.7; const d = len2(g.x - it.x, g.z - it.z) || 1; g.dx = ((g.x - it.x) / d) * 4; g.dz = ((g.z - it.z) / d) * 4; g.goal = null; }
        const [type, n] = it.into ?? ['crumb', 1], a0 = R() * 6.28; for (let i = 0; i < n; i++) { const q = a0 + (i / n) * 6.283; drop(type, it.x + Math.cos(q) * 1.2, it.z + Math.sin(q) * 1.2, Math.cos(q) * 9, Math.sin(q) * 9); } continue;
      }
      for (const t of [0, 1]) if (len2(it.x - (t ? NEST : -NEST), it.z) < goalR) {
        it.gone = true; items.splice(items.indexOf(it), 1); for (const g of it.grips.slice()) { free(g); g.goal = null; g.think = 0; if (g.t !== t) { L.swallowed++; g.flip = 1; g.x = t ? NEST : -NEST; g.dx = t ? -6 : 6; g.dz = 0; } }
        score[t] += it.value; L.home++; L.gaps.push(time - L.last); L.last = time; const l = Math.sign(score[0] - score[1]); if (l && l !== L.leader) { if (L.leader) L.swaps++; L.leader = l; } break;
      }
    }
    if (time > len && !items.some((i) => i.value >= 3 && i.type !== 'x' && bigDone && (i.type === 'big' || i.type === 'straw' || i.grips.length))) break;
  }
  const P = ants.slice(0, per * 2), avg = (k) => P.reduce((s, a) => s + a[k], 0) / (P.length * time);
  return { ...L, score, time, tug: avg('contest'), idle: avg('idle'), carry: avg('carry'), queen, gap: Math.max(...L.gaps, 0) };
}
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length, q = (a, p) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];
const base = { len: 240, load: 0.9, ramCd: 1.6, flip: 1.2, heave: 2.2, grow: true, queen: 7, cap: 1, rip: true };
const lean = { ...base, spread: 3, bigAt: 30, plus: 1.5, ...(process.argv[5] ? JSON.parse(process.argv[5]) : {}) };
const sets = {
  scarce: [['load .3', 3, { ...lean, load: 0.3 }], ['load .45', 3, { ...lean, load: 0.45 }], ['load .6', 3, { ...lean, load: 0.6 }], ['load .75', 3, { ...lean, load: 0.75 }]],
  mid: [['single .7', 3, { ...lean, load: 0.45, single: 0.7 }], ['+ haul 2.8', 3, { ...lean, load: 0.45, single: 0.7, haul: 2.8 }], ['single .85', 3, { ...lean, load: 0.3, single: 0.85, haul: 2.8, every: 7 }], ['all single', 3, { ...lean, load: 0.3, single: 1, haul: 2.8, every: 8 }]],
  last: [['1v1', 1, lean], ['rip off', 3, { ...lean, rip: false }], ['queen 1.5', 3, { ...lean, queenPower: 1.5 }], ['queen 2', 3, { ...lean, queenPower: 2 }], ['no queen', 3, { ...lean, queen: 0 }], ['skill gap', 3, { ...lean, gap: 1, queenPower: 1.5 }]].map(([n, p, r]) => [n, p, { ...r, load: 0.3 }]),
  final: [1, 2, 3, 4, 6].map((p) => ['final', p, { ...lean, load: Number(process.argv[4] ?? 0.45) }]),
  ablate: [['rip off', { rip: false }], ['no ram', { ramCd: 1e9 }], ['no heave', { heave: 1 }], ['no queen', { queen: 0 }], ['queen at 4', { queen: 4 }], ['3 minutes', { len: 180 }]].map(([n, r]) => [n, 3, { ...lean, load: Number(process.argv[4] ?? 0.45), ...r }]),
  sizes: [1, 2, 3, 4, 6].map((p) => ['rip', p, base]),
  rules: [['rip off', 3, { ...base, rip: false }], ['no jaw cap', 3, { ...base, cap: 9 }], ['no ram', 3, { ...base, ramCd: 1e9 }], ['no heave', 3, { ...base, heave: 1 }], ['no queen', 3, { ...base, queen: 0 }], ['queen at 4', 3, { ...base, queen: 4 }], ['3 minutes', 3, { ...base, len: 180 }]],
};
for (const [name, per, rule] of sets[SET]) {
  const g = Array.from({ length: N }, (_, i) => match(500 + i * 91, per, rule)), c = (f) => g.map(f), behind = g.filter((m) => Math.abs(m.mark) >= 3);
  console.log([name.padEnd(11), per + 'v' + per, 'home', mean(c((m) => m.home)).toFixed(1), '| pts', mean(c((m) => m.score[0] + m.score[1])).toFixed(0), '| margin', q(c((m) => Math.abs(m.score[0] - m.score[1])), 0.5), '| swaps', mean(c((m) => m.swaps)).toFixed(1), '| comeback', behind.length ? behind.filter((m) => Math.sign(m.score[0] - m.score[1]) === -Math.sign(m.mark)).length + '/' + behind.length : '-', '| first tug', q(c((m) => m.first), 0.5).toFixed(0), '| tug%', Math.round(100 * mean(c((m) => m.tug))), 'carry%', Math.round(100 * mean(c((m) => m.carry))), 'idle%', Math.round(100 * mean(c((m) => m.idle))), '| longest tug', q(c((m) => m.stale), 0.5).toFixed(0) + '/' + q(c((m) => m.stale), 0.9).toFixed(0), '| rips', mean(c((m) => m.rips)).toFixed(1), '| rams/min/ant', mean(c((m) => m.rams / (per * 2) / (m.time / 60))).toFixed(1), '| swallowed', mean(c((m) => m.swallowed)).toFixed(1), '| longest dry', q(c((m) => m.gap), 0.5).toFixed(0), '| left side wins', g.filter((m) => m.score[0] > m.score[1]).length + '/' + g.length, '| time', q(c((m) => m.time), 0.5).toFixed(0) + '/' + q(c((m) => m.time), 0.9).toFixed(0)].join(' '));
}
