// node shots.mjs <name> <sizes> : runs the scenes of scenes.mjs in every size, one browser
import { withBrowser } from '/home/games/online/testkit/browser.mjs';
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const D = import.meta.dirname, SIZES = { small: [320, 568, 1], phone: [390, 780, 1], landscape: [780, 390, 1], desktop: [1280, 720, 0] };
const [, , only = '', sizes = 'phone,small,landscape,desktop', out = 'a'] = process.argv;
const { scenes } = await import(pathToFileURL(D + '/scenes.mjs').href);
mkdirSync(D + '/pics', { recursive: true });
const pick = only && only !== 'all' ? only.split(',') : Object.keys(scenes);
await withBrowser(async (browser) => {
  await Promise.all(sizes.split(',').map(async (name) => {
    const [width, height, touch] = SIZES[name];
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: !!touch, isMobile: !!touch, deviceScaleFactor: 1 });
    page.on('pageerror', (e) => console.log(name, 'PAGE ERROR', e.message, (e.stack ?? '').split('\n')[1]));
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(name, m.type(), m.text().slice(0, 300)));
    await page.addInitScript(() => (window.__QA__ = true));
    await page.goto(pathToFileURL(D + '/out/index.html').href);
    for (const s of pick) {
      try {
        await scenes[s](page, { touch: !!touch, name, shot: (tag = '') => page.screenshot({ path: `${D}/pics/${out}-${s}${tag}-${name}.png` }) });
      } catch (e) {
        console.log(name, s, 'FAILED', e.message.slice(0, 400));
      }
    }
    // What sticks out of the screen or is too small for a finger
    await page.close();
  }));
}, { seconds: 100 });
