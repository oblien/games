import assert from 'node:assert/strict';
import { launch } from './browser.mjs';
import { offlineAtlas } from './site.mjs';

const maps = [
  ['/map/', 'Ered Luin', 'middle-earth', 5000, 4344, 5],
  ['/map/beleriand/', 'Adurant', 'beleriand', 3000, 2211, 4],
  ['/map/numenor/', 'Armenelos'],
];

// Check the complete tile pyramid, including corners the initial view never requests.
async function checkTiles(page, name, width, height, maxZoom) {
  const urls = [];
  for (let z = 0; z <= maxZoom; z++) {
    const span = 256 * 2 ** (maxZoom - z);
    for (let x = 0; x < Math.ceil(width / span); x++) {
      for (let y = 0; y < Math.ceil(height / span); y++) {
        urls.push('/maps/' + name + '/' + z + '/' + x + '/' + y + '.webp');
      }
    }
  }
  await page.evaluate(async (paths) => {
    for (let i = 0; i < paths.length; i += 8) {
      await Promise.all(paths.slice(i, i + 8).map(async (path) => {
        const img = new Image();
        img.src = path;
        await img.decode().catch(() => { throw Error('Cannot decode ' + path); });
      }));
    }
  }, urls);
  return urls.length;
}

async function testAtlas(page, origin, [path, place, ...tiles]) {
  await page.goto(origin + path);
  await page.waitForSelector('#loading.done', { state: 'attached' });
  assert.equal(await page.evaluate(() => navigator.onLine), false);
  const canvas = page.locator('canvas:visible').first();
  await canvas.waitFor();
  const dist = await page.evaluate(() => window.atlasMap.controls.goal.dist);
  await page.locator('#nav-in').click();
  await page.waitForFunction((d) => window.atlasMap.controls.goal.dist < d, dist);
  await page.locator('[data-panel="search"]').first().click();
  await page.locator('#search').fill(place);
  await page.locator('#results [role="option"]').filter({ hasText: place }).first().click();
  await page.waitForFunction((name) => document.querySelector('#d-name').textContent === name, place);
  await page.locator('#d-close').click();
  await page.locator('[data-panel="layers"]').first().click();
  await page.locator('#opt-labels').uncheck();
  await page.locator('#opt-labels').check();
  await page.locator('[data-panel="layers"]').first().click();
  let count = 0;
  if (tiles.length) {
    await page.locator('[data-style="drawn"]:visible').first().click();
    await page.locator('.leaflet-tile-loaded').first().waitFor();
    await page.mouse.move(770, 440);
    await page.mouse.down();
    await page.mouse.move(640, 360, { steps: 8 });
    await page.mouse.up();
    await page.locator('#nav-out').click();
    count = await checkTiles(page, ...tiles);
    await page.locator('[data-style="3d"]:visible').first().click();
    await canvas.waitFor();
  }
  console.log('PASS', path, place, '·', count, 'drawn tiles decoded');
}

export async function openAtlas(test = false) {
  const browser = await launch({ headless: test, offline: true });
  try {
    const issues = new Set();
    const report = (s) => test ? issues.add(s) : console.warn(s);
    const { context, origin } = await offlineAtlas(browser, report, test ? { width: 1440, height: 900 } : null);
    const page = await context.newPage();
    page.on('pageerror', (err) => report(err.message));
    page.on('response', (r) => {
      if (r.status() >= 400) report(r.status() + ' ' + r.url());
    });
    if (test) {
      page.setDefaultTimeout(20000);
      for (const atlas of maps) await testAtlas(page, origin, atlas);
      assert.deepEqual([...issues], []);
    } else {
      page.once('close', () => browser.close().catch(() => {}));
      await page.goto(origin + '/map/', { waitUntil: 'domcontentloaded' });
    }
  } catch (error) {
    await browser.close();
    throw error;
  }
  if (test) await browser.close();
}
