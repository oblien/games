import { build } from '/home/games/node_modules/esbuild/lib/main.js';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
const S = '/tmp/claude-0/s/473610495019/scratchpad', W = S + '/work/posljednji-junak-td/';
const out = await build({ entryPoints: [W + 'proof2-entry.mjs'], bundle: true, format: 'iife', write: false, nodePaths: ['/home/games/node_modules'], target: 'es2022', minify: true });
const id = Number(process.argv[2] ?? 0), w = Number(process.argv[3] ?? 1280), h = Number(process.argv[4] ?? 720), name = process.argv[5] ?? 'proof';
await withBrowser(async (browser) => {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('pageerror', (e) => console.log('PAGEERROR', String(e.stack || e).slice(0, 800)));
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.type(), m.text().slice(0, 600)));
  await page.setContent('<!doctype html><html><body style="margin:0;background:#101b24"></body></html>');
  await page.addScriptTag({ content: out.outputFiles[0].text });
  console.log(JSON.stringify(await page.evaluate(([i, a, b]) => window.boot(i, a, b), [id, w, h])));
  const { writeFileSync } = await import('node:fs');
  const url = await page.evaluate(() => window.grab());
  writeFileSync(S + '/swarm/shots/posljednji-junak-3d/' + name + '.jpg', Buffer.from(url.split(',')[1], 'base64'));
  console.log('saved', name);
}, { seconds: 240, label: 'posljednji-junak plan: renderer proof' });
