import { openPlayer } from '../../../test-target.mjs';
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import assert from 'node:assert/strict';
export const dir = resolve(process.env.ROOFTAILS_TEST_DIR || tmpdir() + '/rooftails');
await mkdir(dir, { recursive: true });
export const browse = (scale = 1) =>
  chromium.launch({
    channel: 'chromium',
    args: [
      ...(scale === 1 ? [] : ['--force-device-scale-factor=' + scale]),
      '--enable-unsafe-swiftshader',
      '--use-angle=swiftshader',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
    ],
  });
export const picture = async (page, name) =>
  page.screenshot({ path: dir + '/' + name + '.jpg', quality: 92, timeout: 14000 });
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
  await page.addInitScript(() => {
    addEventListener('message', (e) => {
      if (e.data !== 'onvo:init' || !e.ports[0]) return;
      const test = (window.probe = {
        frames: 0,
        disconnects: 0,
        commands: 0,
        saves: 0,
        coats: 0,
        rejected: [],
        last: null,
        session: null,
      });
      e.ports[0].addEventListener('message', ({ data: m }) => {
        if (m.type === 'ack' && m.error) test.rejected.push(m.error);
        if (m.type === 'data' && m.payload.collection === 'coats') test.coats++;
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
          if (s.data?.[0] === 2) {
            test.saves = s.version;
            test.checkpoint = s.data;
          }
        }
        if (m.type === 'signal') {
          if (m.payload[0] === 2) {
            test.frames++;
            test.last = m.payload;
          }
          if (m.payload[0] === 1) {
            test.commands++;
            test.moved ||= !!m.payload[1] || !!m.payload[2];
          }
        }
      });
    });
  });
  const response = await openPlayer(page, url);
  if (!url.startsWith('file:')) assert.equal(response.status(), 200);
  await page.waitForSelector('#bar:not([hidden])');
  await game(page).locator('canvas').waitFor();
  return page;
}
export const probe = (page) =>
  game(page)
    .locator('canvas')
    .evaluate(() => window.probe);
export const waitText = (page, id, hasText) =>
  game(page)
    .locator('#' + id)
    .filter({ hasText })
    .waitFor();
export const check = async (page) => {
  const d = await probe(page);
  console.log('Game traffic', d?.frames, d?.commands, d?.saves, d?.coats, d?.rejected?.slice(-5));
  assert.ok(d.frames > 3 && d.commands > 0 && d.saves > 0 && d.coats > 0);
  assert.deepEqual(d.rejected, []);
  assert.equal(d.last[6].length, 2);
};
export async function describe(p) {
  const state = await game(p)
    .locator('canvas')
    .evaluate(
      () => ({
        role: document.querySelector('#role').innerText,
        guide: document.querySelector('#guide').innerText,
        clock: document.querySelector('#clock').innerText,
        tip: document.querySelector('#tip').innerText,
        session: window.probe?.session,
        rejects: window.probe?.rejected.slice(-3),
        rows: window.probe?.last?.[6]?.map((row) => [row[0].length, ...row.slice(1, 4)]),
      }),
      null,
      { timeout: 3500 },
    );
  console.log(state);
}
