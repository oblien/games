// node sheet-run.mjs <name> <cells.json> [w] [h] [cols] [arena]   builds the gallery, takes one contact sheet
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const dir = '/home/games/online/games/claudecraft-arena';
const { build } = await import('/home/games/online/shared/build.mjs');
const { openLab } = await import('/home/games/online/testkit/lab.mjs');
const [name, cellsFile, w = 480, h = 300, cols = 3, arena = ''] = process.argv.slice(2);
const cells = JSON.parse(readFileSync(cellsFile, 'utf8')), home = join(dir, 'dist-preview/fx');
mkdirSync(home, { recursive: true });
writeFileSync(join(home, 'onvo.json'), JSON.stringify({ game: 'claudecraft-preview', title: 'Preview fx', category: 'dev', description: 'Preview', online: true, guests: true, capacity: 8, pointer_lock: true }));
const files = Object.fromEntries(['world', 'fighters', 'fx'].filter((f) => existsSync(join(dir, 'art/export', f)) && readdirSync(join(dir, 'art/export', f)).length).map((f) => ['assets/' + f + '/', join(dir, 'art/export', f)]));
const t0 = Date.now(), say = (text) => console.log(((Date.now() - t0) / 1000).toFixed(1) + ' s  ' + text);
await build({ dir: home, format: 'html', entry: join(dir, 'src/dev/fx.js'), css: null, files, quiet: true });
say('built');
const lab = await openLab({ game: home, players: 1, view: 'desktop', room: false, draw: 'first', seconds: 280, label: 'fx sheet ' + name });
try {
  const [p] = lab.players;
  await p.until(() => window.__demo?.ready, null, { timeout: 90000, label: 'gallery' });
  say('ready');
  if (arena) await p.eval(`__demo.arena('${arena}').then(() => new Promise((r) => setTimeout(r, 500)))`);
  const url = await p.eval(`__demo.sheet(${JSON.stringify(cells)}, { w: ${w}, h: ${h}, cols: ${cols} })`);
  const out = `/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/claudecraft-arena/${name}.jpg`;
  mkdirSync(out.slice(0, out.lastIndexOf('/')), { recursive: true });
  writeFileSync(out, Buffer.from(String(url).split(',')[1], 'base64'));
  say('picture ' + out);
  console.log((await p.eval('__demo.notes')).join('\n'));
  console.log('broken:', JSON.stringify(await p.eval('__demo.broken')), 'errors:', p.errors.slice(0, 6).join('\n'));
} catch (error) {
  console.error(error.message);
}
await lab.close();
