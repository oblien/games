// node run.mjs entry.js [w] [h] : bundles the entry, opens it once, calls every function of window.shots and saves a picture for each.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
const req = createRequire('/home/games/node_modules/'), esbuild = req('esbuild'), here = path.dirname(new URL(import.meta.url).pathname), G = '/home/games/online/games/archery/';
const [entry, w = 1500, h = 900, only] = process.argv.slice(2), name = path.basename(entry, '.js'), out = '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/archery/';
await esbuild.build({ entryPoints: [path.resolve(here, entry)], bundle: true, format: 'iife', outfile: here + '/' + name + '.bundle.js', target: 'es2022', logLevel: 'error', alias: { '@game': G + 'src' }, nodePaths: ['/home/games/node_modules'], conditions: ['module', 'browser', 'import'] });
const mime = { '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.webp': 'image/webp', '.json': 'application/json', '.jpg': 'image/jpeg' };
const t0 = Date.now();
await withBrowser(async (browser) => {
  console.log('slot after', Date.now() - t0, 'ms'); const t1 = Date.now();
  const page = await browser.newPage({ viewport: { width: +w, height: +h } });
  page.on('console', (m) => console.log(m.type(), m.text().slice(0, 600)));
  page.on('pageerror', (e) => console.log('PAGEERROR', String(e.stack).slice(0, 900)));
  await page.route('**/*', (r) => { const p = decodeURIComponent(new URL(r.request().url()).pathname);
    if (p === '/') return r.fulfill({ contentType: 'text/html', body: `<!doctype html><style>*{margin:0}body{background:#cfe6f5}canvas{display:block}</style><body><script src="${name}.bundle.js"></script>` });
    const f = p.endsWith('.bundle.js') ? here + p : p.startsWith('/assets/') ? G + 'art/export/' + p.slice(8) : null;
    if (!f || !fs.existsSync(f)) { if (!p.includes('favicon')) console.log('404', p); return r.fulfill({ status: 404, body: '' }); }
    r.fulfill({ body: fs.readFileSync(f), contentType: mime[path.extname(f)] || 'application/octet-stream' }); });
  await page.goto('http://heroes.test/');
  await page.waitForFunction(() => window.shots, null, { timeout: 80000 });
  const names = await page.evaluate(() => Object.keys(window.shots));
  for (const n of names) { if (only && !only.split(',').includes(n)) continue; const t = Date.now(); const info = await page.evaluate(async (n) => { const r = await window.shots[n](); return typeof r === 'object' ? JSON.stringify(r) : r; }, n);
    const jpg = await page.evaluate(() => window.__jpg ?? document.querySelector('canvas').toDataURL('image/jpeg', 0.92)); fs.writeFileSync(out + name + '-' + n + '.jpg', Buffer.from(jpg.split(',')[1], 'base64')); console.log(n, Date.now() - t, 'ms', info ?? ''); }
  console.log('page total', Date.now() - t1, 'ms');
}, { seconds: 150, label: 'archery-heroes ' + name });
