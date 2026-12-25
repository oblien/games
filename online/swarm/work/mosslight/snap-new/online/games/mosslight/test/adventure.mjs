import { previewOrigin } from '../../../test-target.mjs';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { join } from 'node:path';

// Play from the controls in a fresh browser profile. This run never creates a guest.
const preview = previewOrigin;
const target = preview
  ? preview + '/game/mosslight'
  : new URL('../dist/solo.html', import.meta.url).href;
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});
const errors = [];
page.on('pageerror', (err) => errors.push(err.message));
page.setDefaultTimeout(16000);
const frame = page.frameLocator('#game');
const el = (id) => frame.locator('#' + id);
const see = (id, hasText) => el(id).filter({ hasText }).waitFor();
const travel = async (name) => {
  await el('journal').tap();
  await frame.locator('[data-travel="' + name + '"]').tap();
};
const action = (label) => el('use').filter({ hasText: label }).tap();
const shot = async (name) => {
  if (process.env.ONVO_GAME_CAPTURES)
    await page.screenshot({ path: join(process.env.ONVO_GAME_CAPTURES, name + '.png') });
};
try {
  await page.goto(target);
  await page.waitForSelector('#bar');
  for (let i = 1; i <= 9; i++) {
    await travel('rings');
    await action('Boost');
    await see('routeText', i === 9 ? 'Trail complete' : i + '/9');
  }
  await shot('complete');
  await travel('rings');
  await see('routeText', '0/9');
  console.log('All nine rings crossed and replayed.');
  for (let i = 1; i <= 3; i++) {
    await travel('chests');
    await action('Open');
    await see('message', i === 3 ? 'All three sky treasures' : i + ' / 3');
  }
  console.log('All three treasure chests opened.');
  await travel('range');
  await see('routeText', '0/7');
  await shot('range');
  // Tap a balloon directly, then use the action button for the others.
  await el('view').tap({ position: { x: 195, y: 330 } });
  await see('routeText', '1/7');
  for (let i = 2; i <= 7; i++) {
    // Wait one firing interval between shots.
    await page.waitForTimeout(300);
    await action('Pop');
    await see('routeText', i === 7 ? 'Range clear' : i + '/7');
  }
  await action('Replay');
  await see('routeText', '0/7');
  console.log('Seven balloons popped using direct aim and the action button. Replay refilled the range.');
  await travel('fish');
  await action('Fish');
  await el('cast').waitFor();
  await travel('duck');
  await action('Befriend');
  await see('message', 'new friend');
  await travel('duck');
  await action('Reunite');
  await see('message', 'reunited');
  await travel('shrine');
  await action('Gather');
  await see('qty', '1');
  await travel('spring');
  await el('fly').tap();
  await see('routeText', '12 m');
  assert.deepEqual(errors, []);
  console.log('Creek fishing, escort, shard collection and flight from the spring garden passed.');
} catch (error) {
  console.error(errors);
  await shot('adventure-failure');
  throw error;
} finally {
  await browser.close();
}
