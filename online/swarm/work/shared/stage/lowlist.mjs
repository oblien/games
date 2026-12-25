import { readFileSync, readdirSync } from 'node:fs';
const need = (x) => (x.icon || x.px >= 24 || (x.bold && x.px >= 18.5) ? 3 : 4.5);
const lim = +(process.argv[2] || 3);
for (const f of readdirSync('.').filter((f) => /^contrast-.*json$/.test(f))) {
  const all = JSON.parse(readFileSync(f, 'utf8'));
  const by = {};
  for (const x of all) (by[x.skin + ' ' + x.screen] ??= [0, 0], by[x.skin + ' ' + x.screen][0]++, x.c < Math.min(need(x), lim) && by[x.skin + ' ' + x.screen][1]++);
  console.log('\n##', f, all.length, Object.entries(by).map(([k, v]) => k + ':' + v.join('/')).join(' | '));
  const seen = new Map();
  for (const x of all.filter((x) => x.c < Math.min(need(x), lim)).sort((a, b) => a.c - b.c)) { const k = x.skin + ' ' + x.path + ' ' + x.ink + x.ground; if (!seen.has(k)) seen.set(k, x); }
  for (const x of [...seen.values()].slice(0, 70)) console.log(x.c.toFixed(2).padStart(5), x.skin.padEnd(9), x.screen.padEnd(9), x.path.slice(-60).padEnd(60), (x.ink ?? '') + ' on ' + (x.ground ?? x.note), Math.round(x.px) + 'px', JSON.stringify(x.text));
}
