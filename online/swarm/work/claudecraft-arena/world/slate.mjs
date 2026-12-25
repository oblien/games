// run only the slate part
import { readFileSync } from 'node:fs';
const src = readFileSync('/home/games/online/games/claudecraft-arena/art/tools/world.mjs','utf8');
const fn = src.slice(src.indexOf('async function slate'), src.indexOf('async function write'));
const { createRequire } = await import('node:module');
const require = createRequire('/home/games/package.json');
const sharp = require('sharp'); const { join } = await import('node:path');
const slate = new Function('sharp','join','return '+fn)(sharp, join);
await slate('/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/claudecraft-arena/assets/world2/tex','/home/games/online/games/claudecraft-arena/art/export/world/lion');
