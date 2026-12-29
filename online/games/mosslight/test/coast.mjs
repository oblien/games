import { openPlayer, testOrigin } from '../../../test-target.mjs';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { join } from 'node:path';

const origin = testOrigin;
const trace = process.env.ONVO_RIDE_TRACE === '1';
const audio = process.env.ONVO_COAST_AUDIO === '1';
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-fake-device-for-media-stream'],
});
const errors = [],
  pages = [];
async function open(url, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1152, height: 690 },
    isMobile: mobile,
    hasTouch: mobile,
  });
  if (trace) {
    // The headlight uniform uses the same x/z as the game camera. Sample it
    // once per displayed frame without injecting telemetry into the game.
    await page.addInitScript(() => {
      if (top === window) return;
      const gl = WebGL2RenderingContext.prototype;
      const { getUniformLocation, uniform4f } = gl;
      const lamps = new WeakSet();
      let position = null;
      gl.getUniformLocation = function (program, name) {
        const loc = getUniformLocation.call(this, program, name);
        if (loc && name === 'lamps') lamps.add(loc);
        return loc;
      };
      gl.uniform4f = function (location, x, z, fx, fz) {
        if (lamps.has(location)) position = fx || fz ? [x, z] : null;
        return uniform4f.call(this, location, x, z, fx, fz);
      };
      const tick = window.requestAnimationFrame.bind(window);
      window.rideTrace = [];
      window.requestAnimationFrame = (cb) =>
        tick((now) => {
          cb(now);
          const log = window.rideTrace;
          if (!position) return;
          if (now === log.at(-1)?.[0]) log.pop();
          log.push([now, ...position]);
        });
    });
  }
  if (audio) {
    await page.context().grantPermissions(['microphone'], { origin });
    await page.addInitScript(() => {
      if (top !== window) return;
      const peers = [];
      window.RTCPeerConnection = class extends window.RTCPeerConnection {
        constructor(...args) {
          super(...args);
          peers.push(this);
        }
      };
      window.audioReceived = async () => {
        let packets = 0;
        for (const pc of peers)
          if (pc.connectionState === 'connected')
            (await pc.getStats()).forEach((s) => {
              if (s.type === 'inbound-rtp' && s.kind === 'audio') packets += s.packetsReceived;
            });
        return packets;
      };
    });
  }
  pages.push(page);
  page.setDefaultTimeout(28000);
  page.on('pageerror', (err) => errors.push(err.message));
  const view = page.frameLocator('#game');
  const el = (id) => view.locator('#' + id);
  const tap = (locator) => (mobile ? locator.tap() : locator.click());
  const see = (id, hasText) => el(id).filter({ hasText }).waitFor();
  const travel = async (name) => {
    await tap(el('journal'));
    await tap(view.locator('[data-travel="' + name + '"]'));
  };
  await openPlayer(page, url);
  await page.waitForSelector('#bar');
  await el('car').waitFor({ state: 'attached' });
  return {
    page,
    el,
    see,
    travel,
    use: () => tap(el('use')),
    count: () => page.locator('#count').filter({ hasText: '2' }).waitFor(),
  };
}
async function shot(page, name) {
  if (process.env.ONVO_GAME_CAPTURES)
    await page.screenshot({ path: join(process.env.ONVO_GAME_CAPTURES, name + '.png') });
}
try {
  const host = await open(origin + '/game/mosslight', false);
  await host.page.click('#invite');
  await host.page.click('#create');
  await host.page.waitForSelector('#roster');
  const url = new URL(await host.page.locator('#link').inputValue());
  assert.equal(url.origin, origin);
  const guest = await open(url.href, true);
  await guest.page.tap('#create');
  await Promise.all([host.count(), guest.count()]);
  await host.page.click('#resume');
  let baseline;
  if (audio) {
    await Promise.all(
      pages.map(async (p) => {
        await p.waitForSelector('#voice[data-state="listening"]');
        await p.click('#voice');
        await p.waitForSelector('#voice[data-state="live"]');
      }),
    );
    await Promise.all(pages.map((p) => p.waitForFunction(async () => (await window.audioReceived()) > 30)));
    baseline = await Promise.all(pages.map((p) => p.evaluate(() => window.audioReceived())));
  }
  await guest.el('car').tap();
  await guest.see('delivery', 'arches');
  await host.el('car').click();
  await host.see('delivery', 'Riding along');
  assert.ok(await host.el('pedals').isHidden());
  const cdp = await guest.page.context().newCDPSession(guest.page);
  const { x, y, width, height } = await guest.el('gas').boundingBox();
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: x + width / 2, y: y + height / 2 }],
  });
  await Promise.all([guest.see('speed', /^[4-9]\d|^10\d/), host.see('speed', /^[4-9]\d|^10\d/)]);
  await shot(host.page, 'passenger');
  if (audio) {
    const delta = await Promise.all(
      pages.map(async (p, i) => (await p.evaluate(() => window.audioReceived())) - baseline[i]),
    );
    assert.ok(delta.every((n) => n > 20));
    console.log('Both players received audio on the trip', delta);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  if (trace) {
    await guest.el('cruise').tap();
    await guest.see('speed', '104');
    await host.see('speed', '104');
    await guest.page.waitForTimeout(500);
    for (const p of [guest, host])
      await p.el('speed').evaluate(() => {
        window.rideTrace.length = 0;
      });
    await guest.page.waitForTimeout(8000);
    for (const p of [guest, host]) {
      const log = await p.el('speed').evaluate(() => window.rideTrace);
      if (process.env.ONVO_RIDE_RAW) console.log('Frame trace', JSON.stringify(log));
      const error = [],
        frameTimes = [];
      for (let i = 1; i < log.length; i++) {
        const [t, x, z] = log[i],
          prev = log[i - 1];
        const dt = t - prev[0];
        frameTimes.push(dt);
        error.push(Math.abs((Math.hypot(x - prev[1], z - prev[2]) * 1000) / dt - 29));
      }
      const p95 = (values) => values.sort((a, b) => a - b)[Math.floor(values.length * 0.95)];
      console.log(
        JSON.stringify({
          role: p === guest ? 'driver' : 'passenger',
          frames: log.length,
          fps: ((log.length - 1) * 1000) / (log.at(-1)?.[0] - log[0]?.[0]),
          p95FrameMs: p95(frameTimes),
          p95SpeedError: p95(error),
          peakSpeedError: Math.max(...error),
        }),
      );
      assert.ok(log.length > 10, 'Expected a continuous drive');
    }
  }
  await guest.use();
  await Promise.all([guest, host].map((p) => p.el('ride').waitFor({ state: 'hidden' })));
  console.log('Touch driver, desktop passenger, synchronized speed and both exits passed.');
  if (!trace) {
    await host.travel('cars');
    await host.see('use', 'Drive');
    await host.use();
    await host.see('delivery', 'arches');
    await host.page.keyboard.down('w');
    await host.see('delivery', '1/8');
    await host.page.keyboard.up('w');
    await shot(host.page, 'coast');
    await host.use();
    await host.el('ride').waitFor({ state: 'hidden' });
    await guest.travel('pets');
    await guest.see('use', 'Feed');
    await guest.use();
    await host.el('journal').click();
    await host.el('trips [data-travel="pets"] small').filter({ hasText: '1 / 8' }).waitFor();
    await host.el('x').click();
    console.log('Desktop drive through a coastal arch and shared wildlife progress passed.');
    await Promise.all([host.travel('splash'), guest.travel('splash')]);
    for (const p of [host, guest]) {
      await p.see('use', 'Splash');
      await p.el('labels .peer').first().waitFor();
    }
    await shot(host.page, 'splash');
    await shot(guest.page, 'splash-touch');
    await guest.use();
    await guest.see('routeText', '1 hit');
    await host.page.keyboard.press('e');
    await host.see('routeText', '1 hit');
    console.log('Water tags registered in both directions.');
    if (audio)
      for (const page of pages) {
        await page.waitForSelector('#voice[data-state="live"]');
        await page.click('#voice');
        await page.waitForSelector('#voice[data-state="listening"]');
        assert.ok(
          await page.evaluate(() => document.activeElement === document.getElementById('game')),
          'A click on the microphone must leave the game in control of the keyboard',
        );
      }
    await guest.travel('pets');
    await guest.see('use', 'Feed');
    await host.page.keyboard.down('e');
    await host.see('routeText', '5/5');
    await host.page.keyboard.up('e');
    await guest.el('journal').tap();
    await guest.el('trips [data-travel="splash"] small').filter({ hasText: 'Refill targets' }).waitFor();
    await guest.el('x').tap();
    await host.travel('splash');
    await host.see('routeText', '0/5');
    console.log('Five targets, shared completion and round replay passed.');
  }
  for (const p of [guest, host]) {
    await p.page.click('#people');
    await p.page.click('#leave');
  }
  assert.deepEqual(errors, []);
} catch (err) {
  console.error('Browser errors', errors);
  for (const [i, page] of pages.entries()) await shot(page, 'coast-failure' + i).catch(() => {});
  throw err;
} finally {
  await browser.close();
}
