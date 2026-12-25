// Text analysis only. define replaces names that are NOT declared in the slice, so a marker in the output means "missing". Nothing is executed.
import { build } from '/home/games/node_modules/esbuild/lib/main.js';
import { readFileSync, writeFileSync } from 'node:fs';
const [file, from, to, out] = process.argv.slice(2);
const lines = readFileSync(file, 'utf8').split('\n');
const slice = lines.slice(from - 1, to).join('\n');
writeFileSync(out, slice + '\n');
const names = new Set(slice.match(/[A-Za-z_$][\w$]*/g));
const reserved = new Set('await break case catch class const continue debugger default delete do else enum export extends false finally for function if import in instanceof new null return super switch this throw true try typeof var void while with yield let static implements interface package private protected public async of get set as from undefined NaN Infinity arguments eval'.split(' '));
const std = new Set('Math Array Object Map Set Number String Float32Array Uint8Array Uint16Array Int16Array Uint32Array Int32Array Float64Array Date JSON Promise Symbol Error Uint8ClampedArray Boolean RegExp Int8Array'.split(' '));
const define = {};
for (const n of names) if (!reserved.has(n)) define[n] = 'UNBOUND__' + n.replace(/\$/g, '_S_');
const r = await build({ stdin: { contents: slice, loader: 'js' }, bundle: false, write: false, treeShaking: false, define, logLevel: 'silent' });
const found = new Map();
for (const m of r.outputFiles[0].text.matchAll(/UNBOUND__([\w$]+)/g)) { const n = m[1].replace(/_S_/g, '$'); found.set(n, (found.get(n) ?? 0) + 1); }
const list = [...found].sort();
console.log('missing names:', list.filter(([n]) => !std.has(n)).map(([n, c]) => n + ' x' + c).join(', ') || 'none');
console.log('standard globals used:', list.filter(([n]) => std.has(n)).map(([n]) => n).join(', '));
