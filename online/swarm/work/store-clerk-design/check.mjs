import { MAPS, parse } from './maps.mjs';
import fs from 'node:fs';
const src = process.argv[2] ? Object.fromEntries([...fs.readFileSync(process.argv[2], 'utf8').matchAll(/```map:([a-z-]+)\n([\s\S]*?)```/g)].map(m => [m[1], m[2]])) : MAPS;
const SOLID = new Set(['#', 'T', 'F', 'V', 'Y', 'H', 'w', 'B', 'D', '1', '2', '3', '4', '5', '6', '7', '8']);
const walk = (c, door) => !SOLID.has(c) && (c !== 'X' || door);
function bfs(m, starts, door = true) { const d = m.g.map(r => r.map(() => Infinity)); const q = []; for (const [x, z] of starts) { d[z][x] = 0; q.push([x, z]); }
  for (let h = 0; h < q.length; h++) { const [x, z] = q[h]; for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]) { const a = x + dx, b = z + dz; if (!m.g[b]?.[a] || !walk(m.g[b][a], door)) continue; if (dx && dz && (!walk(m.g[z][a], door) || !walk(m.g[b][x], door))) continue; const c = d[z][x] + (dx && dz ? 1.41 : 1); if (c < d[b][a] - 1e-6) { d[b][a] = c; q.push([a, b]); } } } return d; }
export const stats = {};
let bad = 0;
for (const [name, txt] of Object.entries(src)) {
  const m = parse(txt), err = [], cells = {}; 
  m.g.forEach((r, z) => { if (r.length !== m.W) err.push(`row ${z} is ${r.length} wide, expected ${m.W}`); r.forEach((c, x) => (cells[c] ||= []).push([x, z])); });
  for (let x = 0; x < m.W; x++) for (const z of [0, m.D - 1]) if (!'#DB=E'.includes(m.g[z][x])) err.push(`open border ${x},${z} ${m.g[z][x]}`);
  for (let z = 0; z < m.D; z++) for (const x of [0, m.W - 1]) if (!'#EDB'.includes(m.g[z][x])) err.push(`open border ${x},${z} ${m.g[z][x]}`);
  // shelves: groups of exactly 4 in a line
  const shelves = []; const seen = new Set();
  for (const c of '12345678') for (const [x, z] of cells[c] || []) { if (seen.has(x + ',' + z)) continue; const grp = [[x, z]]; seen.add(x + ',' + z); for (let i = 0; i < grp.length; i++) for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]]) { const a = grp[i][0] + dx, b = grp[i][1] + dz; if (m.g[b]?.[a] === c && !seen.has(a + ',' + b)) { seen.add(a + ',' + b); grp.push([a, b]); } } if (grp.length !== 4) err.push(`shelf ${c} has ${grp.length} cells`); shelves.push({ c, grp }); }
  const from = bfs(m, cells.o || []);
  let unreach = 0; m.g.forEach((r, z) => r.forEach((c, x) => { if (walk(c, true) && from[z][x] === Infinity) unreach++; })); if (unreach) err.push(`${unreach} walkable cells cannot be reached from spawn`);
  const near = (d, grp) => Math.min(...grp.flatMap(([x, z]) => [[1,0],[-1,0],[0,1],[0,-1]].map(([a, b]) => d[z + b]?.[x + a] ?? Infinity)));
  // tills: TTT with a clerk spot above the middle and a queue cell at one end with 5 free cells behind it
  const tills = []; for (const [x, z] of cells.t || []) { if (m.g[z + 1][x] !== 'T') err.push(`clerk spot ${x},${z} has no till below`); tills.push([x, z]); }
  for (const [x, z] of cells.q || []) { const dir = m.g[z][x - 1] === 'T' ? 1 : m.g[z][x + 1] === 'T' ? -1 : 0; if (!dir) { err.push(`queue ${x},${z} not at a till end`); continue; } let n = 0; while (n < 6 && walk(m.g[z][x + dir * n] ?? '#', true)) n++; if (n < 5) err.push(`queue at ${x},${z} only ${n} cells long`); }
  const pal = bfs(m, (cells.P || []).flatMap(([x, z]) => [[1,0],[-1,0],[0,1],[0,-1]].map(([a, b]) => [x + a, z + b])).filter(([a, b]) => walk(m.g[b]?.[a] ?? '#', true)));
  const dS = shelves.map(s => near(pal, s.grp)), ent = bfs(m, cells.E || []), dE = shelves.map(s => near(ent, s.grp)), til = bfs(m, tills), dT = shelves.map(s => near(til, s.grp));
  for (const [k, a] of [['stock', dS], ['entrance', dE], ['till', dT]]) if (a.some(v => v === Infinity)) err.push(`a shelf cannot be reached from ${k}`);
  const avg = a => +(a.reduce((p, c) => p + c, 0) / a.length).toFixed(1);
  let free = 0, choke = 0; m.g.forEach((r, z) => r.forEach((c, x) => { if (!walk(c, true)) return; free++; const h = !walk(m.g[z][x - 1] ?? '#', true) && !walk(m.g[z][x + 1] ?? '#', true), v = !walk(m.g[z - 1]?.[x] ?? '#', true) && !walk(m.g[z + 1]?.[x] ?? '#', true); if (h || v) choke++; }));
  stats[name] = { size: `${m.W}x${m.D}`, shelves: shelves.length, tills: tills.length, mops: (cells.M || []).length, carts: (cells.C || []).length, spawns: (cells.o || []).length, free, choke, stockToShelf: avg(dS), entranceToShelf: avg(dE), shelfToTill: avg(dT) };
  console.log(err.length ? 'FAIL' : 'ok  ', name, JSON.stringify(stats[name])); err.slice(0, 8).forEach(e => { bad++; console.log('     -', e); });
}
console.log(bad ? `${bad} problems` : 'all maps valid');
if (!process.argv[2]) fs.writeFileSync('stats.json', JSON.stringify(stats));
