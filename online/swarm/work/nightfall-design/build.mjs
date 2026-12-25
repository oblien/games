import { readFileSync, writeFileSync } from 'node:fs';
import { full, validate } from './points.mjs';
const p = (v) => JSON.stringify(v), row = (o) => Object.entries(o).map(([k, v]) => `${p(k)}: ${p(v)}`);
const block = (id) => { const m = full(id), out = [];
  out.push(`  "size": ${p(m.size)},`, `  "rooms": {\n${row(m.rooms).map((s) => '    ' + s).join(',\n')}\n  },`);
  const h = m.halls.map(p), hl = []; for (let i = 0; i < h.length; i += 2) hl.push('    ' + h.slice(i, i + 2).join(', ')); out.push(`  "halls": [\n${hl.join(',\n')}\n  ],`);
  const s = row(m.stations), sl = []; for (let i = 0; i < s.length; i += 3) sl.push('    ' + s.slice(i, i + 3).join(', ')); out.push(`  "stations": {\n${sl.join(',\n')}\n  },`);
  const keys = ['solids', 'button', 'table', 'sub', 'spawns', 'pods', 'hatches', 'tubes', 'breach', 'codeRed', 'breakers', 'watch', 'vitals', 'kraken'];
  for (const k of keys) out.push(`  ${p(k)}: ${p(m[k])},`);
  out.push(`  "duo": {\n${row(m.duo).map((x) => '    ' + x).join(',\n')}\n  }`); return `"${id}": {\n${out.join('\n')}\n}`; };
const doc = ['part1.md', 'part2.md', 'part3.md', 'part4.md'].map((f) => readFileSync(f, 'utf8')).join('').replace('@@MAPS@@', () => `{\n${block('reef')},\n${block('trench')}\n}`);
const out = '/home/games/online/games/nightfall/docs/DESIGN.md'; writeFileSync(out, doc);
// verify what was written, from the file itself
const t = readFileSync(out, 'utf8'), json = JSON.parse(t.match(/```json\n([\s\S]*?)\n```/)[1]), log = console.log; console.log = () => {};
const bad = [...validate(json.reef, 'reef'), ...validate(json.trench, 'trench')]; console.log = log;
let table = 0, cols = 0, fence = 0; t.split('\n').forEach((l, i) => { if (l.startsWith('```')) { fence ^= 1; table = 0; return; } if (fence) return; if (l.startsWith('|')) { const n = l.replace(/\\\|/g, '').split('|').length; if (!table) cols = n; else if (n !== cols) bad.push(`line ${i + 1}: ${n} cells, expected ${cols}`); table = 1; } else table = 0; });
for (const [name, re] of [['could', /\bcould\b/gi], ['maybe', /\b(maybe|perhaps|TBD|TODO|coming soon)\b/gi], ['emoji', /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu], ['placeholder', /@@/g], ['dash', /—/g]]) { const m = [...t.matchAll(re)]; if (m.length) bad.push(`${name}: ${m.length} at lines ${m.slice(0, 5).map((x) => t.slice(0, x.index).split('\n').length)}`); }
console.log(t.split('\n').length, 'lines', (t.length / 1024).toFixed(1) + ' KB', bad.length ? '\n' + bad.join('\n') : 'document ok, map data in the file validates');
