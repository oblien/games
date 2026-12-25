import { choose } from '../../../test-target.mjs';
import { browse, game, visit, waitText, errors } from './browser.mjs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const url = pathToFileURL(process.cwd() + '/dist/solo.html').href;
const bench = async (mobile) => {
  const dpr = mobile ? 3 : 1;
  const browser = await browse(dpr);
  try {
    const page = await visit(browser, url, mobile, dpr);
    const canvas = game(page).locator('canvas');
    async function sample(scene) {
      const metric = await canvas.evaluate(
        (canvas) =>
          new Promise((resolve) => {
            const times = [];
            const gl = canvas.getContext('webgl2');
            const original = gl.clear;
            let last,
              drew = false;
            gl.clear = function (mask) {
              drew = true;
              return original.call(this, mask);
            };
            const update = (t) => {
              if (drew) {
                if (last !== undefined && t > last) times.push(t - last);
                last = t;
                drew = false;
              }
              if (times.length < 36) return requestAnimationFrame(update);
              gl.clear = original;
              times.splice(0, 6);
              times.sort((a, b) => a - b);
              const [mid, p90, peak] = [14, 26, 29].map((i) => Math.round(times[i]));
              resolve({
                viewport: [innerWidth, innerHeight],
                dpr: devicePixelRatio,
                buffer: [canvas.width, canvas.height],
                mid,
                p90,
                peak,
                over50: times.filter((t) => t > 50).length,
              });
            };
            requestAnimationFrame(update);
          }),
      );
      console.log('SwiftShader', scene, JSON.stringify(metric));
      assert.equal(metric.dpr, dpr);
      assert.ok(metric.buffer[0] * metric.buffer[1] <= (mobile ? 870000 : 2200000));
      return metric;
    }
    const option = (key) => game(page).locator('#' + key);
    await option('options').click();
    await game(page).locator('[data-rule="head"][value="5"]').click();
    await option('apply').click();
    await option('seek').click();
    await waitText(page, 'clock', /^1:/);
    await sample('classic / auto / still');
    await canvas.focus();
    // Hold an identical turn input for both quality settings.
    await page.keyboard.down('ArrowLeft');
    await sample('classic / auto / turn');
    if (mobile) {
      const touch = await page.context().newCDPSession(page);
      const pad = await option('pad').boundingBox();
      const pt = { id: 1, x: pad.x + pad.width / 2, y: pad.y + 13 };
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] });
      await option('pad.moving').waitFor();
      await page.locator('#identity').click();
      await option('pad.moving').waitFor({ state: 'hidden', timeout: 2700 });
      await touch.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
      await page.keyboard.up('ArrowLeft');
      await sample('classic / auto / settings panel open');
      await choose(page.locator('#graphics-resolution'), 'low');
      await choose(page.locator('#graphics-reflections'), 'off');
      await page.uncheck('#graphics-rain');
      await page.tap('#resume');
      await canvas.focus();
      await page.keyboard.down('ArrowLeft');
      await sample('classic / low, dry / turn');
    }
    await page.keyboard.up('ArrowLeft');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
};
await bench(true);
await bench(false);
