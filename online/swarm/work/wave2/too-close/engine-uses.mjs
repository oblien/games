// Text search only: lines of the view code that use names imported from the engine, fiber or React.
import { readFileSync } from 'node:fs';
const lines = readFileSync('/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/too-close/game.js', 'utf8').split('\n');
const head = lines.slice(0, 357).join('\n'), names = new Map();
for (const m of head.matchAll(/import \{([^}]*)\} from '([^']+)'/g)) if (/spawnite|fiber|react/.test(m[2])) for (const n of m[1].matchAll(/([\w$]+)(?:\s+as\s+([\w$]+))?/g)) names.set(n[2] ?? n[1], n[1] + ' <' + m[2].replace('@spawnite/', '').replace('@react-three/', '') + '>');
const hits = new Map();
for (let i = 2640; i < 17128; i++) for (const m of lines[i].matchAll(/(?<![\w$.`'"])([A-Za-z_$][\w$]*)\(/g)) if (names.has(m[1]) && m[1].length > 1) (hits.get(m[1]) ?? hits.set(m[1], []).get(m[1])).push(i + 1);
for (const [n, at] of hits) console.log(n.padEnd(4), names.get(n).padEnd(44), at.length, at.slice(0, 8).join(' '));
