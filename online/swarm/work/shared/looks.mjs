// node looks.mjs "day,golden,..." [hash] [w] [h] -> out/looks.png contact sheet from one page
import { createRequire } from 'node:module';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { bundle } from './build.mjs';
const sharp = createRequire('/home/games/node_modules/x.js')('sharp');
const names = process.argv[2].split(',');
const [hash = 'q=high', w = 640, h = 360, file = 'looks'] = process.argv.slice(3);
const built = await bundle('demo/main.js', 'looks', { minify: false });
const shots = [];
await withBrowser(async (browser) => {
  const context = await browser.newContext({ viewport: { width: +w, height: +h } });
  await context.addInitScript(() => { window.__QA__ = true; window.__HOLD__ = true; });
  const page = await context.newPage();
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('ReadPixels')) console.log(m.text().slice(0, 900)); });
  page.on('pageerror', (e) => console.log('PAGEERROR ' + e.message));
  const t = Date.now();
  await page.goto('file://' + built.path + '#' + hash, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.demo, null, { timeout: 40000, polling: 100 });
  console.log('started', Date.now() - t);
  for (const name of names) {
    if (Date.now() - t > 47000) { console.log('stopped before', name); break; }
    const url = await page.evaluate(async (name) => { demo.world.setLook(name); await new Promise((r) => setTimeout(r, 250)); demo.draw(); return demo.world.gfx.canvas.toDataURL('image/jpeg', 0.92); }, name);
    shots.push({ name, data: Buffer.from(url.split(',')[1], 'base64') });
    console.log(name, Date.now() - t);
  }
}, { seconds: 58 }).catch((e) => console.log('ended:', e.message));
const columns = shots.length > 4 ? 3 : 2, W = +w, H = +h;
const rows = Math.ceil(shots.length / columns);
const layers = shots.flatMap(({ name, data }, i) => { const left = (i % columns) * W, top = Math.floor(i / columns) * H; return [{ input: data, left, top }, { input: Buffer.from('<svg width="160" height="24"><rect width="160" height="24" fill="#000a"/><text x="6" y="17" font-family="sans-serif" font-size="14" fill="#fff">' + name + '</text></svg>'), left, top }]; });
await sharp({ create: { width: W * columns, height: H * rows, channels: 3, background: '#000' } }).composite(layers).png().toFile('out/' + file + '.png');
process.exit();
