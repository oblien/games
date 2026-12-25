import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { build } from '/home/games/node_modules/esbuild/lib/main.js';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
const here = import.meta.dirname, which = process.argv.slice(2), entry = process.env.ENTRY ?? 'demo.js';
await build({ entryPoints: [here + '/' + entry], bundle: true, outfile: here + '/out/demo.js', format: 'iife', nodePaths: ['/home/games/online/node_modules', '/home/games/node_modules'], logLevel: 'warning' });
writeFileSync(here + '/out/index.html', '<!doctype html><meta charset=utf8><body><script src="demo.js"></script>');
if (process.env.ONLY_BUILD) process.exit(0);
await withBrowser(async (browser) => {
  const page = await browser.newPage({ viewport: { width: 800, height: 450 } });
  page.on('console', (m) => m.type() !== 'log' && console.log('[' + m.type() + ']', m.text().slice(0, 1500)));
  page.on('pageerror', (e) => console.log('PAGEERROR', e.stack?.slice(0, 1200)));
  await page.goto(pathToFileURL(here + '/out/index.html').href);
  await page.waitForFunction(() => window.ready, null, { timeout: 30000 });
  for (const k of which) {
    const r = await page.evaluate((x) => window.go(x), k);
    writeFileSync('/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/archery/core-' + k + '.jpg', Buffer.from(r.image.split(',')[1], 'base64'));
    console.log(k, Math.round(r.ms) + ' ms', JSON.stringify(r.info));
  }
}, { seconds: 110, label: 'archery core demo' });
