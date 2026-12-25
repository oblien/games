// node shoot.mjs "<view,view>" "<scenario,scenario>" : pictures of the interface in one browser run
import { build } from '/home/games/node_modules/esbuild/lib/main.js';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { scenarios } from './scenarios.mjs';
import sharp from '/home/games/node_modules/sharp/lib/index.js';
const G = '/home/games/online/games/league-of-football', LIB = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/league-of-football/assets/', OUT = '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/league-of-football/ui/', D = import.meta.dirname;
const VIEWS = { desktop: { width: 1280, height: 720 }, portrait: { width: 390, height: 844, touch: true }, small: { width: 360, height: 640, touch: true }, landscape: { width: 844, height: 390, touch: true } };
const INSETS = { desktop: { top: 52, right: 0, bottom: 0, left: 0 }, portrait: { top: 56, right: 0, bottom: 20, left: 0 }, small: { top: 52, right: 0, bottom: 0, left: 0 }, landscape: { top: 44, right: 30, bottom: 14, left: 30 } };
const views = (process.argv[2] ?? 'desktop').split(','), wanted = (process.argv[3] ?? Object.keys(scenarios).join()).split(','), sheetName = process.argv[4];
const js = (await build({ entryPoints: [D + '/page.js'], bundle: true, write: false, format: 'iife', nodePaths: ['/home/games/node_modules'], logLevel: 'error' })).outputFiles[0].text;
const css = (await build({ entryPoints: [G + '/src/style.css'], bundle: true, write: false, logLevel: 'warning' })).outputFiles[0].text;
const files = [...readdirSync(G + '/art/export/ui').map((f) => 'ui/' + f), ...['kira', 'nova', 'zane'].map((n) => 'ui/poster_' + n + '.jpg'), ...['scoreboard', 'player_plate', 'hex_socket', 'ult_medallion'].map((n) => 'ui/hud_' + n + '.webp')];
const html = '<!doctype html><meta charset="utf-8"><style>html,body{margin:0;height:100%;overflow:hidden;background:#0a1020}</style><style>' + css + '</style><body></body>';
const made = [];
await withBrowser(async (browser) => {
  for (const v of views) {
    const { width, height, touch } = VIEWS[v], context = await browser.newContext({ viewport: { width, height }, hasTouch: !!touch, isMobile: !!touch, deviceScaleFactor: 1 }), page = await context.newPage();
    page.on('pageerror', (e) => console.log('PAGE ERROR', v, e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' | ')));
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) console.log('console', v, m.text().slice(0, 300)); });
    await page.route('http://demo.local/**', (r) => { const p = decodeURIComponent(new URL(r.request().url()).pathname); if (p === '/') return r.fulfill({ contentType: 'text/html', body: html }); const n = p.replace('/assets/', ''), own = G + '/art/export/' + n, lib = LIB + n.replace('ui/', ''); return existsSync(own) ? r.fulfill({ body: readFileSync(own), headers: { 'access-control-allow-origin': '*' } }) : existsSync(lib) ? r.fulfill({ body: readFileSync(lib) }) : r.fulfill({ status: 404, body: '' }); });
    await page.goto('http://demo.local/');
    await page.evaluate((list) => { window.__ASSETS = list; }, files);
    await page.addScriptTag({ content: js });
    for (const name of wanted) {
      const s = scenarios[name], t = Date.now();
      try {
        if (s.open !== false) await page.evaluate((o) => demo.open(o), { ...s.open, insets: INSETS[v] });
        const out = await s.run(page, { touch, width, height, view: v });
        await page.evaluate((n) => demo.settle(n), s.settle ?? 14);
        const file = OUT + v + '-' + name + '.jpg';
        await page.screenshot({ path: file, type: 'jpeg', quality: 86 });
        made.push({ v, name, file });
        console.log(v, name, Date.now() - t + ' ms', out ?? '');
      } catch (e) { console.log('FAILED', v, name, e.message.slice(0, 400)); }
    }
    await context.close();
  }
}, { seconds: 100, label: 'league-of-football ui demo' });
if (sheetName) {
  const cell = { desktop: [840, 473], portrait: [390, 844], small: [360, 640], landscape: [844, 390] }, per = { desktop: 2, portrait: 5, small: 5, landscape: 2 };
  for (const v of views) {
    const list = made.filter((m) => m.v === v), [w, h] = cell[v], n = per[v], rows = Math.ceil(list.length / n);
    if (!list.length) continue;
    await sharp({ create: { width: Math.min(n, list.length) * (w + 8), height: rows * (h + 8), channels: 3, background: '#777' } }).composite(await Promise.all(list.map(async (m, i) => ({ input: await sharp(m.file).resize(w, h).toBuffer(), left: (i % n) * (w + 8), top: Math.floor(i / n) * (h + 8) })))).jpeg({ quality: 84 }).toFile(OUT + 'sheet-' + v + '-' + sheetName + '.jpg');
  }
}
