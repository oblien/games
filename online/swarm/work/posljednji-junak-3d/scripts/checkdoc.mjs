import fs from 'node:fs';
const doc = fs.readFileSync('/home/games/online/games/posljednji-junak-3d/docs/CODEMAP.md', 'utf8');
const src = fs.readFileSync('/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/posljednji-junak/3d/game.js', 'utf8').split('\n');
let ok = 0, bad = 0;
for (const m of doc.matchAll(/`([$\w]+)`(?: = [\d./]+ s)? \(?L(\d+)(?!\d|-)/g)) { const [, id, n] = m; const line = src.slice(+n - 1, +n + 1).join('\n'); const esc = id.replace(/\$/g, '\\$'); const hit = new RegExp('(^|[^\\w$])' + esc + '($|[^\\w$])').test(line); hit ? ok++ : (bad++, console.log('BAD', id, 'L' + n, '->', line.slice(0, 90))); }
console.log('checked refs ok', ok, 'bad', bad);
for (const n of [78, 144, 3980, 33647, 42108, 33691, 40151]) console.log(n, src[n - 1].trim().slice(0, 90));
console.log('doc bytes', doc.length, 'lines', doc.split('\n').length);
