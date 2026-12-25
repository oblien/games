import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { bundle } from './build.mjs';
const [w, h, hash] = [Number(process.argv[2] ?? 960), Number(process.argv[3] ?? 540), process.argv[4] ?? 'q=high'];
const built = await bundle('demo/main.js', 'time', { minify: false });
await withBrowser(async (browser) => {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  page.on('console', (m) => console.log(' ', m.type(), m.text().slice(0, 900)));
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message, (e.stack || '').slice(0, 500)));
  const t = Date.now();
  await page.goto('file://' + built.path + '#' + hash, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.demo, null, { timeout: 40000 }).catch(() => {});
  console.log('started after', Date.now() - t);
  for (let i = 0; i < 6; i++) {
    const r = await page.evaluate(() => new Promise((done) => { const t = performance.now(); requestAnimationFrame(() => requestAnimationFrame(() => done([Math.round(performance.now() - t), demo.world.gfx.stats().calls, demo.world.gfx.stats().triangles, Math.round(demo.build)]))); }));
    console.log('two frames', JSON.stringify(r), Date.now() - t);
    if (Date.now() - t > 45000) break;
  }
}, { seconds: 56 }).catch((e) => console.log('ended:', e.message));
