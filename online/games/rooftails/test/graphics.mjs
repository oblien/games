import { choose } from '../../../test-target.mjs';
import { browse, game, picture } from './browser.mjs';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
const browser = await browse();
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const failures = [];
  p.on('pageerror', (e) => failures.push(e.message));
  p.on('console', (e) => {
    if (e.type() === 'error') failures.push(e.text().slice(-135));
  });
  // Observe actual GPU commands from the game frame without exposing debug APIs in a release.
  await p.addInitScript(() => {
    if (window === window.top) return;
    const probe = (window.drawProbe = { mirrors: 0, rain: 0 });
    const proto = WebGL2RenderingContext.prototype;
    const viewport = proto.viewport,
      arrays = proto.drawArrays;
    proto.viewport = function (x, y, w, h) {
      if (w > 5 && w < this.canvas.width * 0.5) probe.mirrors++;
      return viewport.call(this, x, y, w, h);
    };
    proto.drawArrays = function (...args) {
      if (args[0] === this.LINES) probe.rain++;
      return arrays.apply(this, args);
    };
  });
  await p.goto(pathToFileURL(process.cwd() + '/dist/solo.html').href);
  const view = game(p).locator('canvas');
  const read = () => view.evaluate((c) => ({ ...window.drawProbe, w: c.width }));
  const wait = () =>
    view.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
  await p.tap('#identity');
  await p.locator('#graphics').waitFor();
  await choose(p.locator('#graphics-resolution'), 'low');
  await choose(p.locator('#graphics-reflections'), 'off');
  await p.uncheck('#graphics-rain');
  await p.check('#graphics-fps');
  await picture(p, 'graphics');
  await p.tap('#resume');
  await wait();
  await game(p).locator('#fps').filter({ hasText: 'FPS' }).waitFor();
  const before = await read();
  assert.ok(before.w < 260);
  await view.focus();
  await p.keyboard.down('ArrowLeft');
  await wait();
  await wait();
  await p.keyboard.up('ArrowLeft');
  const after = await read();
  assert.equal(after.mirrors, before.mirrors);
  assert.equal(after.rain, before.rain);
  await p.reload();
  await p.tap('#identity');
  await p.locator('#graphics').waitFor();
  assert.equal(await p.inputValue('#graphics-reflections'), 'off');
  assert.equal(await p.isChecked('#graphics-rain'), false);
  assert.equal(await p.isChecked('#graphics-fps'), true);
  const reloaded = await read();
  await choose(p.locator('#graphics-resolution'), 'high');
  await choose(p.locator('#graphics-reflections'), 'on');
  await p.check('#graphics-rain');
  await p.uncheck('#graphics-fps');
  await p.tap('#resume');
  await wait();
  const enabled = await read();
  assert.ok(enabled.mirrors > reloaded.mirrors && enabled.rain > reloaded.rain);
  assert.ok(enabled.w > 350);
  assert.ok(await game(p).locator('#fps').isHidden());
  assert.deepEqual(failures, []);
  console.log(
    'Graphics verified on a touch viewport. Changes persisted. Actual WebGL passes and output width',
    before,
    after,
    enabled,
  );
} finally {
  await browser.close();
}
