// node shot.mjs name 'js that returns' [name 'js' ...]: every picture in one browser run
import { build } from '/home/games/node_modules/esbuild/lib/main.js';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import fs from 'node:fs';
const W = '/tmp/claude-0/s/473610495019/scratchpad/work/rainbow-mower/actors/', OUT = '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/rainbow-mower/actors/';
const entry = process.env.ENTRY ?? 'show.js';
await build({ entryPoints: [W + entry], bundle: true, format: 'esm', outfile: W + 'out/' + entry, nodePaths: ['/home/games/node_modules'], logLevel: 'error', define: { __VARIANT__: '""', __FORMAT__: '"html"' } });
fs.writeFileSync(W + 'out/index.html', '<!doctype html><meta charset=utf8><style>@font-face{font-family:"Lilita One";src:url(lilita.woff2)}body{margin:0;background:#333;overflow:hidden}</style><body><script type=module src=' + entry + '></script>');
fs.copyFileSync('/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/rainbow-mower/assets/lilita-one-latin-400-normal-87r-Z-Re.woff2', W + 'out/lilita.woff2');
const mime = { html: 'text/html', js: 'text/javascript', woff2: 'font/woff2' };
await withBrowser(async (b) => {
  const page = await b.newPage({ viewport: { width: +(process.env.VW ?? 1500), height: +(process.env.VH ?? 900) }, deviceScaleFactor: +(process.env.DPR ?? 1) });
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.type() + ': ' + m.text().slice(0, 600)));
  page.on('pageerror', (e) => console.log('pageerror: ' + e.message.slice(0, 600) + '\n' + (e.stack ?? '').slice(0, 500)));
  await page.route('**/*', (r) => { const f = W + 'out/' + (new URL(r.request().url()).pathname.slice(1) || 'index.html'); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: mime[f.split('.').pop()] ?? 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' }); });
  await page.goto('http://show.test/');
  await page.waitForFunction('window.ready', null, { timeout: 30000 });
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i += 2) {
    const t = Date.now(), r = await page.evaluate(args[i + 1]);
    const el = await page.$('canvas');
    await el.screenshot({ path: OUT + args[i] + '.jpg', type: 'jpeg', quality: 90, timeout: 60000 });
    console.log(args[i], JSON.stringify(r), Date.now() - t + ' ms');
  }
}, { seconds: 100, label: 'rainbow-mower actors showroom' });
