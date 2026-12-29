// Play the public solo file using only controls available to a player.
// Also exercise touch tracking and sustained multi-touch input in portrait.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const out = process.env.ONVO_GAME_CAPTURES;
if (out) await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  args: [
    '--enable-unsafe-swiftshader',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
  ],
});
async function run(mobile) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1000, height: 622 },
    isMobile: mobile,
    hasTouch: mobile,
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text().slice(-800));
  });
  await page.context().setOffline(true);
  page.setDefaultTimeout(75000);
  const frame = page.frameLocator('#game');
  const get = (id) => frame.locator('#battleGame #' + id);
  const island = (id) => frame.locator('#islandGame #' + id);
  const click = (l) => l[mobile ? 'tap' : 'click']();
  const tap = (id) => click(get(id));
  const shot = async (label) => {
    if (out)
      await page.screenshot({
        path: out + '/' + (mobile ? 'phone' : 'desktop') + '-' + label + '.jpg',
        quality: 94,
      });
  };
  const keyboard = page.keyboard;
  const cdp = await page.context().newCDPSession(page);
  let holding = false;
  async function fire(on) {
    if (holding === on) return;
    if (mobile) {
      const b = await get('shoot').boundingBox();
      const finger = b ? { x: b.x + b.width * 0.5, y: b.y + b.height * 0.5, id: 1 } : null;
      if (on) assert.ok(finger);
      await cdp.send('Input.dispatchTouchEvent', {
        type: on ? 'touchStart' : 'touchEnd',
        touchPoints: on ? [finger] : [],
      });
    } else await keyboard[on ? 'down' : 'up']('f');
    holding = on;
  }
  async function until(id, re) {
    await get(id).filter({ hasText: re }).waitFor({ timeout: 155000 });
  }
  try {
    await page.goto(new URL('../dist/solo.html', import.meta.url).href);
    await click(island('use'));
    await island('qty').filter({ hasText: '1' }).waitFor();
    await click(island('royale'));
    await tap('hunt');
    assert.equal(await get('hunt').getAttribute('aria-pressed'), 'true');
    await tap('difficulty');
    await tap('difficulty');
    await until('difficulty', 'Relaxed');
    await shot('hunt');
    await tap('solo');
    await until('bossName', /Cinder/);
    assert.equal(await get('battle').locator('canvas').count(), 1);
    if (!mobile) await keyboard.press('y');
    await until('track', 'Locked');
    await shot('spawn');
    await fire(true);
    await until('kills', /^1$/);
    await fire(false);
    await get('ride').waitFor();
    if (mobile) await tap('ride');
    else await keyboard.press('t');
    await until('weapon', 'Cinder');
    await fire(true);
    await until('bossName', 'Skadi');
    await shot('ride');
    await until('kills', /^2$/);
    await until('bossName', 'Veyra');
    await shot('storm');
    await until('placement', /Dragons bonded/i);
    await fire(false);
    assert.equal(await get('stats').locator('b').first().textContent(), '3');
    assert.equal(await get('medals').locator('span').count(), 3);
    await get('medals').evaluate((el) =>
      Promise.all(el.getAnimations({ subtree: true }).map((anim) => anim.finished)),
    );
    await shot('victory');
    await tap('return');
    await island('view').waitFor();
    assert.equal(await island('qty').textContent(), '1');
    await click(island('journal'));
    await island('bondList').waitFor();
    assert.equal(await island('bondList').locator('button:visible').count(), 3);
    await shot('bonded');
    await click(island('bondList').locator('[data-call="0"]'));
    await island('saddleTools').waitFor();
    await island('use').filter({ hasText: 'Flame' }).waitFor();
    await shot('summoned');
    console.log(
      mobile ? 'Phone' : 'Desktop',
      'defeated all three dragons, rode in combat and called Cinder at home',
    );
    assert.deepEqual(errors, []);
  } catch (e) {
    await shot('error').catch(() => {});
    console.error(errors.slice(-4));
    throw e;
  } finally {
    await page.close();
  }
}
try {
  if (!process.argv.includes('--phone')) await run(false);
  if (!process.argv.includes('--desktop')) await run(true);
} finally {
  await browser.close();
}
