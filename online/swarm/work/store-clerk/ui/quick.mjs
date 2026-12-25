// Fast pictures of the ui demo page: one queued Chromium, no lab server, a stand-in for the ONVO bar with the real insets.
// node quick.mjs <view,view> <scene,scene|all> [suffix]      SCENES below
import { createRequire } from 'node:module';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { withBrowser, drawGate, shot } from '/home/games/online/testkit/browser.mjs';
const sharp = createRequire('/home/games/package.json')('sharp');
const SITE = process.env.SITE || '/home/games/online/games/store-clerk/dist/dev/ui/dist/site';
const OUT = '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/store-clerk/ui/';
mkdirSync(OUT, { recursive: true });
const T = { hasTouch: true, isMobile: true };
const V = {
  desktop: { viewport: { width: 960, height: 540 } }, wide: { viewport: { width: 1280, height: 720 } }, full: { viewport: { width: 1600, height: 900 } },
  phone: { viewport: { width: 390, height: 780 }, ...T }, landscape: { viewport: { width: 780, height: 390 }, ...T }, small: { viewport: { width: 320, height: 568 }, ...T }, tablet: { viewport: { width: 820, height: 1100 }, ...T },
};
const { S } = await import('./scenes.mjs');
const [views = 'desktop', pick = 'all', suffix = ''] = process.argv.slice(2);
const names = pick === 'all' ? Object.keys(S) : pick.split(',');
const TYPE = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const PAGE = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><link rel="stylesheet" href="style.css"><style>html,body{margin:0;height:100%;overflow:hidden;background:#ff6f5e}#root{position:fixed;inset:0}#fakebar{position:fixed;z-index:99;left:8px;right:8px;top:10px;height:44px;display:flex;justify-content:space-between;pointer-events:none;font:14px sans-serif;color:#fff}#fakebar i{display:block;height:44px;border-radius:22px;background:#241f22;width:165px}</style></head><body><div id="root"></div><div id="fakebar"><i></i><i></i></div><script src="game.js"></script><script>
const store=new Map();window.__game={snapshot:{connection:'solo'},storage:{get:async k=>store.get(k)??null,set:async(k,v)=>(store.set(k,{value:v,revision:1}),{revision:1})},openRoom(){window.__opened=(window.__opened||0)+1}};
const h=OnvoGame.mount(document.getElementById('root'),window.__game);window.__h=h;
const view=()=>h.viewport?.({width:innerWidth,height:innerHeight,insets:{top:62,right:0,bottom:0,left:0}});view();addEventListener('resize',view);</script></body></html>`;
const t0 = Date.now(), done = [];
await withBrowser(async (browser) => {
  console.log('slot after', ((Date.now() - t0) / 1000).toFixed(0), 's');
  for (const v of views.split(',')) {
    const context = await browser.newContext({ ...V[v], locale: 'en-US' });
    await context.addInitScript(drawGate, 'first');
    const page = await context.newPage(), errors = [];
    page.on('pageerror', (e) => errors.push(String(e.stack || e.message).slice(0, 700)));
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|favicon|GL Driver/.test(m.text()) && errors.push(m.type() + ': ' + m.text().slice(0, 300)));
    await page.route('http://game.test/**', (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === '/') return route.fulfill({ contentType: 'text/html', body: PAGE });
      const file = join(SITE, path);
      return existsSync(file) ? route.fulfill({ contentType: TYPE[extname(file)] ?? 'application/octet-stream', body: readFileSync(file) }) : route.fulfill({ status: 404, body: '' });
    });
    await page.goto('http://game.test/');
    await page.waitForFunction(() => !!window.__demo, null, { timeout: 40000 });
    await page.evaluate(() => document.fonts.ready);
    for (const n of names) {
      const s = S[n];
      if (!s) { console.log('no scene', n); continue; }
      if (s.only && !s.only.includes(v)) continue;
      await page.evaluate(new Function(s.run));
      await page.waitForTimeout(s.wait ?? 900);
      if (s.act) await s.act(page, v);
      const file = `${OUT}${n}-${v}${suffix}.jpg`;
      await shot(page, file);
      done.push([file, n, v]);
      if (s.check) console.log(n, v, JSON.stringify(await page.evaluate(new Function(s.check))));
    }
    if (process.env.AUDIT) console.log('AUDIT', v, JSON.stringify(await page.evaluate(() => window.__audit?.())));
    console.log(v, 'errors', JSON.stringify([...new Set(errors)]).slice(0, 1800));
    await context.close();
  }
}, { seconds: Number(process.env.SECONDS_MAX || 170), label: 'store-clerk ui quick' }).catch((e) => console.log('FAILED', e.message.slice(0, 600)));
console.log(done.length, 'pictures in', ((Date.now() - t0) / 1000).toFixed(0), 's');
for (const v of views.split(',')) {
  const list = done.filter((d) => d[2] === v);
  if (list.length < 2) continue;
  const { width: w, height: h } = V[v].viewport, [scale, cols] = { phone: [0.82, 5], small: [0.95, 6], landscape: [0.95, 2], desktop: [0.82, 2], wide: [0.62, 2], full: [0.5, 2], tablet: [0.5, 4] }[v], cw = Math.round(w * scale), ch = Math.round(h * scale);
  const tiles = await Promise.all(list.map(async ([f], i) => ({ input: await sharp(f).resize(cw, ch).toBuffer(), left: (i % cols) * (cw + 8), top: Math.floor(i / cols) * (ch + 8) })));
  await sharp({ create: { width: Math.min(cols, list.length) * (cw + 8), height: Math.ceil(list.length / cols) * (ch + 8), channels: 3, background: '#333' } }).composite(tiles).jpeg({ quality: 88 }).toFile(`${OUT}sheet-${v}${suffix}.jpg`);
  console.log(`${OUT}sheet-${v}${suffix}.jpg`, list.map((d) => d[1]).join(' '));
}
