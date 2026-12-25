import { browse, game, errors, visit, picture, waitText } from './browser.mjs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const browser = await browse(3);
let page;
try {
  page = await visit(browser, pathToFileURL(process.cwd() + '/dist/solo.html').href, true, 3);
  const by = (key) => game(page).locator('#' + key);
  const session = await page.context().newCDPSession(page);
  const input = (type, ...touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints });
  const point = async (key, id = 1) => {
    const loc = by(key);
    await loc.waitFor();
    const b = await loc.boundingBox();
    return { id, x: b.x + b.width / 2, y: b.y + b.height / 2 };
  };
  const verify = async (selectors) => {
    const outcomes = await game(page)
      .locator(selectors)
      .evaluateAll((list) =>
        list
          .filter((el) => el.getClientRects().length)
          .map((el) => {
            const { x, y, width, height } = el.getBoundingClientRect();
            const target = document.elementFromPoint(x + width / 2, y + height / 2);
            return {
              id: el.id || el.textContent,
              hit: el.contains(target),
              size: [width, height],
              inside: x >= 0 && y >= 0 && x + width <= innerWidth + 0.01 && y + height <= innerHeight + 0.01,
            };
          }),
      );
    assert.ok(outcomes.length);
    for (const v of outcomes) assert.ok(v.hit && v.inside && Math.min(...v.size) >= 43.99, JSON.stringify(v));
  };
  const rotate = async (w, h) => {
    await page.setViewportSize({ width: w, height: h });
    await game(page)
      .locator('canvas')
      .evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
    await page.waitForTimeout(380);
    const size = await game(page)
      .locator('canvas')
      .evaluate((c) => [c.width * c.height, devicePixelRatio, innerWidth, innerHeight]);
    console.log(
      'Viewport',
      await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio]),
      'game',
      size,
    );
    assert.ok(size[0] <= 870000 && size[1] === 3 && size[2] === w && size[3] === h, JSON.stringify(size));
  };
  const released = async () => {
    assert.equal(await by('pad i').evaluate((n) => n.style.transform), '');
    assert.equal(await game(page).locator('button.down, #pad.moving').count(), 0);
  };
  await rotate(320, 568);
  await by('hide').waitFor();
  await verify('.choice button,#options');
  await picture(page, 'small-lobby');
  await page.tap('#collapse');
  await page.waitForSelector('#collapse[aria-pressed="true"]');
  await verify('.choice button,#options');
  await page.tap('#collapse');
  await page.tap('#fullscreen');
  await page.waitForSelector('#fullscreen[aria-pressed="true"]', { state: 'attached' });
  await verify('.choice button,#options');
  await page.tap('#fullscreen');
  await page.waitForSelector('#fullscreen[aria-pressed="false"]');
  await by('options').tap();
  await picture(page, 'small-setup');
  await verify('#setup button');
  await game(page).locator('[data-rule="head"][value="5"]').tap();
  await rotate(568, 320);
  await picture(page, 'short-setup');
  await verify('#setup button');
  await by('apply').tap();
  await verify('.choice button,#options');
  await by('hide').tap();
  await waitText(page, 'role', 'Hider');
  await verify('#skills button,#pad,#again');
  const p = await point('pad'),
    look = { id: 2, x: 351, y: 195 };
  await input('touchStart', p, look);
  await input('touchMove', { ...p, x: p.x + 9, y: p.y - 5 }, { ...look, x: 411, y: 172 });
  await by('pad.moving').waitFor();
  await rotate(320, 568);
  await input('touchCancel');
  await released();
  await verify('#skills button,#pad,#again');
  await picture(page, 'small-walk');
  await by('again').tap();
  await by('again.confirm').tap();
  await by('hide').tap();
  await game(page).locator('h1').filter({ hasText: 'Seekers win' }).waitFor();
  await picture(page, 'small-result');
  await by('hide').tap();
  await waitText(page, 'role', 'Hider');
  await by('fly').tap();
  await waitText(page, 'jump', 'Rise');
  await verify('#skills button,#pad,#again');
  const rise = await point('jump', 3);
  await input('touchStart', rise);
  await input('touchMove', { ...rise, x: 177, y: 224 });
  await by('jump.down').waitFor();
  await input('touchEnd');
  await released();
  const base = { x: 114, y: 342, id: 1 };
  await input('touchStart', base);
  await input('touchMove', { ...base, y: base.y + 50 });
  await by('pad.moving').waitFor();
  await input('touchCancel');
  await released();
  await picture(page, 'small-flight');
  assert.deepEqual(errors, []);
  console.log(
    'Touch only, DPR 3. Verified targets at 320 x 568 and 568 x 320, setup, rotation mid-drag, cancel, release outside, floating stick, loss and rematch.',
  );
} catch (error) {
  if (page) await picture(page, 'fail-touch').catch(() => {});
  throw error;
} finally {
  await browser.close();
}
