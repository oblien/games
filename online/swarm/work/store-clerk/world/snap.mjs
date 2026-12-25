// node snap.mjs <view> <out dir> <job> ...      job: name|js|frames to simulate (30 per second)|quality      one queued browser page for all pictures
// The page runs on a virtual clock: time is simulated without drawing, then one frame is drawn and read back. Much cheaper than page.screenshot.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
const [view, dir, ...jobs] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const site = process.env.SITE ?? '/home/games/online/games/store-clerk/dist/dev/world/dist/site';
const phone = { hasTouch: true, isMobile: true, deviceScaleFactor: 1.5 };
const VIEWS = {
  desktop: { viewport: { width: 1280, height: 720 } }, small: { viewport: { width: 960, height: 540 } }, wide: { viewport: { width: 1600, height: 900 } }, big: { viewport: { width: 1920, height: 1080 } },
  phone: { ...phone, viewport: { width: 390, height: 780 } }, landscape: { ...phone, viewport: { width: 780, height: 390 } },
};
const type = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', mp3: 'audio/mpeg', json: 'application/json' };
const t0 = Date.now(), since = () => ((Date.now() - t0) / 1000).toFixed(1);
await withBrowser(async (browser) => {
  console.log('slot', since());
  const context = await browser.newContext({ ...VIEWS[view], locale: 'en-US' }), page = await context.newPage(), errors = [];
  page.setDefaultTimeout(100000);
  page.on('pageerror', (e) => errors.push(String(e.stack || e.message).slice(0, 700)));
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|swiftshader|favicon/i.test(m.text())) errors.push(m.type() + ': ' + m.text().slice(0, 700)); });
  await page.route('http://demo.test/**', (route) => {
    const path = new URL(route.request().url()).pathname, file = join(site, path === '/' ? 'index.html' : path);
    if (!existsSync(file)) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, contentType: type[file.split('.').pop()] ?? 'application/octet-stream', body: readFileSync(file) });
  });
  await context.addInitScript(() => {
    window.__QA__ = true;
    let list = [], id = 0, now = 1000;
    window.requestAnimationFrame = (fn) => (list.push([++id, fn]), id);
    window.cancelAnimationFrame = (n) => (list = list.filter((e) => e[0] !== n));
    window.__step = (n, ms = 1000 / 30) => { for (let i = 0; i < n; i++) { now += ms; const run = list; list = []; for (const [, fn] of run) fn(now); } };
    window.__draw = true;
    const proto = window.WebGL2RenderingContext.prototype;
    for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) { const own = proto[name]; proto[name] = function (...a) { if (window.__draw) return own.apply(this, a); }; }
  });
  await page.goto('http://demo.test/', { waitUntil: 'load' });
  await page.evaluate(async () => {
    await Promise.all([document.fonts.load('60px "Bagel Fat One"', 'EXIT'), document.fonts.load('600 20px Fredoka', 'exit')]);
    const root = document.createElement('div');
    root.style.cssText = 'position:absolute;inset:0;overflow:hidden';
    document.body.append(root);
    window.__handle = OnvoGame.mount(root, { snapshot: { connection: 'solo', players: [], seats: [], rates: {}, session: 's' } });
    await new Promise((r) => setTimeout(r, 0));
  });
  console.log('mounted', since());
  for (const job of jobs) {
    const [name, js = '', frames = '40', quality = ''] = job.split('|');
    const r = await page.evaluate(async ([js, frames, quality]) => {
      const t = performance.now();
      let value;
      window.__draw = true;
      if (quality) __demo.scene3.quality.set(quality);
      if (js) value = (0, eval)(js);
      await new Promise((r) => setTimeout(r, 0));
      const opened = performance.now() - t;
      window.__draw = false;
      __step(frames);
      window.__draw = true;
      __step(1, 1);
      const canvas = __demo.scene3.gfx.canvas, url = canvas.toDataURL('image/jpeg', 0.9), s = __demo.stats();
      return { url, value: typeof value === 'object' ? null : value, ms: Math.round(performance.now() - t), opened: Math.round(opened), s: { calls: s.calls, tris: s.triangles, geo: s.geometries, tex: s.textures, prog: s.programs, w: s.width, h: s.height } };
    }, [js, Number(frames), quality]);
    if (!name.startsWith('-')) writeFileSync(join(dir, name + '.jpg'), Buffer.from(r.url.split(',')[1], 'base64'));
    console.log(name, since(), 'ms ' + r.ms, 'open ' + r.opened, JSON.stringify(r.s), r.value ?? '');
  }
  console.log('errors', errors.length, errors.slice(0, 6).join('\n'));
}, { seconds: Number(process.env.SECONDS_MAX ?? 170), label: 'store-clerk world' });
