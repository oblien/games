import { load } from './load.mjs'; import { fakes } from './fakedom.mjs'; import fs from 'node:fs';
const { g } = fakes(); const names = ['wc','Bl','n2','cc','Vo','_e','IM','Qm','Y0','jM','Xm','Om','OM','rx','sx','ux','mx','bx','Lx','DM','j0'];
const X = load(names, g); X.wc(); X.Bl = true; X.Vo(); const count = () => X._e.map(m => (m.rocks ?? []).length).join(' ');
let prev = count(); console.log('after Vo  ', prev); const snap = X._e.map(m => (m.rocks ?? []).length);
for (const m of ['cc','IM','Qm','Y0','jM','Xm','Om','OM','rx','sx','ux','mx','bx','j0','DM','Lx','n2']) { try { X[m](); } catch (e) { console.log(m, 'threw', e.message.slice(0, 80)); } const c = count(); if (c !== prev) { console.log('after ' + m.padEnd(4), c); prev = c; } }
X._e.forEach((m, i) => { const n = (m.rocks ?? []).length; if (n !== snap[i]) console.log('mission', i + 1, snap[i], '->', n, 'kinds', JSON.stringify(m.rocks.slice(snap[i]).reduce((a, r) => (a[r.kind] = (a[r.kind] ?? 0) + 1, a), {}))); });
fs.writeFileSync(new URL('../baked-rocks.json', import.meta.url), JSON.stringify(X._e.map(m => m.rocks)));
