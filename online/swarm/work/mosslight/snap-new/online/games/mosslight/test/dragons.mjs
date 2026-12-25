import { openPlayer, testOrigin } from '../../../test-target.mjs';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { join } from 'node:path';

const origin = testOrigin;
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
});
const errors = [],
  pages = [];
const capture = async (page, name) => {
  if (process.env.ONVO_GAME_CAPTURES)
    await page.screenshot({ path: join(process.env.ONVO_GAME_CAPTURES, name + '.png') });
};
async function open(url, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1152, height: 690 },
    isMobile: mobile,
    hasTouch: mobile,
  });
  pages.push(page);
  page.setDefaultTimeout(36000);
  page.on('pageerror', (err) => errors.push(err.message));
  const view = page.frameLocator('#game');
  const el = (id) => view.locator('#' + id);
  const tap = (loc) => (mobile ? loc.tap() : loc.click());
  const press = (id) => tap(el(id));
  const seen = (id, hasText) => el(id).filter({ hasText }).waitFor();
  const travel = async (k) => {
    await press('journal');
    await tap(view.locator('[data-travel="' + k + '"]'));
  };
  // Exercise the real GPU path. A changed shrine counter alone cannot prove
  // a plume was drawn, or that it lasted longer than one cast.
  if (!mobile)
    await page.addInitScript(() => {
      if (window === top) return;
      const gl = WebGL2RenderingContext.prototype;
      const lookup = gl.getUniformLocation,
        set = gl.uniform1f;
      const ages = new WeakSet();
      gl.getUniformLocation = function (program, key) {
        const location = lookup.call(this, program, key);
        if (location && key === 'age') ages.add(location);
        return location;
      };
      gl.uniform1f = function (location, value) {
        if (ages.has(location)) window.maxBreathAge = Math.max(window.maxBreathAge || 0, value);
        return set.call(this, location, value);
      };
    });
  await openPlayer(page, url);
  await page.locator('#bar').waitFor();
  return { page, el, press, seen, travel };
}
try {
  const host = await open(origin + '/game/mosslight', false);
  await host.page.click('#invite');
  await host.page.click('#create');
  await host.page.waitForSelector('#roster');
  const url = new URL(await host.page.locator('#link').inputValue());
  assert.equal(url.origin, origin);
  const guest = await open(url.href, true);
  await guest.page.tap('#create');
  for (const p of pages) await p.locator('#count').filter({ hasText: '2' }).waitFor();
  await host.page.click('#resume');
  await host.page.keyboard.press('t');
  await host.seen('use', 'Ride');
  await guest.travel('frost');
  await guest.seen('use', 'Ride');
  await host.page.keyboard.press('e');
  await guest.press('use');
  await host.seen('routeText', 'Cinder · 21 m');
  await guest.seen('routeText', 'Skadi · 21 m');
  if (process.argv.includes('--duel')) {
    for (const p of [host, guest]) await p.seen('health', '100');
    await Promise.all([host.page.keyboard.press('y'), guest.press('lockDragon')]);
    for (const p of [host, guest]) await p.el('reticle[data-focus="rival"]').waitFor();
    await guest.press('use');
    await host.seen('health', '80');
    await host.page.keyboard.down('e');
    await guest.seen('health', /^80$/);
    await capture(host.page, 'duel');
    await capture(guest.page, 'duel-touch');
    await guest.seen('health', /^0$/);
    await host.page.keyboard.up('e');
    await guest.page.keyboard.press('f');
    await guest.seen('use', 'Rest');
    await guest.page.waitForTimeout(1000);
    await capture(guest.page, 'recovering');
    await guest.press('use');
    await guest.el('saddleTools').waitFor({ state: 'hidden' });
    await guest.seen('use', 'Ride');
    await guest.press('use');
    await guest.seen('health', '100');
    await guest.press('hitch');
    await guest.seen('use', 'Untie');
    await guest.page.waitForTimeout(1400);
    await capture(guest.page, 'tied-touch');
    await guest.press('use');
    await guest.seen('health', '100');
    console.log(
      'Both riders took damage, one dragon went down, its rider survived, and recovery, tether and remount passed.',
    );
  } else {
    await guest.press('dragonCamera');
    await guest.el('dragonCamera[aria-pressed=true]').waitFor();
    await host.page.mouse.click(545, 293);
    await host.el('captured').waitFor();
    const canvas = host.el('view');
    assert.ok(await canvas.evaluate((node) => document.pointerLockElement === node));
    assert.equal(await canvas.evaluate(() => window.maxBreathAge), undefined);
    assert.equal(await canvas.evaluate((node) => getComputedStyle(node).cursor), 'none');
    await host.page.mouse.click(545, 293);
    await host.el('captured').waitFor({ state: 'hidden' });
    await host.page.mouse.click(545, 293);
    await host.el('captured').waitFor();
    assert.ok(await canvas.evaluate((node) => document.pointerLockElement === node));
    assert.equal(await canvas.evaluate(() => window.maxBreathAge), undefined);
    await host.seen('routeText', '29 m to go');
    await Promise.all([host.page.keyboard.down('e'), guest.press('use')]);
    for (const p of [host, guest]) await p.seen('routeText', '75 m to go');
    const frame = await (await canvas.elementHandle()).ownerFrame();
    await frame.waitForFunction(() => window.maxBreathAge > 1.55);
    await capture(host.page, 'dragon-breath');
    await host.page.keyboard.up('e');
    await host.page.keyboard.press('c');
    await host.el('captured').waitFor({ state: 'hidden' });
    await host.page.mouse.click(545, 293);
    await host.el('captured').waitFor();
    await host.page.mouse.click(545, 293, { button: 'right' });
    await host.el('captured').waitFor({ state: 'hidden' });
    assert.ok(await canvas.evaluate(() => document.pointerLockElement === null));
    console.log('Mouse capture, sustained flame, both cursor releases and simultaneous touch cast passed.');
    async function upper(player) {
      await player.page.keyboard.down('w');
      await player.seen('routeText', /· [23]\d m to go/);
      await player.page.keyboard.up('w');
      await player.page.waitForTimeout(650);
      await player.press('use');
      await player.seen('routeText', '2/2');
    }
    await upper(host);
    await upper(guest);
    await host.press('leaveDragon');
    await host.el('saddleTools').waitFor({ state: 'hidden' });
    await host.press('journal');
    await host.seen('awakened', '4 / 6');
    await host.press('x');
    console.log('Both high shrines synced. Landing and dismount passed.');
    await guest.travel('storm');
    await guest.press('use');
    await guest.seen('routeText', 'Veyra · 21 m');
    await guest.press('use');
    await guest.seen('routeText', '75 m to go');
    await upper(guest);
    await guest.press('surge');
    await guest.el('surge[data-resting=true]').waitFor();
    await host.press('journal');
    await host.seen('awakened', '6 / 6');
    await capture(guest.page, 'storm-complete');
    await capture(host.page, 'dragon-journal');
    await host.press('resetDragon');
    await host.seen('awakened', '0 / 6');
    await guest.press('journal');
    await guest.seen('awakened', '0 / 6');
    console.log('Storm updraft, dash, all six shrines, reset and travel back to the meadow passed.');
  }
  for (const p of [guest, host]) {
    if (process.argv.includes('--duel')) await p.press('journal');
    await p.press('home');
    await p.seen('use', 'Gather');
    await p.page.click('#people');
    await p.page.click('#leave');
  }
  assert.deepEqual(errors, []);
} catch (err) {
  console.error(errors);
  for (const [i, page] of pages.entries()) await capture(page, 'dragon-error' + i).catch(() => {});
  throw err;
} finally {
  await browser.close();
}
