import { gameFolder } from './library.mjs';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, realpath, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
export const root = fileURLToPath(new URL('../', import.meta.url));
export const games = JSON.parse(await readFile(resolve(root, 'catalog.json'), 'utf8'));
const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  mjs: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  json: 'application/json',
  webmanifest: 'application/manifest+json',
  wasm: 'application/wasm',
  svg: 'image/svg+xml',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  avif: 'image/avif',
  png: 'image/png',
  gif: 'image/gif',
  ico: 'image/x-icon',
  wav: 'audio/wav',
  mp3: 'audio/mpeg',
  ogg: 'audio/ogg',
  mp4: 'video/mp4',
  webm: 'video/webm',
  woff2: 'font/woff2',
  woff: 'font/woff',
  ttf: 'font/ttf',
  glb: 'model/gltf-binary',
  gltf: 'model/gltf+json',
  gz: 'application/gzip',
};
const policy =
  "default-src 'self' data: blob:; connect-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; worker-src 'self' blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'none'";
export async function serve(id, onMiss = console.warn) {
  if (!Object.hasOwn(games, id)) throw Error('Unknown game ' + id);
  return serveDirectory(resolve(root, 'games', gameFolder(id, games[id])), onMiss, id === 'bicycle-kicks');
}

async function serveDirectory(folder, onMiss, isolate = false) {
  const dir = await realpath(folder);
  let origin;
  const server = createServer(async (req, res) => {
    const fail = (code) => {
      if (!res.headersSent) res.writeHead(code);
      res.end();
    };
    if (
      'http://' + req.headers.host !== origin ||
      (req.headers.origin && req.headers.origin !== origin && req.headers.origin !== 'null') ||
      req.headers['sec-fetch-site'] === 'cross-site'
    )
      return fail(403);
    if (!['GET', 'HEAD'].includes(req.method)) return fail(405);
    let path;
    try {
      path = decodeURIComponent(new URL(req.url, origin).pathname);
      if (path.endsWith('/')) path += 'index.html';
      if (path.split('/').some((s) => s.startsWith('.')) || path.endsWith('.command')) return fail(403);
      const file = await realpath(resolve(dir, '.' + path));
      if (!file.startsWith(dir + sep)) return fail(403);
      const info = await stat(file);
      if (!info.isFile()) return fail(404);
      const size = info.size;
      const ext = extname(file).slice(1).toLowerCase();
      const headers = {
        'content-security-policy': policy,
        'cache-control': 'no-store',
        'referrer-policy': 'no-referrer',
        'accept-ranges': 'bytes',
        'content-type': types[ext] || 'application/octet-stream',
        'x-dns-prefetch-control': 'off',
      };
      if (isolate) {
        headers['cross-origin-opener-policy'] = 'same-origin';
        headers['cross-origin-embedder-policy'] = 'require-corp';
      }
      let start = 0,
        end = size - 1;
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (range) {
        if (range[1]) {
          start = Number(range[1]);
          if (range[2]) end = Math.min(end, Number(range[2]));
        } else start = Math.max(0, size - Number(range[2]));
        if (start > end) {
          res.setHeader('content-range', 'bytes */' + size);
          return fail(416);
        }
        headers['content-range'] = 'bytes ' + start + '-' + end + '/' + size;
      }
      headers['content-length'] = end - start + 1;
      res.writeHead(range ? 206 : 200, headers);
      if (!size || req.method === 'HEAD') return res.end();
      await pipeline(createReadStream(file, { start, end }), res);
    } catch (e) {
      if (res.headersSent) return res.destroy();
      if (path === '/favicon.ico') return fail(204);
      onMiss(path || 'invalid URL');
      fail(404);
    }
  });
  await new Promise((ok, no) => server.once('error', no).listen(0, '127.0.0.1', ok));
  origin = 'http://127.0.0.1:' + server.address().port;
  return {
    origin,
    close() {
      server.close();
      server.closeAllConnections();
    },
  };
}

export async function offline(browser, id, onMiss = console.warn, viewport = { width: 1440, height: 900 }) {
  return offlineSite(browser, await serve(id, onMiss), onMiss, viewport);
}

export async function offlineAtlas(browser, onMiss = console.warn, viewport = null) {
  const site = await serveDirectory(resolve(root, 'maps/lotrproject'), onMiss);
  return offlineSite(browser, site, onMiss, viewport);
}

async function offlineSite(browser, site, onMiss, viewport) {
  const context = await browser.newContext({
    offline: true,
    serviceWorkers: 'block',
    acceptDownloads: false,
    viewport,
  });
  context.once('close', () => site.close());
  await context.routeWebSocket('**/*', (ws) => {
    onMiss('Socket blocked');
    ws.close().catch(() => {});
  });
  await context.route('**/*', async (route) => {
    const req = route.request();
    const u = new URL(req.url());
    try {
      if (u.origin !== site.origin || !['GET', 'HEAD'].includes(req.method())) {
        onMiss('Blocked ' + req.method() + ' ' + u.origin + u.pathname);
        return await route.abort('internetdisconnected');
      }
      // Only the dedicated loopback server can be contacted by the player.
      const headers = {};
      if (req.headers().range) headers.range = req.headers().range;
      const response = await fetch(u, { headers, method: req.method(), redirect: 'error' });
      const returned = Object.fromEntries(response.headers);
      for (const key of ['connection', 'content-length', 'transfer-encoding', 'keep-alive', 'date'])
        delete returned[key];
      await route.fulfill({
        status: response.status,
        headers: returned,
        body: Buffer.from(await response.arrayBuffer()),
      });
    } catch (e) {
      if (!/closed|disposed|canceled/i.test(e.message)) onMiss(e.message);
      await route.abort().catch(() => {});
    }
  });
  return { context, origin: site.origin };
}
