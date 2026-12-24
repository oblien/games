import { browse, game, visit, errors, waitText, picture } from './browser.mjs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const browser = await browse(),
  url = pathToFileURL(process.cwd() + '/dist/solo.html').href;
let page;
try {
  page = await visit(browser, url, true);
  const frame = game(page),
    by = (q) => frame.locator(q),
    choose = (key, value) => by('[data-rule="' + key + '"][value="' + value + '"]').tap();
  await by('#options').tap();
  await choose('mode', 1);
  await choose('head', 5);
  await choose('chase', 45);
  await choose('flight', 10);
  await picture(page, 'setup-portrait');
  await page.setViewportSize({ width: 844, height: 390 });
  const draw = () =>
    by('canvas').evaluate(
      () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
        ),
    );
  await draw();
  const edge = await by('#apply').boundingBox();
  assert.ok(edge.x + edge.width <= 844 && edge.y + edge.height <= 390);
  await by('[data-rule="chase"][value="45"][aria-pressed="true"]').waitFor();
  await page.waitForTimeout(1250);
  await picture(page, 'setup-wide');
  await by('#apply').tap();
  await waitText(page, 'options', 'Lantern Rush · 45s');
  await by('#options').tap();
  await by('#reset').tap();
  await by('#cancel').tap();
  await waitText(page, 'options', 'Lantern Rush · 45s');
  await by('#hide').tap();
  await waitText(page, 'mission', '0/3');
  await page.waitForTimeout(350);
  await picture(page, 'rush-wide');
  await page.setViewportSize({ width: 390, height: 844 });
  await draw();
  await picture(page, 'rush-portrait');
  const point = async (q, id) => {
    const p = await by(q).boundingBox();
    return { id, x: p.x + p.width / 2, y: p.y + p.height / 2 };
  };
  const touch = await page.context().newCDPSession(page);
  const input = (type, ...touchPoints) => touch.send('Input.dispatchTouchEvent', { type, touchPoints });
  await by('#fly').tap();
  await waitText(page, 'fly', 'Land');
  await waitText(page, 'jump', 'Rise');
  const rise = await point('#jump', 2);
  const move = await point('#pad', 1);
  move.y -= 36;
  await input('touchStart', move, rise);
  await page.waitForTimeout(1000);
  await input('touchEnd');
  await picture(page, 'flight-phone');
  const fuel = await by('#energy.wing .meter i').evaluate((e) => parseFloat(e.style.transform.split('(')[1]));
  assert.ok(fuel < 0.98 && fuel > 0);
  await input('touchStart', await point('#down', 3));
  await page.waitForTimeout(350);
  await input('touchEnd');
  await by('#fly').tap();
  await by('#fly:enabled').waitFor();
  await input('touchStart', { ...move, y: move.y - 14 });
  try {
    await by('#jump.primed').waitFor({ timeout: 2600 });
    const before = await by('.meter i').evaluate((e) => parseFloat(e.style.transform.split('(')[1]));
    await input('touchStart', { ...move, y: move.y - 14 }, await point('#jump', 4));
    await by('#jump.primed').waitFor({ state: 'hidden', timeout: 1600 });
    const after = await by('.meter i').evaluate((e) => parseFloat(e.style.transform.split('(')[1]));
    assert.ok(before - after > 0.18, 'Sprint + jump should launch a pounce');
  } finally {
    await input('touchEnd');
  }
  await waitText(page, 'clock', /^0:4/);
  await by('#again').tap();
  await by('#again.confirm').tap();
  await by('#options').tap();
  await choose('mode', 2);
  await by('#apply').tap();
  await by('#hide').tap();
  await waitText(page, 'alive', '2 left');
  await waitText(page, 'role', 'Seeker');
  await by('#pad').waitFor();
  await picture(page, 'pack');
  assert.deepEqual(errors, []);
  console.log(
    'Round editing in both orientations, cancelling changes, a short Lantern Rush, flight, rise and dive, two-thumb pounce, and a live Pack Hunt team change.',
  );
} catch (error) {
  if (page) await picture(page, 'fail-modes').catch(() => {});
  throw error;
} finally {
  await browser.close();
}
