// node stage-run.mjs [--phone] [--size 1280x720] [--only a,b] [--tag x] : the real view (castle, light, post) with made-up ViewStates. One picture per scene of stage.js
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
const req = createRequire('/home/games/node_modules/'), esbuild = req('esbuild'), here = path.dirname(new URL(import.meta.url).pathname), G = '/home/games/online/games/archery/';
const argv = process.argv.slice(2), opt = (n, d) => (argv.includes('--' + n) ? argv[argv.indexOf('--' + n) + 1] : d);
const phone = argv.includes('--phone'), [w, h] = opt('size', phone ? '844x390' : '960x540').split('x').map(Number), only = opt('only')?.split(','), tag = opt('tag', phone ? 'phone-' : ''), entry = opt('entry', 'stage.js'), out = '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/archery/';
await esbuild.build({ entryPoints: [here + '/' + entry], bundle: true, format: 'iife', outfile: here + '/stage.bundle.js', target: 'es2022', logLevel: 'error', alias: { '@game': G + 'src', '@shared': '/home/games/online/shared' }, nodePaths: ['/home/games/node_modules'], conditions: ['module', 'browser', 'import'] });
const mime = { '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.webp': 'image/webp', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const site = G + 'dist-heroes/dist/site', t0 = Date.now();
await withBrowser(async (browser) => {
  console.log('slot after', Date.now() - t0, 'ms'); const t1 = Date.now();
  const context = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: phone, isMobile: phone, deviceScaleFactor: phone ? 2 : 1 }), page = await context.newPage();
  page.on('console', (m) => { const t = m.text(); if (!/GPU stall|GL Driver/.test(t)) console.log(m.type(), t.slice(0, 700)); });
  page.on('pageerror', (e) => console.log('PAGEERROR', String(e.stack).slice(0, 900)));
  await page.route('**/*', (r) => { const p = decodeURIComponent(new URL(r.request().url()).pathname);
    if (p === '/') return r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta name=viewport content="width=device-width"><style>*{margin:0}body{background:#cfe6f5;overflow:hidden}#root{position:absolute;inset:0}</style><body><div id=root></div><script src="stage.bundle.js"></script>` });
    let f = p.endsWith('.bundle.js') ? here + p : p.startsWith('/assets/heroes/') ? G + 'art/export' + p.slice(7) : site + p;
    if (!fs.existsSync(f)) { if (!p.includes('favicon')) console.log('404', p); return r.fulfill({ status: 404, body: '' }); }
    r.fulfill({ body: fs.readFileSync(f), contentType: mime[path.extname(f)] || 'application/octet-stream' }); });
  await page.goto('http://heroes.test/');
  await page.waitForFunction(() => window.shots, null, { timeout: 80000 });
  const names = (await page.evaluate(() => Object.keys(window.shots))).filter((n) => !only || only.includes(n));
  for (const n of names) { const t = Date.now(); const info = await page.evaluate(async (n) => { const r = await window.shots[n](); return typeof r === 'object' ? JSON.stringify(r) : r; }, n);
    const jpg = await page.evaluate(() => window.__jpg); fs.writeFileSync(out + 'stage-' + tag + n + '.jpg', Buffer.from(jpg.split(',')[1], 'base64')); console.log(n, Date.now() - t, 'ms', info ?? ''); }
  console.log('page total', Date.now() - t1, 'ms');
}, { seconds: +opt('seconds', 170), label: 'archery-heroes stage ' + (only ?? '') });
