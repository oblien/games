import fs from 'node:fs'; import * as acorn from '/home/onvo-new/node_modules/acorn/dist/acorn.mjs';
const L = fs.readFileSync('/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/katun/3d/game.js', 'utf8').split('\n');
export const RANGES = [[22014, 23031], [25369, 25369], [25385, 27306], [27826, 28160], [28475, 29110]];
export const code = RANGES.map(([a, b]) => L.slice(a - 1, b).join('\n')).join('\n');
export const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'module', locations: true });
if (process.argv[2] === 'list') for (const n of ast.body) { if (n.type === 'VariableDeclaration') console.log('var', n.declarations.map((d) => (d.id.name ?? '{..}') + (d.init?.type === 'ArrowFunctionExpression' ? '()' : d.init?.type === 'ClassExpression' ? ':class' : '')).join(' ')); else console.log(n.type, n.id?.name, n.loc.start.line); }
