import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { join } from 'node:path';

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
const errors = [];
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});
page.setDefaultTimeout(24000);
page.on('pageerror', (err) => errors.push(err.message));
page.on('request', (req) => {
  if (req.url().startsWith('http')) errors.push('Unexpected request in the offline edition');
});
const game = page.frameLocator('#game');
const el = (id) => game.locator('#' + id);
const touch = await page.context().newCDPSession(page);
const dispatch = (type, touchPoints) => touch.send('Input.dispatchTouchEvent', { type, touchPoints });

// Read the actual world-space camera direction from the view matrix in the
// test browser. No test hooks or state access are needed in the shipped game.
await page.addInitScript(() => {
  if (top === window) return;
  const gl = WebGL2RenderingContext.prototype;
  const lookup = gl.getUniformLocation,
    write = gl.uniformMatrix4fv;
  const views = new WeakSet();
  gl.getUniformLocation = function (program, name) {
    const loc = lookup.call(this, program, name);
    if (loc && name === 'viewMatrix') views.add(loc);
    return loc;
  };
  gl.uniformMatrix4fv = function (location, transpose, matrix) {
    if (views.has(location)) window.facing = { x: -matrix[2], y: -matrix[6] };
    return write.apply(this, arguments);
  };
});
const direction = () =>
  el('view').evaluate(async () => {
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return window.facing;
  });
async function swipe(from, to) {
  await dispatch('touchStart', [from]);
  await dispatch('touchMove', [to]);
  await dispatch('touchEnd', []);
  return direction();
}
async function target(id, n) {
  const b = await el(id).boundingBox();
  const { width, height } = page.viewportSize();
  assert.ok(
    b && b.x >= 0 && b.y >= 0 && b.x + b.width <= width && b.y + b.height <= height,
    'Touch target ' + id + ' must fit screen',
  );
  return { id: n, x: Math.floor(b.x + b.width / 2), y: Math.floor(b.y + b.height / 2) };
}
async function shot(name) {
  if (process.env.ONVO_GAME_CAPTURES)
    await page.screenshot({ path: join(process.env.ONVO_GAME_CAPTURES, name + '.png') });
}
try {
  await page.goto(new URL('../dist/solo.html', import.meta.url).href);
  await page.waitForSelector('#bar');
  assert.ok(await page.locator('#invite').isHidden());
  const start = { id: 0, x: 150, y: 250 },
    end = { id: 0, x: 225, y: 312 };
  const initial = await direction();
  const turned = await swipe(start, end);
  assert.ok(await el('reticle').isHidden(), 'Touch must never capture the mouse');
  assert.ok(
    turned.x > initial.x + 0.3 && turned.y < initial.y - 0.15,
    'Swipe right and down to look right and down',
  );
  const reversed = await swipe(end, start);
  assert.ok(
    Math.abs(reversed.x - initial.x) < 0.02 && Math.abs(reversed.y - initial.y) < 0.02,
    'Swiping back must restore the view',
  );
  async function mouseDrag() {
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(end.x, end.y, { steps: 4 });
    const result = await direction();
    await page.mouse.move(start.x, start.y, { steps: 4 });
    await page.mouse.up();
    return result;
  }
  const mouse = await mouseDrag();
  assert.ok(
    mouse.x > initial.x + 0.18 && mouse.y < initial.y - 0.15,
    'Mouse drag right and down must look right and down',
  );
  await page.click('#identity');
  await page.check('#invertX');
  await page.tap('#resume');
  await direction();
  const horizontal = await mouseDrag();
  assert.ok(
    horizontal.x < initial.x - 0.18 && horizontal.y < initial.y - 0.15,
    'Horizontal inversion is independent',
  );
  await page.click('#identity');
  await page.uncheck('#invertX');
  await page.check('#invertY');
  await page.tap('#resume');
  await direction();
  const vertical = await mouseDrag();
  assert.ok(
    vertical.x > initial.x + 0.18 && vertical.y > initial.y + 0.06,
    'Vertical inversion is independent',
  );
  await page.click('#identity');
  await page.uncheck('#invertY');
  await page.tap('#resume');
  await direction();
  await target('jump', 1);
  await target('build', 2);
  // Keep the stick held with the first finger through both actions.
  const thumb = await target('stick', 1);
  const gather = await target('use', 2);
  const hammer = await target('build', 2);
  await dispatch('touchStart', [thumb]);
  await dispatch('touchStart', [thumb, gather]);
  await dispatch('touchEnd', [gather]);
  await el('qty').filter({ hasText: '1' }).waitFor();
  await dispatch('touchStart', [thumb, hammer]);
  await dispatch('touchEnd', [hammer]);
  await dispatch('touchEnd', []);
  await el('tray').waitFor();
  await game.locator('[data-type="2"]').tap();
  await el('use').tap();
  await game.locator('#tray[aria-label^="1 /"]').waitFor();
  await shot('build-touch');
  await page.reload();
  await page.waitForSelector('#bar');
  await el('qty').filter({ hasText: '1' }).waitFor();
  await el('build').tap();
  await game.locator('#tray[aria-label^="1 /"]').waitFor();
  await el('remove').tap();
  await game.locator('#tray[aria-label^="0 /"]').waitFor();
  await el('build').tap();
  await el('journal').tap();
  await el('quest').filter({ hasText: '1 / 18' }).waitFor();
  await shot('journal');
  await el('home').tap();
  const route = (hasText) => el('routeText').filter({ hasText }).waitFor();
  const travel = async (name) => {
    await el('journal').tap();
    await game.locator('[data-travel="' + name + '"]').tap();
  };
  await el('fly').tap();
  await route('12 m');
  await shot('takeoff-touch');
  const climb = await target('jump', 1);
  await dispatch('touchStart', [climb]);
  await route(/(1[5-9]|[23]\d|40) m/);
  await dispatch('touchEnd', []);
  const lower = await target('down', 1);
  await dispatch('touchStart', [lower]);
  await game.locator('#fly[aria-pressed=false]').waitFor();
  await dispatch('touchEnd', []);
  await travel('rings');
  await el('use').filter({ hasText: 'Boost' }).tap();
  await route('1/9');
  await travel('range');
  await el('use').filter({ hasText: 'Pop' }).tap();
  await route('1/7');
  await shot('balloons-touch');
  await travel('chimes');
  await route('0/5');
  await shot('chimes-touch');
  await page.keyboard.down('a');
  await route('1/5');
  await page.keyboard.up('a');
  await el('journal').tap();
  await el('weather').tap();
  await el('journal').tap();
  await el('weather').filter({ hasText: 'daylight' }).waitFor();
  await el('home').tap();
  await page.setViewportSize({ width: 844, height: 390 });
  await el('view').evaluate(async () => new Promise((resolve) => requestAnimationFrame(() => resolve())));
  await target('build', 1);
  await target('use', 2);
  const stick = await target('stick', 0),
    jump = await target('jump', 1);
  const action = await el('use').elementHandle();
  const island = await action.ownerFrame();
  await dispatch('touchStart', [stick]);
  stick.y -= 41;
  await dispatch('touchMove', [stick]);
  await dispatch('touchStart', [stick, jump]);
  // The glider crosses the shard in about half a second. Check each rendered
  // frame so a long gap between locator polls cannot skip the whole prompt.
  await island.waitForFunction(
    (button) => button.textContent.includes('Gather') && button.checkVisibility({ visibilityProperty: true }),
    action,
    { polling: 'raf', timeout: 11000 },
  );
  await shot('glide-touch');
  await dispatch('touchEnd', []);
  await el('journal').tap();
  await el('home').tap();
  // The starting shard is already collected. Home now offers the parked coupe.
  await el('use').filter({ hasText: 'Drive' }).tap();
  await el('ride').waitFor();
  await el('use').filter({ hasText: 'Exit' }).tap();
  await el('ride').waitFor({ state: 'hidden' });
  await page.click('#identity');
  await page.tap('#sound');
  assert.equal(await page.locator('#sound').textContent(), 'Sound off');
  await page.tap('#reset');
  await page.tap('#reset');
  await el('qty').filter({ hasText: '0' }).waitFor();
  assert.deepEqual(errors, []);
  console.log('Offline and touch passed. Tested phone portrait and landscape, inventory, reload, movement, map and reset.');
} catch (e) {
  console.error(errors);
  await shot('solo-failure');
  throw e;
} finally {
  await browser.close();
}
