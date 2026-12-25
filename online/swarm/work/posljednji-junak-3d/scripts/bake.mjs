// The real collider list: initialise the view the way the game does (n2 pulls everything in its own order), then dump.
import { load } from './load.mjs'; import { fakes } from './fakedom.mjs'; import fs from 'node:fs'; import crypto from 'node:crypto';
const run = () => { const { g } = fakes(); const X = load(['wc','Bl','n2','Vo','_e','yx'], g); X.wc(); X.Bl = true; X.n2(); X.Vo(); return X._e.map(m => m.rocks.map(r => ({ ...r }))); };
const a = run(), b = run(), h = o => crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex').slice(0, 12);
console.log('same list on two runs:', h(a) === h(b), h(a), 'counts', a.map(m => m.length).join(' '));
const old = JSON.parse(fs.readFileSync(new URL('../baked-rocks.json', import.meta.url))); console.log('same as module-by-module order:', h(old) === h(a));
console.log('fields', [...new Set(a.flat().flatMap(r => Object.keys(r)))].join(' '), '| bytes', JSON.stringify(a).length);
fs.writeFileSync(new URL('../baked-rocks.json', import.meta.url), JSON.stringify(a));
