// node multi.mjs out '[["label","js to run first"],...]' [hash] [w] [h] [dpr] [mobile] -> out/<out>.png, one page, one contact sheet
import { createRequire } from 'node:module';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { bundle } from './build.mjs';
const sharp = createRequire('/home/games/node_modules/x.js')('sharp');
const [file, list, hash = 'q=high', w = 800, h = 450, dpr = 1, mobile = '', entry = 'demo/main.js'] = process.argv.slice(2);
const jobs = JSON.parse(list);
const built = await bundle(entry, 'multi', { minify: false });
const shots = [];
await withBrowser(async (browser) => {
  const context = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr, isMobile: !!mobile, hasTouch: !!mobile });
  await context.addInitScript(() => { window.__QA__ = true; window.__HOLD__ = true; });
  const page = await context.newPage();
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('ReadPixels')) console.log(m.text().slice(0, 1500)); });
  page.on('pageerror', (e) => console.log('PAGEERROR ' + e.message));
  const t = Date.now();
  await page.goto('file://' + built.path + '#' + hash, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.demo, null, { timeout: 40000, polling: 100 });
  console.log('started', Date.now() - t);
  for (const [name, js] of jobs) {
    if (Date.now() - t > 46000) { console.log('stopped before', name); break; }
    const { url, info } = await page.evaluate(async (js) => {
      const out = await new Function('demo', 'return (async () => {' + js + '})()')(demo);
      await new Promise((r) => setTimeout(r, demo.pause ?? 600));
      const { gfx } = demo.world;
      gfx.renderer.info.reset();
      const t = performance.now();
      demo.draw();
      const url = gfx.canvas.toDataURL('image/png');
      const { render } = gfx.renderer.info;
      return { url, info: { ms: Math.round(performance.now() - t), calls: render.calls, triangles: render.triangles, size: gfx.canvas.width + 'x' + gfx.canvas.height, level: demo.world.quality?.name, out } };
    }, js);
    shots.push({ name, data: Buffer.from(url.split(',')[1], 'base64') });
    console.log(name, Date.now() - t, JSON.stringify(info));
  }
}, { seconds: 58 }).catch((e) => console.log('ended:', e.message));
if (shots.length) {
  const meta = await sharp(shots[0].data).metadata();
  const W = Math.min(meta.width, shots.length === 1 ? 1600 : 900), H = Math.round((W * meta.height) / meta.width);
  const columns = W < H ? Math.min(4, shots.length) : Math.min(2, shots.length), rows = Math.ceil(shots.length / columns);
  const layers = [];
  for (const [i, { name, data }] of shots.entries()) {
    const left = (i % columns) * W, top = Math.floor(i / columns) * H;
    layers.push({ input: await sharp(data).resize(W, H).toBuffer(), left, top }, { input: Buffer.from('<svg width="200" height="24"><rect width="200" height="24" fill="#000a"/><text x="6" y="17" font-family="sans-serif" font-size="14" fill="#fff">' + name.replace(/[<&]/g, '') + '</text></svg>'), left, top });
  }
  await sharp({ create: { width: W * columns, height: H * rows, channels: 3, background: '#000' } }).composite(layers).png().toFile('out/' + file + '.png');
}
process.exit();
