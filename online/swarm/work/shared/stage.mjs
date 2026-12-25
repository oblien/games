import { withBrowser, drawGate } from '/home/games/online/testkit/browser.mjs';
import { bundle } from './build.mjs';
const built = await bundle('demo/main.js', 'stage', { minify: false });
await withBrowser(async (browser) => {
  const context = await browser.newContext({ viewport: { width: 640, height: 360 } });
  if (process.argv[2] === 'nodraw') await context.addInitScript(drawGate, false);
  const page = await context.newPage();
  page.on('console', (m) => m.text().includes('ReadPixels') || console.log(' ', m.type(), m.text().slice(0, 900)));
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message, (e.stack || '').slice(0, 500)));
  const t = Date.now();
  await page.goto('file://' + built.path + '#q=high', { waitUntil: 'commit' });
  await page.waitForFunction(() => window.demo, null, { timeout: 30000, polling: 200 }).catch((e) => console.log('no demo', e.message.split('\n')[0]));
  console.log('started after', Date.now() - t);
  console.log(JSON.stringify(await page.evaluate(() => ({ build: demo.build, ...demo.world.gfx.stats() }))));
}, { seconds: 50 }).catch((e) => console.log('ended:', e.message));
