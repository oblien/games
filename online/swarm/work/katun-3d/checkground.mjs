import { createGround, WHO } from '/home/games/online/games/katun-3d/src/sim/ground.js';
for (const id of ['kuci', 'durmitor']) {
  const t0 = performance.now();
  const g = createGround(id), m = g.map, open = { gates: [true, true, true], extra: [] };
  console.log('==', id, 'solids', g.solids.length, 'trees', g.trees.length, 'rocks', g.rocks.length, 'cells', g.cells, (performance.now() - t0).toFixed(1), 'ms');
  const place = {};
  m.homes.forEach((h, i) => { for (const k of ['larder', 'gate', 'fire', 'stack', 'pile', 'vat', 'rack', 'hut']) place[h.id + '.' + k] = h[k]; h.plots.forEach((p, j) => (place[h.id + '.plot' + j] = p)); place[h.id + '.fold'] = h.fold; });
  place.floor = m.floor; place.caravan = m.caravan; m.clover.forEach((c, i) => (place['clover' + i] = c)); m.meadows.forEach((c) => (place['meadow.' + c.id] = c)); place.gullyTop = { x: 0, z: -19.4 }; place.gullyFoot = { x: 0, z: -10.6 };
  // stations are solid in the middle: walk to a free point next to them
  const near = (p) => { for (let r = 0; r < 3; r += 0.25) for (let a = 0; a < 6.28; a += 0.4) { const x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (g.free(x, z, 0.44, WHO.body, open) && Number.isFinite(g.far(0, 5.5, x, z, WHO.body, open))) return { x, z, r }; } return null; };
  const spots = Object.fromEntries(Object.entries(place).map(([k, p]) => [k, near(p)]));
  for (const [k, p] of Object.entries(spots)) if (!p || p.r > 1.6) console.log('  no free place near', k, p);
  { const q = performance.now(); for (let i = 0; i < 40; i++) g.far(0, 5.5, -30 + i * 1.4, 0.5, WHO.body, open); console.log('  40 new fields', (performance.now() - q).toFixed(1), 'ms'); const q2 = performance.now(); for (let i = 0; i < 4000; i++) g.way(-30, 9, 10 + (i % 5), -25, WHO.body, open, {}); console.log('  4000 ways, cached', (performance.now() - q2).toFixed(1), 'ms'); }
  const t1 = performance.now(); let bad = 0, n = 0;
  for (const [k, p] of Object.entries(spots)) { const d = g.far(0, 5.5, p.x, p.z, WHO.body, open); n++; if (!Number.isFinite(d)) { bad++; console.log('  unreachable for people', k, p); } }
  for (const [k, p] of Object.entries(spots)) if (/fold|gate|clover|floor/.test(k)) { const d = g.far(0, 5.5, p.x, p.z, WHO.sheep, open); if (!Number.isFinite(d)) console.log('  unreachable for sheep', k, p); }
  console.log('  ways', n, 'bad', bad, (performance.now() - t1).toFixed(1), 'ms');
  const T = (a, b, who = WHO.body) => (g.far(a.x, a.z, b.x, b.z, who, open) / 5.6).toFixed(1);
  for (const h of ['west', 'east', 'south']) console.log('  ', h, 'larder->caravan', T(spots[h + '.larder'], spots.caravan), 's  gate->floor', T(spots[h + '.gate'], spots.floor), ' gate->clover1', T(spots[h + '.gate'], spots.clover1), ' gate->nearest rival', Math.min(...['west', 'east', 'south'].filter((o) => o !== h).map((o) => +T(spots[h + '.gate'], spots[o + '.gate']))), ' vat->gully->larder', (+T(spots[h + '.vat'], spots.gullyTop) + +T(spots.gullyFoot, spots[h + '.larder'])).toFixed(1), ' stack->meadow', Math.min(+T(spots[h + '.stack'], spots['meadow.west']), +T(spots[h + '.stack'], spots['meadow.east'])), ' commons->gate', T({ x: 0, z: -2.4 }, spots[h + '.gate']));
  // simulate walking with way() and push(): does everybody arrive?
  const pairs = [['west.larder', 'south.rack'], ['south.gate', 'west.vat'], ['east.fold', 'west.fold'], ['south.fold', 'east.plot1'], ['west.plot2', 'east.rack'], ['meadow.pasture', 'south.stack'], ['east.pile', 'west.pile'], ['clover0', 'south.plot0']];
  for (const [a, b] of pairs) for (const who of [WHO.body]) { const p = { x: spots[a].x, z: spots[a].z }, q = spots[b]; let t = 0, w = {}; for (; t < 40 && Math.hypot(p.x - q.x, p.z - q.z) > 0.5; t += 1 / 30) { g.way(p.x, p.z, q.x, q.z, who, open, w); const dx = w.x - p.x, dz = w.z - p.z, d = Math.hypot(dx, dz) || 1; p.x += (dx / d) * 5.6 / 30; p.z += (dz / d) * 5.6 / 30; g.push(p, 0.42, who, open); } console.log('   walk', a, '->', b, t.toFixed(1), 's', t >= 40 ? 'STUCK at ' + p.x.toFixed(1) + ',' + p.z.toFixed(1) : ''); }
  // overlaps
  const areas = []; m.homes.forEach((h) => { h.plots.forEach((p, j) => areas.push([h.id + '.plot' + j, p.x, p.z, 1.7])); for (const k of ['larder', 'fire', 'stack', 'pile']) areas.push([h.id + '.' + k, h[k].x, h[k].z, 0.9]); areas.push([h.id + '.gate', h.gate.x + h.gate.nx, h.gate.z + h.gate.nz, 1]); });
  for (let i = 0; i < areas.length; i++) { for (let j = i + 1; j < areas.length; j++) { const d = Math.hypot(areas[i][1] - areas[j][1], areas[i][2] - areas[j][2]); if (d < areas[i][3] + areas[j][3]) console.log('  overlap', areas[i][0], areas[j][0], d.toFixed(2)); }
    for (const h of m.homes) { const b = h.house, dx = Math.max(0, Math.abs(areas[i][1] - b.x) - b.hx), dz = Math.max(0, Math.abs(areas[i][2] - b.z) - b.hz); if (Math.hypot(dx, dz) < areas[i][3] - 0.35) console.log('  in house', areas[i][0], h.id, Math.hypot(dx, dz).toFixed(2)); const f = h.fold, fx = Math.max(0, Math.abs(areas[i][1] - f.x) - f.hx), fz = Math.max(0, Math.abs(areas[i][2] - f.z) - f.hz); if (!areas[i][0].includes('gate') && Math.hypot(fx, fz) < areas[i][3]) console.log('  in fold', areas[i][0], h.id, Math.hypot(fx, fz).toFixed(2)); }
    if (g.brookAt(areas[i][1], areas[i][2]).d < 2 + areas[i][3] * 0.5) console.log('  in flood', areas[i][0], g.brookAt(areas[i][1], areas[i][2]).d.toFixed(2)); }
  console.log('  heights', ['0,0', '0,-15', '0,-25', '-11,-15', '-6,-15', '0,8', '-18.5,3', '-28,-1', '20,-25', '-30,-16', '39,0', '0,-60'].map((s) => { const [x, z] = s.split(',').map(Number); return s + '=' + g.height(x, z).toFixed(2); }).join(' '));
}
