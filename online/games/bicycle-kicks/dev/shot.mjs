// Bundles a dev page and takes a picture of it through the shared browser queue.
//   node dev/shot.mjs <out.jpg> [query] [WxH] [page=still]
import { existsSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { build } from 'esbuild';
import { withBrowser } from '../../../testkit/browser.mjs';
import { extract } from '../tools/extract.mjs';

const dir = join(import.meta.dirname, '..'), [out, query = '', size = '960x600', page = 'still'] = process.argv.slice(2), [width, height] = size.split('x').map(Number);
const assets = await extract();
const js = (await build({ absWorkingDir: dir, entryPoints: ['dev/' + page + '.js'], bundle: true, write: false, format: 'esm', target: 'es2022', nodePaths: [join(dir, '../../../node_modules')], loader: { '.css': 'text' }, logLevel: 'error' })).outputFiles[0].text;
const types = { '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
await withBrowser(async (browser) => {
  const p = await (await browser.newContext({ viewport: { width, height } })).newPage();
  p.on('console', (m) => console.log('[page]', m.text().slice(0, 1800)));
  p.on('pageerror', (e) => console.log('[error]', String(e.stack ?? e).slice(0, 900)));
  await p.route('**/*', (r) => {
    const { pathname } = new URL(r.request().url());
    if (pathname === '/') return r.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8"><style>html,body{margin:0;height:100%;overflow:hidden;background:#fef7dd}</style><body><script type="module" src="/main.js"></script></body>' });
    if (pathname === '/main.js') return r.fulfill({ contentType: 'text/javascript', body: js });
    for (const file of [join(assets, pathname.replace('/assets/', '')), join(dir, 'art/export', pathname.replace('/assets/x/', ''))]) if (existsSync(file)) return r.fulfill({ contentType: types[extname(file)] ?? 'application/octet-stream', body: readFileSync(file) });
    return r.fulfill({ status: 404, body: '' });
  });
  await p.goto('http://bk.local/?' + query);
  await p.waitForFunction(() => window.done, null, { timeout: 200000 }).catch((e) => console.log('timeout ' + String(e).slice(0, 80)));
  await p.screenshot({ path: out, type: 'jpeg', quality: 90, timeout: 90000 });
}, { seconds: 240, label: 'bicycle-kicks/' + page });
