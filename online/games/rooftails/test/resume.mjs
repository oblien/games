import { choose, previewOrigin } from '../../../test-target.mjs';
import { browse, game, visit, errors, waitText, probe, picture } from './browser.mjs';
import assert from 'node:assert/strict';
const preview = previewOrigin;
const url =
  (preview || 'http://127.0.0.1:' + Number(process.env.ONVO_DEV_WEB_PORT || 39805)) + '/game/rooftails';
const browser = await browse();
let host, guest;
// Interrupt only this browser's own game socket. Let ONVO fetch a fresh
// resume ticket, reconnect and replace the room snapshot without help.
async function observeRoomSocket(page) {
  await page.evaluate(() => {
    const send = WebSocket.prototype.send;
    WebSocket.prototype.send = function (...args) {
      if (new URL(this.url).pathname.endsWith('/play/socket')) window.dropRoom = () => this.close(3001);
      return send.apply(this, args);
    };
  });
}
async function recover(page) {
  const before = await probe(page);
  const resume = page.waitForResponse((r) => new URL(r.url()).pathname.endsWith('/resume') && r.ok(), {
    timeout: 12000,
  });
  await page.evaluate(() => window.dropRoom());
  await resume;
  await game(page)
    .locator('canvas')
    .evaluate(
      (_, n) =>
        new Promise((resolve, reject) => {
          const deadline = performance.now() + 8000;
          function check() {
            const p = window.probe;
            if (p.disconnects > n && p.session?.connected) return resolve();
            if (performance.now() > deadline) return reject(Error('Did not return to play'));
            setTimeout(check, 40);
          }
          check();
        }),
      before.disconnects,
    );
  const after = await probe(page);
  assert.deepEqual(after.session, before.session);
  assert.ok(after.disconnects > before.disconnects);
  assert.deepEqual(after.checkpoint[8], before.checkpoint[8]);
}
try {
  host = await visit(browser, url);
  await observeRoomSocket(host);
  await host.click('#invite');
  await choose(host.locator('#access'), 'code');
  await host.fill('#code', 'ROOF');
  await host.click('#create');
  await host.waitForSelector('#roster');
  const invite = new URL(await host.locator('#link').inputValue());
  assert.ok(invite.searchParams.get('join'));
  await host.click('#resume');
  const h = game(host);
  // Wait for input to reach the frame after ONVO removes its modal panel.
  // Chromium can still hit the old inert iframe during a GPU-heavy resize.
  const button = h.locator('#options');
  await host.waitForSelector('#game:not([inert])');
  const bounds = await button.boundingBox();
  // Move through the frame as a user would. A single move consumed by
  // the old inert surface won't create a hover in the embedded document.
  for (let offset = 16; offset >= 0; offset -= 2) {
    await host.mouse.move(bounds.x + bounds.width / 2 + offset, bounds.y + bounds.height / 2);
    if (await button.evaluate((e) => e.matches(':hover'))) break;
    await host.waitForTimeout(100);
  }
  assert.ok(
    await button.evaluate((e) => e.matches(':hover')),
    'The game must receive pointer input after Resume',
  );
  await button.click();
  for (const [key, value] of Object.entries({ mode: 1, head: 12, chase: 120, flight: 10 }))
    await h.locator('[data-rule="' + key + '"][value="' + value + '"]').click();
  await h.locator('#apply').click();
  await h.locator('#seek').click();
  await waitText(host, 'mission', '0/3');
  // Start as a solo seeker. The joining hider should replace the practice bots.
  guest = await visit(browser, url + invite.search, true);
  await observeRoomSocket(guest);
  await guest.fill('#code', 'ROOF');
  await guest.tap('#create');
  await guest.locator('#count').filter({ hasText: '2' }).waitFor();
  if (await guest.locator('#resume').isVisible()) await guest.tap('#resume');
  await waitText(guest, 'role', 'Hider');
  await waitText(host, 'alive', '1 left');
  await waitText(guest, 'mission', '/3');
  await waitText(guest, 'clock', /^(1:|2:)/);
  const start = await probe(guest);
  assert.equal(start.session.count, 2);
  assert.equal(start.last[1], 1);
  assert.deepEqual(start.last[8], [1, 12, 120, 10]);
  console.log('Guest joined a running Lantern Rush and inherited the live mode, teams and clock.');
  const touch = await guest.context().newCDPSession(guest);
  const stick = await game(guest).locator('#pad').boundingBox();
  const steer = { id: 1, x: stick.x + stick.width / 2 - 39, y: stick.y + stick.height / 2 + 17 };
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [steer] });
  try {
    await waitText(guest, 'action', 'Hide');
  } finally {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  await game(guest).locator('#action').tap();
  await waitText(guest, 'action', 'Exit');
  await waitText(guest, 'tip', 'Tea chest');
  await picture(guest, 'concealed');
  for (const p of [guest, host]) {
    const n = (await probe(guest)).last[3];
    await recover(p);
    const stamp = await game(guest)
      .locator('canvas')
      .evaluate(
        (_, n) =>
          new Promise((resolve, reject) => {
            const deadline = performance.now() + 8200;
            function check() {
              if (window.probe?.last?.[3] > n + 50) return resolve(window.probe.last);
              if (performance.now() > deadline) return reject(Error('Live frames stalled'));
              setTimeout(check, 80);
            }
            check();
          }),
        n,
      );
    assert.equal(stamp[1], start.last[1]);
    assert.equal(stamp[2], 'hunt');
    assert.equal(stamp[6].length, 2);
    assert.deepEqual(stamp[8], start.last[8]);
    assert.deepEqual(stamp[6].find((row) => row[0] === start.session.seat).slice(1), [-2, 0]);
    await waitText(guest, 'action', 'Exit');
    await waitText(guest, 'tip', 'Tea chest');
    console.log(
      p === host ? 'Host reconnected.' : 'Guest reconnected.',
      'Same hiding place, seat, room, rules and round. Fresh movement frames arrived.',
    );
  }
  await game(guest).locator('#action').tap();
  await game(guest).locator('#pad').waitFor();
  await guest.tap('#chat');
  await guest.fill('#message', 'Still on the roof');
  await guest.tap('#compose button');
  await host.click('#chat');
  await host.locator('#log').filter({ hasText: 'Still on the roof' }).waitFor();
  await host.click('#resume');
  await guest.tap('#resume');
  await guest.tap('#people');
  await guest.tap('#leave');
  await host.locator('#count').filter({ hasText: '1' }).waitFor();
  await host.click('#people');
  await host.click('#leave');
  assert.deepEqual(errors, []);
  console.log('Chat delivered after double recovery. Both clients left normally.');
} catch (e) {
  for (const [k, p] of [
    ['host', host],
    ['guest', guest],
  ])
    if (p) await picture(p, 'resume-' + k).catch(() => {});
  throw e;
} finally {
  await browser.close();
}
