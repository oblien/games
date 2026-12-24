import { browse, game, visit, errors, waitText, picture } from './browser.mjs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const browser = await browse(),
  url = pathToFileURL(process.cwd() + '/dist/solo.html').href;
const view = (page) => game(page).locator('canvas');
const lock = async (page, yes) =>
  view(page).evaluate((c, expected) => Boolean(document.pointerLockElement === c) === expected, yes);
const center = async (locator) => {
  const r = await locator.boundingBox();
  return { x: r.x + r.width * 0.5, y: r.y + r.height * 0.5 };
};
let page;
try {
  page = await visit(browser, url);
  await game(page).locator('#seek').waitFor();
  await picture(page, 'desktop');
  assert.ok((await view(page).evaluate((c) => c.toDataURL('image/jpeg').length)) > 5000);
  await game(page).locator('#coat').click();
  const color = await game(page)
    .locator('#coat')
    .evaluate((e) => e.style.getPropertyValue('--cat'));
  assert.equal(color, '#444459');
  await view(page).focus();
  await page.keyboard.press('c');
  await page.waitForTimeout(300);
  assert.ok(await lock(page, true), 'C should lock the pointer');
  await page.mouse.move(507, 300);
  await page.keyboard.press('c');
  await page.waitForTimeout(150);
  assert.ok(await lock(page, false));
  await page.reload();
  await game(page).locator('#seek').waitFor();
  await game(page)
    .locator('#coat')
    .evaluate(
      (e) =>
        new Promise((resolve, reject) => {
          const timer = setTimeout(() => reject(Error('Coat did not persist')), 4500);
          function test() {
            if (e.style.getPropertyValue('--cat') === '#444459') {
              clearTimeout(timer);
              resolve();
            } else requestAnimationFrame(test);
          }
          test();
        }),
    );
  await game(page).locator('#seek').click();
  await waitText(page, 'role', 'Seeker');
  await waitText(page, 'alive', '2 left');
  await waitText(page, 'clock', /^1:/);
  assert.equal(await game(page).locator('#heading').count(), 0);
  assert.ok(await game(page).locator('#action').isHidden());
  await page.keyboard.press('f');
  await waitText(page, 'fly', 'Land');
  await page.keyboard.down('Space');
  await page.waitForTimeout(960);
  await page.keyboard.up('Space');
  await picture(page, 'wings');
  await page.keyboard.down('q');
  await page.waitForTimeout(500);
  await page.keyboard.up('q');
  await page.keyboard.press('f');
  await game(page).locator('#fly:enabled').waitFor();
  await page.keyboard.down('Shift');
  await page.keyboard.down('w');
  await page.waitForTimeout(800);
  await page.keyboard.press('Space');
  await page.waitForTimeout(700);
  await page.keyboard.up('Shift');
  await page.keyboard.up('w');
  assert.ok(
    await game(page)
      .locator('.meter i')
      .evaluate((el) => parseFloat(el.style.transform.split('(')[1]) < 0.98),
  );
  await page.mouse.move(499, 249);
  await page.mouse.down();
  await page.mouse.move(705, 299, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(350);
  await picture(page, 'market');
  await page.keyboard.press('r');
  await game(page).locator('#hide').click();
  await waitText(page, 'role', 'Hider');
  assert.ok(await game(page).locator('#action').isHidden());
  await game(page).locator('h1').filter({ hasText: 'Seekers win' }).waitFor();
  await picture(page, 'end');
  console.log(
    'Desktop: coat reload, pointer lock and release, both roles, sprint, jump, flight, dive, AI tag and result.',
  );
  await page.close();
  page = await visit(browser, url, true);
  await picture(page, 'portrait');
  await game(page).locator('#hide').tap();
  await waitText(page, 'role', 'Hider');
  const touch = await page.context().newCDPSession(page);
  const input = (type, ...touchPoints) => touch.send('Input.dispatchTouchEvent', { type, touchPoints });
  for (const id of ['pad', 'jump', 'fly'])
    assert.ok(
      await game(page)
        .locator('#' + id)
        .isVisible(),
      id,
    );
  assert.ok(await game(page).locator('#action').isHidden());
  const stick = await center(game(page).locator('#pad'));
  const steer = { id: 1, x: stick.x - 45, y: stick.y + 18 };
  await input('touchStart', steer);
  try {
    await waitText(page, 'action', 'Hide');
  } finally {
    await input('touchEnd');
  }
  await game(page).locator('#action').tap();
  await waitText(page, 'action', 'Exit');
  await waitText(page, 'tip', 'Hidden');
  await game(page).locator('#shade.boxed').waitFor();
  await view(page).evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
  await page.waitForTimeout(490);
  await picture(page, 'box');
  assert.ok(await game(page).locator('#pad').isHidden());
  assert.ok(await game(page).locator('#fly').isHidden());
  await game(page).locator('#action').tap();
  await waitText(page, 'action', /\ds/);
  await page.setViewportSize({ width: 844, height: 390 });
  await game(page).locator('#pad').waitFor();
  const joystick = await center(game(page).locator('#pad'));
  const forward = { ...joystick, id: 2, y: joystick.y - 42 };
  const look = { id: 3, x: 412, y: 207 };
  const jump = { id: 4, ...(await center(game(page).locator('#jump'))) };
  await input('touchStart', forward, look, jump);
  await input('touchMove', forward, { ...look, x: 512, y: 232 }, jump);
  assert.ok(
    await game(page)
      .locator('#pad i')
      .evaluate((e) => !!e.style.transform),
  );
  assert.ok(
    await game(page)
      .locator('#jump')
      .evaluate((e) => e.classList.contains('down')),
  );
  await view(page).evaluate(
    () =>
      new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
      ),
  );
  await page.waitForTimeout(780);
  await picture(page, 'landscape');
  await input('touchCancel');
  assert.equal(
    await game(page)
      .locator('#pad i')
      .evaluate((e) => e.style.transform),
    '',
  );
  assert.equal(
    await game(page)
      .locator('#jump')
      .evaluate((e) => e.classList.contains('down')),
    false,
  );
  assert.ok(await view(page).evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
  console.log(
    'Touch: both orientations, entering and leaving cover, independent steering, look and jump with three simultaneous fingers.',
  );
} catch (error) {
  if (page && !page.isClosed()) await picture(page, 'fail-solo').catch(() => {});
  throw error;
} finally {
  await browser.close();
}
