import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const req = createRequire('/home/games/node_modules/'), { js } = req('js-beautify');
const A = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/archery/src/', O = '/tmp/claude-0/s/473610495019/scratchpad/work/archery/world/pretty/';
for (const f of process.argv.slice(2)) { const o = O + f + '.js'; if (fs.existsSync(o) && fs.statSync(o).size) continue; fs.mkdirSync(path.dirname(o), { recursive: true }); fs.writeFileSync(o, js(fs.readFileSync(A + f + '.js', 'utf8'), { indent_size: 2 })); console.log(f); }
