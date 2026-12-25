import { load } from './wasmdis.mjs'; const m = load('extract/scripts_as.wasm');
const callers = {}; const rows = [];
for (let i = m.nImp; i < m.nImp + m.funcs.length; i++) { const f = m.dis(i); const calls = new Set(); for (const [, t] of f.code) { const k = t.match(/^call \$(\d+)/); if (k) { calls.add(+k[1]); } } for (const c of calls) (callers[c] ||= new Set()).add(i); rows.push({ i, size: f.size, n: f.code.length, imp: [...calls].filter(c => c < m.nImp).map(c => m.names[c].replace(/^rive_|_v1/g, '')), calls: [...calls].filter(c => c >= m.nImp), sig: f.sig, name: f.name || '' }); }
rows.sort((a, b) => b.size - a.size);
console.log('table', m.table.length, m.table.filter(Boolean).slice(0, 60).join(' '));
for (const r of rows.slice(0, 60)) console.log(`$${r.i} ${r.name} size=${r.size} sig=${r.sig} callers=${[...(callers[r.i] || [])].slice(0, 8)} imports=${r.imp.slice(0, 10)} calls=${r.calls.length}`);
