// Which sentences of strings.js are never used
import { readFileSync, readdirSync } from 'node:fs';
import { TEXT } from '/home/games/online/games/rooftails/src/strings.js';
const dir = '/home/games/online/games/rooftails/src/', files = [...readdirSync(dir + 'ui').map((f) => 'ui/' + f), ...readdirSync(dir + 'audio').map((f) => 'audio/' + f)];
const code = files.map((f) => readFileSync(dir + f, 'utf8')).join('\n');
const out = [];
for (const [group, v] of Object.entries(TEXT)) {
  if (typeof v !== 'object') { if (!code.includes('TEXT.' + group)) out.push(group); continue; }
  for (const key of Object.keys(v)) if (!new RegExp('\\.' + key + '\\b|[\'"\\[]' + key + '[\'"\\]]').test(code)) out.push(group + '.' + key);
}
console.log(out.join('\n'));
const names = new Set([...code.matchAll(/tap\('(\w+)'\)|sound\.ui\?\.\('(\w+)'\)|sound\('(\w+)'\)|audio\.play\('(\w+)'/g)].map((m) => m.slice(1).find(Boolean)));
const lib = await import('/home/games/online/shared/audio-library.js'), { RECIPES } = await import(dir + 'audio/recipes.js');
const known = new Set([...Object.values(lib.library).flatMap(Object.keys), ...Object.keys(lib.aliases), ...Object.keys(RECIPES)]);
console.log('sounds used by name:', [...names].join(' '), '| unknown:', [...names].filter((n) => !known.has(n)).join(' ') || 'none');
