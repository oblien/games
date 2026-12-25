import { readFileSync, readdirSync } from 'node:fs';
const p = JSON.parse(readFileSync('prof/' + readdirSync('prof')[0])); const N = new Map(p.nodes.map((n) => [n.id, n])); const self = new Map();
p.samples.forEach((s, i) => self.set(s, (self.get(s) ?? 0) + p.timeDeltas[i] / 1000));
const parent = new Map(); for (const n of p.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
const key = (n) => n.callFrame.functionName + ' ' + n.callFrame.url.split('/').pop() + ':' + (n.callFrame.lineNumber + 1); const incl = new Map(), slf = new Map();
for (const [id, ms] of self) { slf.set(key(N.get(id)), (slf.get(key(N.get(id))) ?? 0) + ms); const seen = new Set(); for (let x = id; x; x = parent.get(x)) { const k = key(N.get(x)); if (seen.has(k)) continue; seen.add(k); incl.set(k, (incl.get(k) ?? 0) + ms); } }
const show = (m, re, n) => [...m].filter(([k]) => re.test(k)).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => v.toFixed(0) + 'ms ' + k).join('\n  ');
console.log('SELF\n  ' + show(slf, /mosslight|\.js:|\(garbage/, 12)); console.log('INCLUSIVE (boot stages)\n  ' + show(incl, /^(mount|createScene|landscape|fields|grove|buildings|lighting|countryScene|tiles|roadside|overpass|critter|skyScene|garden|coupe|actor|dashboard|wildlife|plant|present|trees) /, 22));
