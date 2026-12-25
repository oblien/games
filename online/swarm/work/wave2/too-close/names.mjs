// Text parsing only: maps names in simulation.js to the names game.js gives them.
import { readFileSync } from 'node:fs';
const dir = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/too-close/';
const sim = readFileSync(dir + 'simulation.js', 'utf8'), game = readFileSync(dir + 'game.js', 'utf8');
const exp = new Map(), out = sim.slice(sim.lastIndexOf('export {') + 8);
for (const m of out.slice(0, out.indexOf('}')).matchAll(/([\w$]+)(?:\s+as\s+([\w$]+))?/g)) exp.set(m[2] ?? m[1], m[1]);
const end = game.indexOf("} from './simulation.js'"), block = game.slice(game.lastIndexOf('import {', end) + 8, end);
const rows = [];
for (const m of block.matchAll(/([\w$]+)(?:\s+as\s+([\w$]+))?/g)) rows.push([exp.get(m[1]), m[2] ?? m[1]]);
const uses = (n) => (game.match(new RegExp('(?<![\\w$.])' + n.replace(/\$/g, '\\$') + '(?![\\w$])', 'g')) ?? []).length - 1;
console.log(rows.length, 'names');
console.log(rows.map(([a, b]) => `${a}=${b}(${uses(b)})`).join(' '));
