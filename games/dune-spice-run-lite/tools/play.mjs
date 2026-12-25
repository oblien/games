// Starts the game: a small server for this folder, and a window of its own in Chrome or Edge. Play.cmd runs this.
//   node tools/play.mjs             start and open the game
//   node tools/play.mjs --no-open   only start the server
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const folder = resolve(fileURLToPath(new URL('..', import.meta.url))), firstPort = 4517, name = 'dune-spice-run-lite';
const types = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8',
  json: 'application/json', glb: 'model/gltf-binary', webp: 'image/webp', png: 'image/png', mp3: 'audio/mpeg'
};

function open(address) {
  const { ProgramFiles: a = '', 'ProgramFiles(x86)': b = '', LOCALAPPDATA: c = '' } = process.env;
  const found = [
    ...[a, b, c].map(place => place + '/Google/Chrome/Application/chrome.exe'), ...[b, a].map(place => place + '/Microsoft/Edge/Application/msedge.exe'),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  ].find(existsSync);
  const [program, options] = found ? [found, ['--app=' + address, '--start-maximized']]
    : process.platform === 'win32' ? ['explorer.exe', [address]] : [process.platform === 'darwin' ? 'open' : 'xdg-open', [address]];
  spawn(program, options, { detached: true, stdio: 'ignore' }).on('error', () => console.log('  Open this address in your browser: ' + address)).unref();
}

// Only this computer can reach the server, and only files of the game are given out. Files are read again every time, so an edit shows after a reload.
async function answer(request, response) {
  const end = code => response.writeHead(code).end();
  if (!/^(127\.0\.0\.1|localhost):\d+$/.test(request.headers.host || '')) return end(403);
  if (request.method !== 'GET' && request.method !== 'HEAD') return end(405);
  try {
    let path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (path === '/') path = '/index.html';
    const file = resolve(folder, '.' + path);
    if (!file.startsWith(folder + sep) || path.includes('/.')) return end(403);
    const body = await readFile(file);
    response.writeHead(200, { 'content-type': types[extname(file).slice(1).toLowerCase()] || 'application/octet-stream', 'content-length': body.length, 'cache-control': 'no-store', 'x-game': name });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch { end(404); }
}

const listen = port => new Promise((ok, no) => { const server = createServer(answer); server.once('error', no); server.listen(port, '127.0.0.1', () => ok(server)); });
const running = address => fetch(address, { method: 'HEAD', signal: AbortSignal.timeout(1500) }).then(r => r.headers.get('x-game') === name, () => false);

const show = !process.argv.includes('--no-open');
for (let port = firstPort; ; port++) {
  const address = `http://127.0.0.1:${port}/`;
  try { await listen(port); } catch (error) {
    if (error.code !== 'EADDRINUSE' || port > firstPort + 20) throw error;
    if (!await running(address)) continue; // Another program uses this port. Try the next one.
    console.log('\n  The game is already running. Opening another window.\n'); if (show) open(address);
    break;
  }
  console.log(`\n  DUNE SPICE RUN LITE\n\n  The game opens in a window of its own: ${address}\n  Keep this black window open while you play. Close it when you are done.\n`);
  if (show) open(address);
  break;
}
