import { openPlayer } from '../../../test-target.mjs';
import { unpack } from '../src/frames.js';
import { route, distance, nearStation } from '../src/deck.js';
import { approachPoint } from '../src/layout.js';
import sharp from 'sharp';
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
export const dir = resolve(process.env.NIGHTFALL_TEST_DIR || tmpdir() + '/nightfall');
await mkdir(dir, { recursive: true });
export const browse = (scale = 1) =>
  chromium.launch({
    channel: 'chromium',
    args: [
      ...(process.env.NIGHTFALL_SOFTWARE ? ['--disable-accelerated-2d-canvas'] : []),
      ...(scale === 1 ? [] : ['--force-device-scale-factor=' + scale]),
      '--enable-unsafe-swiftshader',
      '--use-angle=swiftshader',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
    ],
  });
const capture = new WeakMap();
export async function picture(page, name) {
  // Avoid Playwright's temporary viewport override during high-DPI captures.
  // Chromium otherwise routes the next mobile tap to the iframe's parent.
  if (!capture.has(page)) capture.set(page, await page.context().newCDPSession(page));
  const { data } = await capture.get(page).send('Page.captureScreenshot', {
    format: 'jpeg',
    quality: 92,
    fromSurface: true,
    captureBeyondViewport: false,
  });
  const buffer = Buffer.from(data, 'base64');
  await writeFile(dir + '/' + name + '.jpg', buffer);
  if (name === 'reef-lobby' || name.startsWith('movement-')) {
    // A draw call alone does not prove that the browser composited the canvas.
    const {
      data: pixels,
      info: { width, height },
    } = await sharp(buffer).raw().toBuffer({ resolveWithObject: true });
    let hits = 0;
    for (let y = Math.floor(height * 0.38); y < height * 0.62; y += 5)
      for (let x = Math.floor(width * 0.34); x < width * 0.66; x += 5) {
        const off = (y * width + x) * 3;
        if (pixels[off] > 40 || pixels[off + 1] > 92 || pixels[off + 2] > 125) hits++;
      }
    assert.ok(hits > 20, 'Missing lab in ' + name);
  }
  await page.waitForTimeout(110);
}
export const errors = [];
export const game = (page) => page.frameLocator('#game');
export async function visit(browser, url, mobile = false, deviceScaleFactor = 1) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 984, height: 622 },
    isMobile: mobile,
    hasTouch: mobile,
    deviceScaleFactor,
  });
  page.setDefaultTimeout(22000);
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message.slice(0, 160));
  });
  page.on('console', (e) => {
    if (e.type() === 'error') console.error(e.text().slice(-188));
  });
  // Observe the gameplay bridge without sending commands or altering the simulation.
  await page.addInitScript({ content: 'window.unpackProbe=' + unpack.toString() });
  await page.addInitScript(() => {
    addEventListener('message', (e) => {
      if (e.data !== 'onvo:init' || !e.ports[0]) return;
      const test = (window.probe = {
        frames: 0,
        disconnects: 0,
        active: true,
        history: [],
        rejected: [],
        last: null,
        session: null,
      });
      function log(label) {
        test.history.push(label);
        if (test.history.length > 14) test.history.shift();
      }
      for (const type of ['pointerdown', 'click', 'blur', 'resize'])
        addEventListener(type, (ev) => {
          const el = ev.target?.closest?.('button') ?? ev.target;
          log(type + ' ' + (el.id || el.getAttribute?.('aria-label') || el.tagName || ''));
        });
      e.ports[0].addEventListener('message', ({ data: m }) => {
        if (m.type === 'focus') {
          test.active = m.active;
          log('focus ' + m.active);
        }
        if (m.type === 'ack' && m.error) test.rejected.push(m.error);

        if (m.type === 'view' && m.payload.online) {
          const s = m.payload;
          if (!s.connected && test.session?.connected) test.disconnects++;
          test.session = {
            host: s.host === s.self,
            count: s.seats.length,
            connected: s.connected,
            seat: s.self,
            room: s.roomId,
          };
        }
        if (m.type === 'event' && m.from === '@rules') {
          test.frames++;
          test.bytes = (test.bytes || 0) + JSON.stringify(m.payload).length;
          if (m.payload.motion) test.compact = (test.compact || 0) + 1;
          test.last = window.unpackProbe(test.last, m.payload);
        }
      });
    });
  });
  const response = await openPlayer(page, url);
  if (!url.startsWith('file:')) assert.equal(response.status(), 200);
  await page.waitForSelector('#bar:not([hidden])');
  await game(page).locator('#world').waitFor();
  await game(page).locator('#hud[data-loaded]').waitFor({ state: 'attached' });
  await game(page)
    .locator('#world')
    .evaluate(async () => {
      for (let i = 0; i < 2; i++) await new Promise((r) => requestAnimationFrame(r));
    });
  return page;
}
export const probe = (page) =>
  game(page)
    .locator('#world')
    .evaluate(() => window.probe);
// Nothing in the game walks for the player, so walk as a person does: drag the floating
// stick, corner by corner, until close to the station.
export async function stroll(page, i, near = 2.5, ms = 24000) {
  const { width, height } = page.viewportSize(),
    x = width / 2,
    y = height * 0.6,
    stop = Date.now() + ms;
  let down = false,
    was = null,
    since = 0,
    side = 1,
    dodge = 0;
  const lift = async () => {
    if (down) await page.mouse.up();
    down = false;
  };
  try {
    while (Date.now() < stop) {
      const s = (await probe(page)).last,
        p = s.players[s.me],
        goal = approachPoint(p.i, i);
      if (distance(p, goal) <= near) {
        await lift();
        await page.waitForTimeout(320);
        const { last } = await probe(page);
        if (!last.players[last.me].move && nearStation(last.players[last.me]) === i) return last;
        continue;
      }
      const to = route(p, goal.x, goal.y).find((q) => distance(p, q) > 2) ?? goal,
        far = distance(p, to),
        now = Date.now();
      let u = (to.x - p.x) / far,
        v = (to.y - p.y) / far;
      // Caught on a door frame: step aside for a moment, first one way, then the other.
      if (!was || distance(p, was) > 0.6) {
        was = p;
        since = now;
      } else if (now - since > 600) {
        side = -side;
        dodge = now + 250;
        since = dodge;
      }
      if (now < dodge) [u, v] = [v * side, -u * side];
      if (!down) {
        await page.mouse.move(x, y);
        await page.mouse.down();
        down = true;
      }
      await page.mouse.move(x + u * 60, y + v * 60);
      await page.waitForTimeout(25);
    }
  } finally {
    await lift();
  }
  const { last } = await probe(page);
  throw Error('Could not walk to station ' + i + ' from ' + JSON.stringify(last.players[last.me]));
}
export const waitText = (page, id, hasText) =>
  game(page)
    .locator('#' + id)
    .filter({ hasText })
    .waitFor();
export async function describe(p) {
  console.log(
    await game(p)
      .locator('#world')
      .evaluate(
        () => ({
          screen: document.body.innerText.slice(0, 320),
          history: window.probe.history,
          errors: window.probe.rejected.slice(-2),
        }),
        null,
        { timeout: 3500 },
      ),
  );
}
// The parent closes the ONVO sheet before the sandbox processes the focus
// message. Exercise resumed gameplay after that message reaches the frame.
export async function resume(p, mobile = false) {
  if (mobile) await p.tap('#resume');
  else await p.click('#resume');
  await game(p)
    .locator('#world')
    .evaluate(async () => {
      const before = performance.now();
      while (window.probe?.active === false && performance.now() - before < 5000)
        await new Promise((r) => requestAnimationFrame(r));
      if (window.probe?.active === false) throw Error('Frame did not resume');
      for (let i = 0; i < 2; i++) await new Promise((r) => requestAnimationFrame(r));
    });
}
