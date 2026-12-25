// Pictures of the valley without a room, for everybody who draws. One browser slot, all sizes in one go:
//   node dev/shot.mjs --name forest --map 2 --side 4 --skip 90 --size 1280x720,390x844 --flip 0 [--mode campaign] [--zoom 1.8] [--run "battle.spawn..."]
// Writes out/<name>-<size>.jpg and prints draw calls, triangles and page errors. WebGL runs in software: judge calls and triangles, never frame rates.
import http from 'node:http';
import { mkdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { build } from 'esbuild';
import { withBrowser } from '../../../testkit/browser.mjs';

const { values: v } = parseArgs({ options: { name: { type: 'string', default: 'shot' }, map: { type: 'string', default: '0' }, side: { type: 'string', default: '4' }, skip: { type: 'string', default: '60' }, seed: { type: 'string', default: '1' }, mode: { type: 'string', default: 'feud' }, size: { type: 'string', default: '1280x720' }, flip: { type: 'string', default: '0' }, zoom: { type: 'string' }, x: { type: 'string' }, y: { type: 'string' }, run: { type: 'string' } } });
const dir = new URL('..', import.meta.url).pathname;
const code = (await build({ absWorkingDir: dir, entryPoints: ['dev/preview.js'], bundle: true, write: false, format: 'iife', target: 'es2022', nodePaths: [new URL('../../../../node_modules', import.meta.url).pathname], logLevel: 'warning' })).outputFiles[0].text;
const server = http.createServer((q, r) => {
  r.setHeader('content-type', q.url === '/p.js' ? 'text/javascript' : 'text/html');
  r.end(q.url === '/p.js' ? code : '<!doctype html><body style="margin:0;background:#123"><script src="/p.js"></script>');
}).listen(0, '127.0.0.1');
await new Promise((done) => server.once('listening', done));
mkdirSync(dir + 'out', { recursive: true });
await withBrowser(async (browser) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } }), errors = [];
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 300)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 300)));
  // draw calls are real only while a picture is taken, and the renderer must not notice the software GPU
  await page.addInitScript(() => {
    window.__real = false;
    const P = WebGL2RenderingContext.prototype;
    for (const n of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'clear']) {
      const f = P[n];
      P[n] = function (...a) {
        if (window.__real) return f.apply(this, a);
      };
    }
    const g = P.getParameter;
    P.getParameter = function (q) {
      return q === 0x9246 ? 'ANGLE (Test GPU)' : g.call(this, q);
    };
  });
  await page.goto('http://127.0.0.1:' + server.address().port + '/');
  await page.waitForFunction(() => window.ready, null, { timeout: 60000 });
  for (const size of v.size.split(',')) {
    const [w, h] = size.split('x').map(Number), o = { w, h, map: +v.map, side: +v.side, skip: +v.skip, seed: +v.seed, mode: v.mode, flip: v.flip === '1', zoom: v.zoom ? +v.zoom : 0, x: +(v.x ?? 0), y: +(v.y ?? 0), run: v.run };
    const built = await page.evaluate((a) => window.open3d(a), o), r = await page.evaluate((a) => window.picture(a), o);
    writeFileSync(dir + 'out/' + v.name + '-' + size + '.jpg', Buffer.from(r.url.split(',')[1], 'base64'));
    delete r.url;
    console.log(v.name, size, JSON.stringify({ ...r, landMs: built }));
  }
  console.log(errors.length ? 'ERRORS ' + JSON.stringify(errors) : 'no page errors');
}, { seconds: 150, label: 'odbrana-3d/shot' }).finally(() => server.close());
