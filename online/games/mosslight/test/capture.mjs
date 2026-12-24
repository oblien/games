import { openPlayer } from '../../../test-target.mjs';
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const folder = process.env.ONVO_GAME_CAPTURES || 'dist/captures';
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
const origin = 'http://127.0.0.1:' + Number(process.env.ONVO_DEV_WEB_PORT || 39805);
try {
  for (const [id, width, height, touch] of [
    ['mosslight', 1280, 720, false],
    ['mosslight', 390, 844, true],
    ['mosslight', 844, 390, true],
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
    const response = await openPlayer(page, origin + '/game/' + id);
    assert.equal(response.status(), 200);
    await page.waitForSelector('#bar');
    await page.screenshot({ path: join(folder, id + '-' + width + '.png') });
    if (!touch) {
      // Capture the real scene without ONVO or in-game controls. No compositing.
      if (id === 'mosslight')
        await page
          .frameLocator('#game')
          .locator('#hud')
          .evaluate((el) => (el.hidden = true));
      await page.addStyleTag({ content: '#bar{display:none!important}' });
      await page.screenshot({ path: join(folder, id + '.jpg'), quality: 92 });
      if (id === 'mosslight') {
        const frame = page.frameLocator('#game');
        await frame.locator('#hud').evaluate((el) => (el.hidden = false));
        await frame.locator('#fly').click();
        await frame.locator('#routeText').filter({ hasText: '12 m' }).waitFor();
        await frame.locator('#hud').evaluate((el) => (el.hidden = true));
        await page.screenshot({ path: join(folder, 'flight.jpg'), quality: 94 });
      }
    }
    await page.close();
  }
  console.log('Saved player and cover captures to ' + folder);
} finally {
  await browser.close();
}
