// node demo.mjs jobs.json  : pictures of the interface over a painted stand-in scene. One browser, many sizes.
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { createRequire } from 'node:module';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
const G = '/home/games/online/games/rooftails', W = import.meta.dirname, OUT = process.env.OUT ?? join(W, 'out');
const require = createRequire('/home/games/online/shared/build.mjs');
const { build } = require('esbuild');
const r = await build({ entryPoints: [join(W, 'entry.js')], bundle: true, format: 'iife', write: false, loader: { '.css': 'text' }, define: { __VARIANT__: '"market"' }, logLevel: 'error' });
const js = r.outputFiles[0].text, jobs = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const SIZES = { phone: [390, 780, { top: 52, right: 0, bottom: 22, left: 0 }, true], landscape: [780, 390, { top: 44, right: 40, bottom: 16, left: 40 }, true], small: [320, 568, { top: 48, right: 0, bottom: 0, left: 0 }, true], desktop: [1280, 720, { top: 52, right: 0, bottom: 0, left: 0 }, false] };
const TYPES = { '.woff2': 'font/woff2', '.txt': 'text/plain' };
await withBrowser(async (browser) => {
  for (const group of jobs) {
    const [w, h, , touch] = SIZES[group.size ?? 'phone'];
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: false, deviceScaleFactor: group.scale ?? 1 });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', (e) => errors.push(String(e.stack ?? e).slice(0, 600)));
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(m.text().slice(0, 300)));
    await page.route('http://demo.test/**', (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset=utf-8><style>html,body{margin:0;height:100%;background:#000}#root{position:fixed;inset:0;overflow:hidden}#bar{position:fixed;left:50%;top:6px;transform:translateX(-50%);height:36px;width:min(86%,430px);border-radius:18px;background:rgb(20 20 24/.72);z-index:99;pointer-events:none;color:#aaa;font:12px/36px sans-serif;text-align:center}</style><div id=root></div><div id=bar>ONVO bar</div><script>' + js.replaceAll('</script', '<\\/script') + '</script>' });
      const file = join(G, 'art/package', path.replace('/assets/', '/'));
      return existsSync(file) ? route.fulfill({ body: readFileSync(file), contentType: TYPES[extname(file)] ?? 'application/octet-stream' }) : route.fulfill({ status: 404, body: '' });
    });
    await page.goto('http://demo.test/');
    await page.evaluate((o) => window.start(o), { world: 'market', ...group.start });
    const size = async (name) => {
      const [vw, vh, insets, t] = SIZES[name];
      await page.setViewportSize({ width: vw, height: vh });
      await page.evaluate(([i, t2, vw2, vh2]) => { window.__handlers.viewport({ width: vw2, height: vh2, insets: i }); window.__dev.ui.debug({ touch: t2 }); }, [insets, t, vw, vh]);
    };
    await size(group.size ?? 'phone');
    await page.waitForTimeout(500);
    for (const job of group.shots) {
      if (job.size) await size(job.size);
      if (job.patch !== undefined) await page.evaluate((p) => (window.__patch = p), job.patch);
      if (job.set) await page.evaluate((s) => window.__dev.set(s), job.set);
      if (job.debug) await page.evaluate((s) => window.__dev.ui.debug(s), job.debug);
      if (job.play !== undefined) await page.evaluate((n) => [].concat(n).forEach((v) => window.__dev.play(v)), job.play);
      if (job.run) console.log(job.out ?? '', JSON.stringify(await page.evaluate(job.run)));
      for (const step of job.steps ?? []) {
        if (step.click) await page.locator(step.click).first().click({ timeout: 3000 }).catch((e) => console.log('CLICK FAILED', step.click, String(e).slice(0, 200)));
        if (step.key) await page.keyboard.press(step.key);
        if (step.down) await page.keyboard.down(step.down);
        if (step.up) await page.keyboard.up(step.up);
        if (step.mouse) { const [kind, x, y] = step.mouse; kind === 'move' ? await page.mouse.move(x, y, { steps: 6 }) : kind === 'down' ? await page.mouse.down() : await page.mouse.up(); }
        if (step.eval) console.log('  eval', step.name ?? '', JSON.stringify(await page.evaluate(step.eval)));
        if (step.wait) await page.waitForTimeout(step.wait);
      }
      await page.waitForTimeout(job.wait ?? 350);
      if (job.out) await page.screenshot({ path: join(OUT, job.out + '.jpg'), type: 'jpeg', quality: 84 });
    }
    if (errors.length) console.log('ERRORS ' + JSON.stringify(group.start ?? {}) + '\n' + [...new Set(errors)].slice(0, 6).join('\n'));
    await ctx.close();
  }
}, { seconds: Number(process.env.SECONDS_MAX ?? 85), label: 'rooftails ui demo' });
