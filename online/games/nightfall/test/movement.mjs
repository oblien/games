import { choose, previewOrigin } from '../../../test-target.mjs';
import { resume, browse, game, visit, picture, errors, probe, describe } from './browser.mjs';
import assert from 'node:assert/strict';
const preview = previewOrigin;
const url =
  (preview || 'http://127.0.0.1:' + Number(process.env.ONVO_DEV_WEB_PORT || 39805)) + '/game/nightfall';
const browser = await browse();
let host, guest;
async function until(page, check, why, ms = 9000) {
  const limit = Date.now() + ms;
  let s;
  do {
    const info = await probe(page);
    s = info.last;
    if (s && info.active && check(s.players[s.me], s)) return s;
    await page.waitForTimeout(24);
  } while (Date.now() < limit);
  throw Error(why + ' ' + JSON.stringify(s?.players.slice(0, 2)));
}
const point = (p) => [p.x, p.y];
try {
  host = await visit(browser, url);
  await host.click('#invite');
  await choose(host.locator('#access'), 'code');
  await host.fill('#code', 'WAVE');
  await host.click('#create');
  await host.waitForSelector('#roster');
  const join = new URL(await host.locator('#link').inputValue()).search;
  guest = await visit(browser, url + join, true);
  await guest.fill('#code', 'WAVE');
  await guest.tap('#create');
  await host.getByText('Make host').waitFor();
  await resume(host);
  await until(guest, (_, s) => s.phase === 'lobby', 'Guest did not board');
  await game(host).locator('#start').click();
  const active = (_, s) => s.phase === 'play' && !s.intro;
  const [a, b] = await Promise.all([until(host, active, 'host role'), until(guest, active, 'guest role')]);
  assert.equal(a.token, b.token);
  const cdp = await guest.context().newCDPSession(guest);
  const touch = (type, x, y) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x == null ? [] : [{ x, y, id: 1 }] });
  const pad = game(guest).locator('#stick');
  await pad.waitFor();
  const box = await pad.boundingBox();
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  // Movement should work directly after Start without another canvas click.
  // Hold back this test frame's real outbound walking messages to simulate
  // a slow connection. Observe what the canvas actually paints before an ACK.
  await game(host)
    .locator('#world')
    .evaluate((canvas) => {
      const real = MessagePort.prototype.postMessage;
      const c = canvas.getContext('2d'),
        draw = c.drawImage;
      let previous;
      const result = (window.motionTrace = {});
      addEventListener('keydown', (e) => {
        if (e.code === 'KeyS') result.key = performance.now();
      });
      c.drawImage = function (...args) {
        if (
          (args[0].tagName === 'CANVAS' || args[0] instanceof ImageBitmap) &&
          args.length === 9 &&
          args[0].width > 2000
        ) {
          if (result.key && !result.paint && args[2] > previous + 0.1) result.paint = performance.now();
          previous = args[2];
        }
        return draw.apply(this, args);
      };
      MessagePort.prototype.postMessage = function (msg, ...args) {
        if (msg.type === 'event' && msg.payload.data[1] === 'walk' && !result.done) {
          return setTimeout(() => {
            result.sent ??= performance.now();
            real.call(this, msg, ...args);
          }, 150);
        }
        return real.call(this, msg, ...args);
      };
    });
  await host.waitForTimeout(100);
  await host.keyboard.down('KeyS');
  await until(
    guest,
    (_, s) => s.players[a.me].y > a.players[a.me].y + 3,
    'server did not relay vertical movement',
  );
  await host.keyboard.up('KeyS');
  const row = await until(host, (p) => !p.move && p.y > a.players[a.me].y + 3, 'release S');
  assert.equal(row.players[a.me].x, a.players[a.me].x);
  const delta = await game(host)
    .locator('#world')
    .evaluate(() => {
      const r = window.motionTrace;
      r.done = true;
      return { paint: Math.round(r.paint - r.key), sent: Math.round(r.sent - r.key) };
    });
  console.log('First movement in ms with 150 ms added outbound delay', delta);
  assert.ok(delta.paint >= 0 && delta.paint < delta.sent);
  console.log('Keyboard down relayed to phone', point(row.players[a.me]));
  await touch('touchStart', x, y);
  await touch('touchMove', x + 31, y + 31);
  await until(
    host,
    (_, s) => s.players[b.me].x > b.players[b.me].x + 3 && s.players[b.me].y > b.players[b.me].y + 3,
    'missing mobile steering',
  );
  await touch('touchEnd');
  const moved = await until(guest, (p) => !p.move && p.x > b.players[b.me].x + 3, 'release stick');
  const dx = moved.players[b.me].x - b.players[b.me].x,
    dy = moved.players[b.me].y - b.players[b.me].y;
  assert.ok(Math.abs(dx - dy) < 0.2);
  console.log('Touch diagonal relayed to keyboard', point(moved.players[b.me]));
  await touch('touchStart', 194, 467);
  await touch('touchMove', 153, 429);
  await until(guest, (p) => p.vx < -10 && p.vy < -10, 'floating drag direction');
  await touch('touchCancel');
  await until(guest, (p) => !p.move, 'cancel left mobile input stuck');
  await host.keyboard.down('ArrowDown');
  await host.keyboard.down('ArrowRight');
  await until(host, (p) => p.vx > 16 && p.vy > 16, 'held diagonal');
  await host.keyboard.up('ArrowDown');
  await until(host, (p) => p.vx > 30 && p.vy === 0, 'releasing one key also stopped the other');
  await host.keyboard.up('ArrowRight');
  await until(host, (p) => !p.move, 'arrows stuck');
  console.log('Floating drag, cancelled contact and two simultaneous arrow keys passed.');
  await game(guest)
    .locator('#world')
    .evaluate((canvas) => {
      const real = MessagePort.prototype.postMessage,
        c = canvas.getContext('2d'),
        draw = c.drawImage;
      const r = (window.routeTrace = {});
      let prev;
      c.drawImage = function (...args) {
        if (args.length === 9 && args[0].width > 2000) {
          if (r.key && !r.paint && args[2] > prev + 0.1) r.paint = performance.now();
          prev = args[2];
        }
        return draw.apply(this, args);
      };
      MessagePort.prototype.postMessage = function (msg, ...args) {
        if (msg.type === 'event' && msg.payload.data[1] === 'go' && !r.key) {
          r.key = performance.now();
          return setTimeout(() => {
            r.sent = performance.now();
            real.call(this, msg, ...args);
          }, 150);
        }
        return real.call(this, msg, ...args);
      };
    });
  await guest.waitForTimeout(140);
  await guest.touchscreen.tap(244, 524);
  await until(guest, (p) => p.move && p.vy > 0, 'tap-to-walk did not move south');
  await until(guest, (p) => !p.move && p.y > 175, 'tap did not reach free floor');
  const touchDelay = await game(guest)
    .locator('#world')
    .evaluate(() => {
      const r = window.routeTrace;
      return { paint: Math.round(r.paint - r.key), sent: Math.round(r.sent - r.key) };
    });
  console.log('Tap movement in ms with 150 ms outbound delay', touchDelay);
  assert.ok(touchDelay.paint >= 0 && touchDelay.paint < touchDelay.sent);
  await picture(guest, 'movement-phone');
  // Cross the eastern door of Control, then stop moving by opening chat.
  await game(host).locator('#map').click();
  await game(host).locator('[data-station="7"]').click();
  await until(
    host,
    (p) => !p.move && Math.abs(p.x - 218) < 0.2 && Math.abs(p.y - 153) < 0.2,
    'control table',
  );
  await host.keyboard.down('KeyD');
  await until(host, (p) => p.x >= 262, 'could not walk east');
  await picture(host, 'movement-bridge');
  await until(host, (p) => p.x > 292, 'did not pass through door');
  await host.click('#chat');
  await host.keyboard.up('KeyD');
  await host.waitForTimeout(410);
  const stopped = (await probe(host)).last.players[a.me];
  assert.ok(!stopped.move && stopped.x > 292);
  await resume(host);
  await host.waitForTimeout(320);
  assert.deepEqual(point((await probe(host)).last.players[a.me]), point(stopped));
  console.log('Tap-to-walk, manual crossing out of Control and chat interruption passed.');
  for (const p of [host, guest]) assert.deepEqual((await probe(p)).rejected, []);
  assert.deepEqual(errors, []);
} catch (e) {
  for (const p of [host, guest]) if (p) await describe(p).catch(() => {});
  throw e;
} finally {
  await browser.close();
}
