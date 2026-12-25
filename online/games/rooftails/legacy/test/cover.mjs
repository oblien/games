import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { writeFile } from 'node:fs/promises';
// Capture the actual game canvas before the shared player and HUD overlays.
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  page.on('pageerror', (e) => console.error(e.message));
  await page.goto(pathToFileURL(process.cwd() + '/dist/solo.html').href);
  await page.waitForSelector('#bar:not([hidden])');
  const canvas = page.frameLocator('#game').locator('canvas');
  await canvas.waitFor();
  await page.waitForTimeout(650);
  const image = await canvas.evaluate(
    (e) => new Promise((resolve) => requestAnimationFrame(() => resolve(e.toDataURL('image/jpeg', 0.955)))),
  );
  await writeFile('art/cover.jpg', Buffer.from(image.split(',')[1], 'base64'));
} finally {
  await browser.close();
}
