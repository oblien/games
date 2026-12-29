import { choose, openPlayer, previewOrigin } from '../../../test-target.mjs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { join } from 'node:path';

const local = 'http://127.0.0.1:' + Number(process.env.ONVO_DEV_WEB_PORT || 39805);
const preview = previewOrigin;
const web = preview || local;
const forwarded = preview || local.replace('127.0.0.1', 'localhost');
const path = '/game/mosslight';
if (!preview) {
  const api = 'http://127.0.0.1:' + Number(process.env.ONVO_DEV_API_PORT || 39806);
  assert.deepEqual(await (await fetch(api + '/__local/stack', { redirect: 'error' })).json(), {
    app: 'onvo-local',
    web,
  });
}
assert.equal((await fetch(web + path + '/not-an-asset')).status, 404);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
const errors = [],
  sockets = [],
  requests = [],
  motion = [],
  receivedPoses = [],
  pages = [];
let binaryFrames = 0;
const frame = (page) => page.frameLocator('#game');
async function open(origin, suffix = '', mobile = false) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 920, height: 540 },
    hasTouch: mobile,
    isMobile: mobile,
  });
  pages.push(page);
  await page.exposeFunction('observePose', (pose) => {
    if (mobile) motion.push(pose.z);
    else receivedPoses.push(pose);
  });
  await page.addInitScript(() => {
    // Observe the decoded game data after transport and audience checks.
    const post = MessagePort.prototype.postMessage;
    MessagePort.prototype.postMessage = function (message, ...args) {
      if (message?.type === 'sync' && message.name === 'move') window.observePose(message.payload);
      return post.call(this, message, ...args);
    };
    const Native = window.WebSocket;
    window.WebSocket = class extends Native {
      constructor(...args) {
        super(...args);
        if (new URL(this.url).pathname === '/v3/play/socket')
          window.dropTestConnection = () => this.close(3001, 'test_disconnect');
      }
    };
  });
  page.setDefaultTimeout(78000);
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('websocket', (socket) => {
    if (/^\/rtc(?:\/v1)?$/.test(new URL(socket.url()).pathname)) return;
    sockets.push(socket.url());
    socket.on('framereceived', ({ payload }) => {
      if (Buffer.isBuffer(payload)) binaryFrames++;
    });
  });
  page.on('response', (resp) => requests.push([new URL(resp.url()).pathname, resp.status()]));
  const listing = await page.request.get(origin + '/v3/games/mosslight');
  const covers = new Set(listing.ok() ? (await listing.json()).data.images : []);
  await page.route('**/*', (route) => {
    const req = route.request();
    if (req.resourceType() === 'image' && req.frame() === page.mainFrame() && covers.has(req.url()))
      return route.continue();
    if (new URL(route.request().url()).origin === origin) return route.continue();
    errors.push('Off-origin request');
    return route.abort();
  });
  const result = await openPlayer(page, origin + path + suffix);
  assert.equal(result.status(), 200);
  await page.locator('#bar').waitFor();
  await frame(page)
    .locator('body')
    .evaluate(async (body) => {
      const until = performance.now() + 5000;
      while (!body.style.getPropertyValue('--onvo-top') && performance.now() < until)
        await new Promise((resolve) => requestAnimationFrame(resolve));
    });
  const inset = await frame(page)
    .locator('body')
    .evaluate((body) => parseFloat(body.style.getPropertyValue('--onvo-top')));
  const barBottom = await page.locator('#bar').evaluate((el) => el.getBoundingClientRect().bottom);
  assert.ok(inset >= barBottom && inset <= barBottom + 10, 'Mosslight must honor the measured ONVO header');

  assert.equal(await page.locator('#identity span').textContent(), 'Mosslight');
  assert.ok(await page.locator('#thumbnail').evaluate((el) => el.naturalWidth > 0));
  assert.ok(await page.locator('#menuCover').evaluate((el) => el.naturalWidth > 0));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.ok(
    await frame(page)
      .locator('#view')
      .evaluate((canvas) => !!canvas.getContext('webgl2')),
  );
  assert.ok(
    await frame(page)
      .locator('body')
      .evaluate(() => {
        try {
          parent.document.getElementById('chat');
          return false;
        } catch {}
        try {
          localStorage.getItem('onvo');
          return false;
        } catch {}
        return (
          !document.querySelector('#chat, #members, #access, #create, #invite') && location.search === ''
        );
      }),
  );
  return page;
}
async function shot(page, file) {
  if (process.env.ONVO_GAME_CAPTURES)
    await page.screenshot({ path: join(process.env.ONVO_GAME_CAPTURES, file + '.png') });
}
const count = (page, n) =>
  page
    .locator('#count')
    .filter({ hasText: String(n) })
    .waitFor();
const blocks = (page, n) =>
  frame(page)
    .locator('#tray[aria-label^="' + n + ' /"]')
    .waitFor({ state: 'attached' });
try {
  const host = await open(forwarded);
  await host.click('#invite');
  await choose(host.locator('#access'), 'code');
  await host.fill('#code', 'TEAM');
  await host.click('#create');
  await host.waitForSelector('#roster');
  const invite = new URL(await host.locator('#link').inputValue());
  assert.equal(invite.pathname, path);
  assert.deepEqual([...invite.searchParams.keys()], ['join']);
  assert.ok(!invite.href.includes('TEAM'));
  console.log('Room created. Testing a separate touch client.');
  const guest = await open(web, invite.search, true);
  // A busy renderer may time out the player's first room lookup. Use
  // its retry button and still require both the denial and acceptance.
  const retry = guest.getByRole('button', { name: 'Try again', exact: true });
  await guest.locator('#code:visible').or(retry).first().waitFor();
  if (await retry.isVisible()) await retry.tap();
  await guest.fill('#code', 'WRONG');
  await guest.tap('#create');
  await guest.locator('#error').filter({ hasText: 'did not match' }).waitFor();
  await guest.fill('#code', 'TEAM');
  await guest.tap('#create');
  await count(guest, 2);
  await count(host, 2);
  const gameSession = await guest.locator('#game').elementHandle();
  await guest.tap('#fullscreen');
  await guest.waitForFunction(() => document.fullscreenElement === document.documentElement);
  await guest.waitForSelector('#fullscreen[aria-pressed="true"]');
  await guest.tap('#chat');
  await guest.fill('#message', 'Meet at the bridge');
  await guest.press('#message', 'Enter');
  await host.locator('#unread').waitFor();
  await host.click('#chatTab');
  await host.locator('#log').filter({ hasText: 'Meet at the bridge' }).waitFor();
  await shot(guest, 'chat');
  await host.click('#resume');
  await guest.tap('#resume');
  console.log('Code check, admission, chat and frame isolation passed.');
  for (const page of pages) await frame(page).locator('#labels .peer').first().waitFor();
  await shot(host, 'together');
  await frame(guest).locator('#use').tap();
  for (const page of pages) await frame(page).locator('#qty').filter({ hasText: '1' }).waitFor();
  await frame(host).locator('#build').click();
  await frame(host).locator('#use').click();
  for (const page of pages) await blocks(page, 1);
  await frame(host).locator('#remove').click();
  for (const page of pages) await blocks(page, 0);
  await frame(host).locator('#build').click();
  const mine = frame(host),
    theirs = frame(guest);
  await theirs.locator('#fly').tap();
  await theirs.locator('#routeText').filter({ hasText: '12 m' }).waitFor();
  async function checkPose(predicate) {
    for (let i = 0; i < 100 && !receivedPoses.some(predicate); i++) await host.waitForTimeout(100);
    assert.ok(receivedPoses.some(predicate), 'Missing remote pose ' + predicate);
  }
  await checkPose((p) => p.flying && p.y > 10);
  await theirs.locator('#journal').tap();
  assert.ok(await theirs.locator('#weather').isHidden());
  await theirs.locator('[data-travel="rings"]').tap();
  await theirs.locator('#use').filter({ hasText: 'Boost' }).tap();
  await theirs.locator('#routeText').filter({ hasText: '1/9' }).waitFor();
  await checkPose((p) => p.flying && p.boost);
  await mine.locator('#journal').click();
  await mine.locator('[data-travel="rings"] small').filter({ hasText: '1 / 9' }).waitFor();
  await theirs.locator('#journal').tap();
  await theirs.locator('[data-travel="chests"]').tap();
  await theirs.locator('#use').filter({ hasText: 'Open' }).tap();
  await mine.locator('[data-travel="chests"] small').filter({ hasText: '1 / 3' }).waitFor();
  await checkPose((p) => !p.flying && p.grounded && p.y > 10);
  await mine.locator('#weather').click();
  await theirs.locator('#journal').tap();
  await theirs.locator('#weather').filter({ hasText: 'daylight' }).waitFor({ state: 'attached' });
  await theirs.locator('#home').tap();
  console.log(
    'The host received flight and landing. A guest crossed a ring and opened a shared chest. Starlight synced.',
  );
  await guest.tap('#fullscreen');
  await guest.waitForFunction(() => !document.fullscreenElement);
  await guest.waitForSelector('#fullscreen[aria-pressed="false"]');
  assert.ok(await gameSession.evaluate((node) => node === document.getElementById('game')));
  assert.equal(sockets.length, 2, 'Fullscreen transitions must preserve the live sockets');
  console.log('Chat and shared actions worked in fullscreen without restarting the game or socket.');
  const resumed = guest.waitForResponse((r) => r.url().endsWith('/resume') && r.ok());
  await guest.evaluate(() => window.dropTestConnection());
  await resumed;
  await count(host, 2);
  await frame(host).locator('#labels .peer').first().waitFor();
  await host.click('#people');
  await host.click('#lock');
  await host.locator('#lock').filter({ hasText: 'Unlock room' }).waitFor();
  await host.click('#lock');
  await host.locator('#lock').filter({ hasText: 'Lock room' }).waitFor();
  host.once('dialog', (dialog) => dialog.accept());
  await host.getByText('Make host').click();
  await guest.tap('#people');
  await guest.getByText('Make host').waitFor();
  await host.click('#resume');
  await guest.tap('#resume');
  await frame(guest).locator('#build').tap();
  await frame(guest).locator('#use').tap();
  for (const page of pages) await blocks(page, 1);
  console.log('Socket resume, room lock, host transfer and a new placement passed.');
  await frame(host)
    .locator('#view')
    .click({ position: { x: 260, y: 218 } });
  await mine.locator('#reticle').waitFor();
  const last = motion.at(-1);
  await host.keyboard.press('r');
  await mine.locator('#running').waitFor();
  for (let i = 0; i < 100 && !(motion.at(-1) < last - 1); i++) await host.waitForTimeout(100);
  await host.keyboard.press('c');
  await mine.locator('#reticle').waitFor({ state: 'hidden' });
  await mine.locator('#running').waitFor({ state: 'hidden' });
  assert.ok(motion.at(-1) < last - 1, 'Auto-run must reach the other client');
  console.log('Mouse capture, synchronized auto-run and cursor release passed.');
  await guest.tap('#people');
  await guest.tap('#leave');
  await count(host, 1);
  await host.click('#people');
  await host.click('#leave');
  for (const page of pages) {
    await blocks(page, 0);
    await frame(page).locator('#qty').filter({ hasText: '0' }).waitFor();
  }
  assert.deepEqual(errors, []);
  assert.ok(binaryFrames > 0, 'Mosslight must receive compact movement');
  console.log('Binary movement frames received', binaryFrames);
  assert.ok(
    sockets.length >= 3 &&
      sockets.every((s) =>
        [web, forwarded].some((origin) => s === origin.replace(/^http/, 'ws') + '/v3/play/socket'),
      ),
  );
  assert.ok(requests.some(([url, status]) => url.endsWith('/join') && status === 403));
  assert.ok(requests.some(([url, status]) => url.endsWith('/join') && status === 200));
  console.log(
    'Mosslight passed on ' + web + ' including synchronized movement, leave and independent solo state.',
  );
} catch (error) {
  console.error('Errors', errors, requests.slice(-12), motion.slice(-3));
  for (const [i, page] of pages.entries()) await shot(page, 'failure' + i).catch(() => {});
  throw error;
} finally {
  await browser.close();
}
