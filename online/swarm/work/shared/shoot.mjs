// node shoot.mjs name hash width height [dpr] [mobile] [frames]
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { bundle } from './build.mjs';
const jobs = JSON.parse(process.argv[2]);
const entry = process.argv[3] ?? 'demo/main.js';
const built = await bundle(entry, entry.replace(/\W+/g, '_'), { minify: false });
await withBrowser(async (browser) => {
  for (const job of jobs) {
    const { name, hash = '', w = 1600, h = 900, dpr = 1, mobile = false, frames = 14, wait = 0, evaluate } = job;
    const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile });
    const page = await context.newPage();
    const seen = new Set();
    const log = (t) => { if (!seen.has(t) && seen.size < 14) { seen.add(t); console.log('  [' + name + ']', t.slice(0, 1800)); } };
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) log(m.type() + ': ' + m.text()); });
    page.on('pageerror', (e) => log('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 6).join('\n')));
    const t = Date.now();
    await page.goto('file://' + built.path + '#' + hash, { waitUntil: 'commit' }); await page.waitForFunction(() => window.demo, null, { timeout: 45000 }).catch((e) => log('demo never started: ' + e.message.split('\n')[0]));
    const info = await page.evaluate(async ({ frames, wait }) => {
      const t0 = performance.now();
      let n = 0;
      await new Promise((done) => { const step = () => (++n >= frames || performance.now() - t0 > 24000 ? done() : requestAnimationFrame(step)); requestAnimationFrame(step); });
      if (wait) await new Promise((r) => setTimeout(r, wait));
      const s = window.demo?.world?.gfx.stats();
      return { frames: n, seconds: +((performance.now() - t0) / 1000).toFixed(2), build: Math.round(window.demo?.build ?? 0), merged: window.demo?.merged && { before: demo.merged.before, after: demo.merged.after }, level: window.demo?.world?.quality.name, stats: s && { ...s, ms: Math.round(s.ms) }, gpu: window.demo?.world?.gfx.gpu };
    }, { frames, wait });
    if (evaluate) console.log('  eval', JSON.stringify(await page.evaluate(evaluate)));
    const path = '/tmp/claude-0/s/473610495019/scratchpad/work/shared/out/' + name + '.png';
    await page.screenshot({ path, timeout: 30000 });
    console.log(name, (Date.now() - t) + 'ms', JSON.stringify(info));
    await context.close();
  }
}, { seconds: 58 });
