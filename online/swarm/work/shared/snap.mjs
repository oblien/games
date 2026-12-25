// node snap.mjs '[{"name":"main","hash":"q=high","w":1280,"h":720,"dpr":1,"mobile":false,"seconds":2.5,"evaluate":"..."}]' [entry]
// Simulates without drawing, then renders one real frame and reads the canvas. DOM on top is not in the picture.
import { writeFileSync } from 'node:fs';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { bundle } from './build.mjs';
const jobs = JSON.parse(process.argv[2]);
const entry = process.argv[3] ?? 'demo/main.js';
const built = await bundle(entry, entry.replace(/\W+/g, '_'), { minify: false });
const out = '/tmp/claude-0/s/473610495019/scratchpad/work/shared/out/';
await withBrowser(async (browser) => {
  for (const job of jobs) {
    const { name, hash = '', w = 1280, h = 720, dpr = 1, mobile = false, seconds = 2.5, evaluate, draws = 1 } = job;
    const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile });
    await context.addInitScript(() => { window.__QA__ = true; window.__HOLD__ = true; });
    const page = await context.newPage();
    const seen = new Set();
    const log = (t) => { if (!t.includes('ReadPixels') && !seen.has(t) && seen.size < 14) { seen.add(t); console.log('  [' + name + ']', t.slice(0, 1800)); } };
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) log(m.type() + ': ' + m.text()); });
    page.on('pageerror', (e) => log('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 6).join('\n')));
    const t = Date.now();
    await page.goto('file://' + built.path + '#' + hash, { waitUntil: 'commit' });
    await page.waitForFunction(() => window.demo, null, { timeout: 40000, polling: 100 }).catch((e) => log('demo never started: ' + e.message.split('\n')[0]));
    const started = Date.now() - t;
    const info = await page.evaluate(async ({ seconds, draws }) => {
      await new Promise((r) => setTimeout(r, seconds * 1000));
      const { gfx } = demo.world;
      const t0 = performance.now();
      let url;
      gfx.renderer.info.reset();
      for (let i = 0; i < draws; i++) { gfx.renderer.info.reset(); demo.draw(); url = gfx.canvas.toDataURL('image/png'); }
      const s = { ...gfx.stats(), calls: gfx.renderer.info.render.calls, triangles: gfx.renderer.info.render.triangles, programs: gfx.renderer.info.programs.length, textures: gfx.renderer.info.memory.textures };
      return { url, info: { drawMs: Math.round(performance.now() - t0), build: Math.round(demo.build ?? 0), level: demo.world.quality?.name, calls: s.calls, triangles: s.triangles, programs: s.programs, textures: s.textures, size: s.width + 'x' + s.height + '@' + s.pixelRatio.toFixed(2), buffer: gfx.canvas.width + 'x' + gfx.canvas.height } };
    }, { seconds, draws });
    writeFileSync(out + name + '.png', Buffer.from(info.url.split(',')[1], 'base64'));
    console.log(name, 'started ' + started + 'ms, total ' + (Date.now() - t) + 'ms', JSON.stringify(info.info));
    if (evaluate) console.log('  eval', JSON.stringify(await page.evaluate(evaluate)));
    await context.close();
  }
}, { seconds: 58 }).catch((e) => { console.log('FAILED', e.message); process.exitCode = 1; });
process.exit();
