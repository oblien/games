// Does gfx.warmup() compile what the first frame needs? Also takes pictures of the hills after the slope change.
import { writeFileSync } from 'node:fs';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { bundle } from './build.mjs';
const built = await bundle('demo/main.js', 'warm', { minify: false });
await withBrowser(async (browser) => {
  const context = await browser.newContext({ viewport: { width: 960, height: 540 } });
  await context.addInitScript(() => { window.__QA__ = true; window.__HOLD__ = true; });
  const page = await context.newPage();
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('ReadPixels')) console.log('  ' + m.type() + ' ' + m.text().slice(0, 900)); });
  page.on('pageerror', (e) => console.log('PAGEERROR ' + e.message));
  const t = Date.now();
  await page.goto('file://' + built.path + '#q=high', { waitUntil: 'commit' });
  await page.waitForFunction(() => window.demo, null, { timeout: 40000, polling: 100 });
  console.log('started', Date.now() - t);
  const info = await page.evaluate(async () => {
    const { gfx, scene, camera } = demo.world;
    const r = gfx.renderer, n = () => r.info.programs.length, at = [performance.now()];
    const out = { atStart: n() };
    gfx.render = () => demo.draw();
    await gfx.warmup(scene, camera); out.afterWarmup = n(); at.push(performance.now());
    r.info.reset();
    demo.draw(); r.getContext().finish(); out.afterNextFrame = n(); at.push(performance.now());
    out.target = r.getRenderTarget() === null ? 'canvas' : 'left behind';
    out.ms = at.slice(1).map((v, i) => Math.round(v - at[i]));
    out.calls = r.info.render.calls; out.triangles = r.info.render.triangles;
    return out;
  });
  console.log(JSON.stringify(info), Date.now() - t);
  for (const [name, set] of [['hill-high', 'high']]) {
    if (Date.now() - t > 42000) { console.log('no time for', name); break; }
    const url = await page.evaluate(async (v) => { demo.view(v); await new Promise((r) => setTimeout(r, 500)); demo.draw(); return demo.world.gfx.canvas.toDataURL('image/png'); }, set);
    writeFileSync('out/' + name + '.png', Buffer.from(url.split(',')[1], 'base64'));
    console.log(name, Date.now() - t);
  }
}, { seconds: 58 }).catch((e) => console.log('ended:', e.message));
process.exit();
