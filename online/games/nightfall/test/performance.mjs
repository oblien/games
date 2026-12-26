import { testOrigin } from '../../../test-target.mjs';
import { visit, resume, game, browse, errors } from './browser.mjs';
import assert from 'node:assert/strict';
const url = (testOrigin) + '/game/nightfall';
for (const mobile of [false, true]) {
  const b = await browse(mobile ? 2 : 1);
  try {
    const p = await visit(b, url, mobile, mobile ? 2 : 1);
    const get = (k) => game(p).locator(k);
    const tap = async (k) => (mobile ? get(k).tap() : get(k).click());
    await tap('#join');
    await p.click('#create');
    await p.waitForSelector('#roster');
    await resume(p, mobile);
    await get('#lobby').waitFor();
    await p.waitForTimeout(980);
    // Observe actual draws, including the intentional reduced rate behind the map.
    await get('#world').evaluate((canvas) => {
      const c = canvas.getContext('2d'),
        real = c.drawImage;
      window.samples = [];
      c.drawImage = function (...args) {
        if (args.length === 9 && args[0].width > 2000) window.samples.push(performance.now());
        return real.apply(this, args);
      };
    });
    for (const k of ['KeyD', 'KeyA', 'KeyS', 'KeyW']) {
      await p.keyboard.down(k);
      await p.waitForTimeout(1770);
      await p.keyboard.up(k);
    }
    const report = await get('#world').evaluate((c) => {
      const a = window.samples,
        ms = a
          .slice(1)
          .map((t, j) => t - a[j])
          .sort((a, b) => a - b);
      window.samples = [];
      return {
        viewport: [innerWidth, innerHeight],
        ratio: devicePixelRatio,
        canvas: [c.width, c.height],
        fps: Math.round(((a.length - 1) * 1000) / (a.at(-1) - a[0])),
        p95: Math.round(ms[Math.floor(ms.length * 0.95)]),
        over100: ms.filter((n) => n > 100).length,
      };
    });
    console.log(JSON.stringify(report));
    assert.ok(report.fps >= 24, 'Expected responsive traversal in an isolated run');
    await tap('#map');
    await get('.blueprint').waitFor();
    await get('#world').evaluate(() => (window.samples = []));
    await p.waitForTimeout(900);
    const count = await get('#world').evaluate(() => window.samples.length);
    console.log('Draws with map open', count);
    await tap('#close');
    await p.close();
  } finally {
    await b.close();
  }
}
assert.deepEqual(errors, []);
