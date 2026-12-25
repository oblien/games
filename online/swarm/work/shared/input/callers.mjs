// Read only: do the modules of other teams still find everything they import from input.js?
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
const mine = Object.keys(await import('/home/games/online/shared/input.js'));
const files = execSync("grep -rlE \"from '[./]*shared/input.js'\" /home/games/online/games /home/games/online/example --include=*.js 2>/dev/null | grep -v '/dist' || true").toString().trim().split('\n').filter(Boolean);
for (const file of files) {
  const names = [...readFileSync(file, 'utf8').matchAll(/import\s*\{([^}]+)\}\s*from\s*'[./]*shared\/input\.js'/g)].flatMap((m) => m[1].split(',').map((n) => n.trim().split(/\s+as\s+/)[0]).filter(Boolean));
  const missing = names.filter((n) => !mine.includes(n));
  let result = 'bundles';
  try { await build({ entryPoints: [file], bundle: true, write: false, format: 'esm', logLevel: 'silent', nodePaths: ['/home/games/node_modules'], loader: { '.css': 'text', '.png': 'empty', '.jpg': 'empty', '.webp': 'empty', '.svg': 'empty', '.glb': 'empty', '.woff2': 'empty', '.mp3': 'empty', '.json': 'json' } }); }
  catch (e) { result = 'does not bundle: ' + e.errors?.slice(0, 2).map((x) => x.text).join(' | '); }
  console.log(file.replace('/home/games/online/', '').padEnd(52), names.join(', ').padEnd(28), missing.length ? 'MISSING ' + missing : 'ok', result);
}
