// Opens the demo inside a frame that has the same sandbox and content security policy as the ONVO player.
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import sharp from 'sharp';
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
export { withBrowser };
const here = '/tmp/claude-0/s/473610495019/scratchpad/work/shared/input';
export const bundle = async (entry = here + '/demo.js', extra = {}) =>
  (await build({ entryPoints: [entry], bundle: true, write: false, format: 'iife', globalName: 'OnvoGame', target: 'es2022', nodePaths: ['/home/games/node_modules'], ...extra })).outputFiles[0].text;
const shots = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/screenshots/';
export const picture = async (name, w = 1200) => 'data:image/jpeg;base64,' + (await sharp(name.startsWith('/') ? name : shots + name).resize({ width: w }).jpeg({ quality: 80 }).toBuffer()).toString('base64');
const csp = {
  script: "default-src 'none'; script-src 'nonce-k'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'",
  html: "default-src 'none'; base-uri 'none'; form-action 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob: data:; style-src 'unsafe-inline' blob: data:; connect-src blob: data:; img-src blob: data:; font-src blob: data:; media-src blob: data:; worker-src blob:",
};
let code;
export async function open(browser, { width = 844, height = 390, scale = 2, touch = true, mobile = touch, setup = 'action', extra, picture, lock = true, mode = 'script', insets, before = '', code: own } = {}) {
  code ??= await bundle();
  const program = own || code;
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: mobile, deviceScaleFactor: scale });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text());
  });
  await page.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body style="margin:0;background:#000"><iframe id=game style="position:fixed;inset:0;width:100%;height:100%;border:0"></iframe>');
  const doc = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no"><meta http-equiv="Content-Security-Policy" content="${csp[mode]}"><body style="margin:0;overflow:hidden"><script nonce="k">window.OPTIONS=${JSON.stringify({ setup, extra, picture })};${before}\n${program}\n;OnvoGame.mount(document.body);window.READY=1;</script>`;
  await page.evaluate(
    ([doc, sandbox]) =>
      new Promise((done) => {
        const f = document.getElementById('game');
        f.setAttribute('sandbox', sandbox);
        f.onload = () => done();
        f.srcdoc = doc;
      }),
    [doc.replace(/<\/script(?!>$)/g, (m, i) => (i === doc.lastIndexOf('</script') ? m : '<\\/script')), 'allow-scripts' + (lock ? ' allow-pointer-lock' : '')],
  );
  const frame = page.frames().find((f) => f.parentFrame());
  await frame.waitForFunction(() => window.READY && window.T.frames > 1);
  if (insets) await frame.evaluate((i) => T.input.viewport({ width: innerWidth, height: innerHeight, insets: i, layout: 'immersive' }), insets);
  const cdp = await context.newCDPSession(page);
  const touches = new Map();
  const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...touches.values()] });
  const t = {
    page, frame, errors, context, cdp,
    ev: (fn, arg) => frame.evaluate(fn, arg),
    async down(id, x, y) { touches.set(id, { id, x, y, radiusX: 8, radiusY: 8, force: 1 }); await send('touchStart'); },
    async move(...list) { for (const [id, x, y] of list) Object.assign(touches.get(id), { x, y }); await send('touchMove'); },
    // Chromium lifts the points that are listed in a touchEnd, and everything when the list is empty.
    async up(...ids) { const lifted = ids.map((id) => touches.get(id)).filter(Boolean); for (const id of ids) touches.delete(id); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: touches.size ? lifted : [] }); },
    async cancel() { touches.clear(); await send('touchCancel'); },
    frames: (n = 2) => frame.evaluate((n) => new Promise((r) => { const s = () => (n-- > 0 ? requestAnimationFrame(s) : r()); s(); }), n),
    state: async () => { await t.frames(3); return frame.evaluate(() => JSON.parse(JSON.stringify({ last: T.last, count: T.count, sums: T.sums, log: T.log, aims: T.aims, device: T.input.device, on: T.hud.firstElementChild.classList.contains('on') }))); },
    reset: () => frame.evaluate(() => { T.log.length = T.aims.length = 0; T.count = {}; T.sums = { dx: 0, dy: 0, px: 0, py: 0, wheel: 0, zoom: 1 }; T.max = 0; }),
    async spot(action) { return frame.evaluate((a) => { const r = T.hud.firstElementChild.shadowRoot.querySelector(`[data-action="${a}"]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width]; }, action); },
    shot: (name) => page.screenshot({ path: here + '/' + name + (name.includes('.') ? '' : '.png') }),
    close: () => context.close(),
  };
  return t;
}

// The headless shell grants a pointer lock and then stops delivering the mouse. The full browser behaves like a real one.
import { acquire } from '/home/games/online/testkit/slots.mjs';
import { flags } from '/home/games/online/testkit/browser.mjs';
import { chromium } from 'playwright';
export async function withChrome(fn, { seconds = 58 } = {}) {
  const release = await acquire('shared/input lock');
  const browser = await chromium.launch({ channel: 'chromium', args: flags });
  const timer = setTimeout(() => { console.error('time limit'); browser.close(); process.exitCode = 1; }, seconds * 1000);
  try { return await fn(browser); } finally { clearTimeout(timer); await browser.close().catch(() => {}); release(); }
}
