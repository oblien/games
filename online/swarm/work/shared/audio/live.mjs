import { build } from 'esbuild';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { createServer } from 'node:http';
const min = process.argv.includes('--min');
const code = (await build({ entryPoints: ['live-page.js'], bundle: true, minify: min, target: 'es2022', format: 'iife', write: false })).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const server = createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end('<!doctype html><title>host</title><body></body>'); }).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const csp = {
  plain: '',
  html: `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; form-action 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob: data:; style-src 'unsafe-inline' blob: data:; connect-src blob: data:; img-src blob: data:; font-src blob: data:; media-src blob: data:; worker-src blob:">`,
  script: `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-abc'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'">`,
};
await withBrowser(async (browser) => {
  for (const [name, policy] of Object.entries(csp)) { if (process.argv[2] !== '--min' && process.argv[2] && process.argv[2] !== name) continue;
    const page = await browser.newPage();
    const logs = [];
    page.on('console', (m) => logs.push(m.type() + ': ' + m.text().slice(0, 200)));
    page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
    await page.goto('http://127.0.0.1:' + server.address().port);
    const doc = '<!doctype html><meta charset="utf-8">' + policy + '<body style="margin:0;height:300px;background:#246"><script nonce="abc">' + code + '</script>';
    await page.evaluate((d) => { const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts allow-pointer-lock'); f.setAttribute('allow', "microphone 'none'; camera 'none'; display-capture 'none'; fullscreen 'none'"); f.style = 'width:400px;height:300px'; f.srcdoc = d; document.body.append(f); }, doc);
    await page.waitForTimeout(400);
    const frame = page.frames()[1];
    await page.waitForTimeout(300);
    await page.mouse.click(100, 100);
    await page.waitForTimeout(300);
    const before = await frame.evaluate(() => ({ ...window.before, active: window.beforeActive }));
    const r = await frame.evaluate(() => window.report());
    console.log('==', name, 'before gesture', JSON.stringify(before));
    console.log(JSON.stringify(r, null, 0));
    console.log(logs.length ? logs.join('\n') : 'console clean');
    await page.close();
  }
}, { seconds: 58, args: ['--autoplay-policy=document-user-activation-required'] });
server.close();
