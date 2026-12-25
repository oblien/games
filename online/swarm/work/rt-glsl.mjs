import { readFileSync } from 'node:fs';
const root = process.argv[2];
const js = readFileSync(root + '/odbrana/3d/game.js', 'utf8');
const lits = [];
for (const re of [/`(?:[^`\\]|\\.)*`/g, /"(?:[^"\\\n]|\\.){200,}"/g, /'(?:[^'\\\n]|\\.){200,}'/g]) for (const m of js.matchAll(re)) lits.push([m.index, m[0]]);
const own = lits.filter(([, s]) => /gl_Position|gl_FragColor|void main|vec3 .*\(/.test(s) && /(paint|brush|grain)/.test(s) && !/#include <common>/.test(s.slice(0, 200)));
console.log('own shaders', own.length, own.map(([i, s]) => i + ':' + s.length).join(' '));
let shown = 0;
for (const [i, s] of own.sort((a, b) => b[1].length - a[1].length)) { if (shown > 5200) break; const t = s.replace(/\\n/g, '\n').replace(/\n\s*\n/g, '\n'); console.log('\n#### @' + i + '\n' + t.slice(0, 5200 - shown)); shown += t.length; }
console.log('\nLIGHT/CAM:', [...new Set([...js.matchAll(/new (\w+)\((-?\.?\d[\d.]*),(-?[\d.]+),(-?[\d.]+)\)\.normalize\(\)/g)].map((m) => m[0]))].slice(0, 12).join(' | '));
console.log('HEX near paint:', [...new Set((js.slice(js.length - 500000).match(/0x[0-9a-f]{6}|"#[0-9a-f]{6}"/g) || []))].slice(0, 60).join(' '));
