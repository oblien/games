import { readFileSync, writeFileSync } from 'node:fs';
const t = readFileSync('/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/odbrana/3d/game.js', 'utf8');
// cut the template strings that contain whole pictures
const out = [];
for (const name of ['Zu', 'P1', 'k1', 'l0']) {
  const i = t.indexOf(name + ' = `<svg');
  const a = t.indexOf('`', i) + 1, b = t.indexOf('`', a);
  out.push([name, t.slice(a, b)]);
  console.log(name, i, b - a, t.slice(a, b).match(/\$\{/g)?.length ?? 0);
}
writeFileSync('orig.json', JSON.stringify(out));
