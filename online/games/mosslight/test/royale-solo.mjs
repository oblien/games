import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const out = process.env.ONVO_GAME_CAPTURES;
if (out) await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  args: ['--enable-unsafe-swiftshader', '--disable-background-timer-throttling'],
});
async function play(mobile) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 768 },
    isMobile: mobile,
    hasTouch: mobile,
  });
  await page.context().setOffline(true);
  const tag = mobile ? 'phone' : 'desktop';
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(-600));
  });
  page.on('request', (req) => {
    if (/^https?:/.test(req.url())) errors.push('Unexpected request in the offline edition');
  });
  page.setDefaultTimeout(95000);
  const frame = page.frameLocator('#game');
  const get = (id) => frame.locator('#battleGame').locator('#' + id);
  const island = (id) => frame.locator('#islandGame').locator('#' + id);
  const travel = (id) => island(id)[mobile ? 'tap' : 'click']();
  const tap = async (id) => await get(id)[mobile ? 'tap' : 'click']();
  const key = (k) => page.keyboard.press(k);
  const shot = async (n) => {
    if (out) await page.screenshot({ path: out + '/' + tag + '-' + n + '.jpg', quality: 94 });
  };
  try {
    await page.goto(new URL('../dist/solo.html', import.meta.url).href);
    await island('view').waitFor();
    await page.waitForTimeout(500);
    await shot('meadow');
    await travel('use');
    await island('qty').filter({ hasText: '1' }).waitFor();
    await travel('journal');
    await shot('journal');
    await travel('battleTravel');
    await get('solo').waitFor();
    await shot('home');
    for (const [button, panel] of [
      ['friends', 'roomGuide'],
      ['armory', 'guns'],
      ['atlas', 'chart'],
      ['help', 'guide'],
    ]) {
      await tap(button);
      await get(panel).waitFor();
      if (panel === 'guns') assert.equal(await get(panel).locator('strong').count(), 6);
      if (panel === 'guide') {
        await tap('quality');
        assert.equal(await get('quality').innerText(), 'HIGH');
        // Exercise all three settings, then use the adaptive renderer.
        await tap('quality');
        assert.equal(await get('quality').innerText(), 'PERFORMANCE');
        await tap('quality');
        assert.equal(await get('quality').innerText(), 'AUTO');
        await tap('cues');
        assert.equal(await get('cues').innerText(), 'OFF');
        await tap('cues');
        assert.equal(await get('cues').innerText(), 'ON');
        await tap('sensitivity');
        await get('sensitivity').filter({ hasText: 'High' }).waitFor();
      }
      await shot(panel);
      await tap('back');
    }
    await tap('difficulty');
    await tap('difficulty');
    await get('difficulty').filter({ hasText: 'Relaxed' }).waitFor();
    await tap('solo');
    await get('dropMap').waitFor();
    await shot('districts');
    await tap('jumpNow');
    await get('alive').filter({ hasText: '12' }).waitFor();
    await shot('landing');
    await get('ribbon').filter({ hasText: 'Glide' }).waitFor({ state: 'hidden', timeout: 85000 });
    await get('target').locator('b').waitFor();
    await shot('match');
    if (mobile) {
      await tap('perspective');
      await tap('shoot');
    } else {
      await key('v');
      await key('f');
    }
    await get('perspective').filter({ hasText: 'TPP' }).waitFor();
    await get('weapon').locator('strong').filter({ hasNotText: '30' }).waitFor();
    await shot('first');
    if (mobile) await tap('reload');
    else await key('r');
    await get('weapon').locator('strong').filter({ hasText: '30' }).waitFor();
    if (mobile) await tap('frag');
    else {
      await page.keyboard.down('g');
      await get('centerNote').filter({ hasText: 'Release to throw' }).waitFor();
      await shot('throw');
      await page.keyboard.up('g');
    }
    await get('frag').locator('b').filter({ hasText: '1' }).waitFor();
    if (mobile) await tap('expand');
    else await key('m');
    await get('map').waitFor();
    await shot('map');
    await get('map')[mobile ? 'tap' : 'click']();
    await get('float').locator('div').filter({ hasText: '◆' }).waitFor();
    if (mobile) await tap('pause');
    else await key('p');
    await get('pauseMenu').waitFor();
    await shot('pause');
    await tap('retire');
    await island('view').waitFor();
    assert.equal(await island('qty').textContent(), '1');
    await shot('classic');
    await travel('journal');
    await travel('graphics');
    const setting = (id) =>
      frame
        .locator('[data-bay=' + id + ']:visible')
        .first()
        [mobile ? 'tap' : 'click']();
    await setting('quality1');
    await setting('close');
    await travel('journal');
    await island('graphics').filter({ hasText: 'High' }).waitFor();
    await travel('graphics');
    await setting('quality3');
    await setting('close');
    await travel('journal');
    await island('graphics').filter({ hasText: 'Lite' }).waitFor();
    await travel('x');
    await travel('royale');
    await tap('help');
    assert.equal(await get('quality').innerText(), 'PERFORMANCE');
    await tap('quality');
    await tap('back');
    await tap('classic');
    await island('view').waitFor();
    assert.deepEqual(errors, []);
    console.log(
      'Offline ' + tag + ' passed. Menu, map, shot, reload, grenade, perspective, pause and island.',
    );
  } catch (e) {
    console.error(errors);
    await shot('error');
    throw e;
  } finally {
    await page.close();
  }
}
try {
  await play(false);
  await play(true);
} finally {
  await browser.close();
}
