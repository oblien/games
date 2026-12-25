import { previewOrigin } from '../../../test-target.mjs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { forest } from '../mosslight/island.js';
import { burnAge, burnTime } from '../mosslight/groves.js';

const origin = previewOrigin;
const url = origin
  ? origin + '/game/mosslight'
  : pathToFileURL(join(import.meta.dirname, '../dist/solo.html')).href;
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 1152, height: 690 } });
page.setDefaultTimeout(30000);
const errors = [];
page.on('pageerror', (err) => errors.push(err.message));
const view = page.frameLocator('#game');
const el = (id) => view.locator('#' + id);
const seen = (id, hasText) => el(id).filter({ hasText }).waitFor();
const key = (k) => page.keyboard.press(k);
const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('onvo:game:mosslight')));
const capture = async (name) => {
  if (process.env.ONVO_GAME_CAPTURES)
    await page.screenshot({ path: join(process.env.ONVO_GAME_CAPTURES, name + '.png') });
};
async function travel(k) {
  await el('journal').click();
  await view.locator('[data-travel="' + k + '"]').click();
}
async function fly(k) {
  await travel(k);
  await seen('use', 'Ride');
  await el('use').click();
  await seen('routeText', '21 m');
}
async function shoot() {
  await key('y');
  await el('reticle[data-focus=tree]').waitFor();
  await key('e');
}
try {
  await page.goto(url);
  await page.locator('#bar').waitFor();
  await key('t');
  await seen('use', 'Ride');
  await key('e');
  await seen('routeText', '21 m');
  await key('p');
  await seen('use', 'Untie');
  const park = (await save()).parked[0];
  assert.ok(forest[park[6]]?.post);
  await page.waitForTimeout(2100);
  await capture('tether');
  await el('journal').click();
  await el('home').click();
  await seen('use', 'Gather');
  await page.reload();
  await page.locator('#bar').waitFor();
  await travel('parked');
  await seen('use', 'Untie');
  assert.deepEqual((await save()).parked[0], park);
  await key('e');
  await seen('routeText', '21 m');
  assert.deepEqual((await save()).parked, []);
  console.log('Tether and return survived leaving the island and a full reload.');
  await fly('fire');
  await shoot();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('onvo:game:mosslight')).burns?.length);
  const fire = (await save()).burns;
  const tree = fire.find(([id]) => forest[id].post);
  assert.ok(tree);
  await page.waitForTimeout(2400);
  await capture('burning-grove');
  await page.waitForFunction((at) => Date.now() - at > 10200, tree[1]);
  assert.ok(burnAge(await save(), tree[0], Date.now()) >= burnTime);
  await capture('charred-grove');
  await fly('frost');
  await shoot();
  await page.waitForFunction(
    () => JSON.parse(localStorage.getItem('onvo:game:mosslight')).burns.length === 0,
  );
  await page.waitForTimeout(1900);
  await capture('restored-grove');
  console.log('Cinder burned the tree down and Skadi restored the stump.');
  await fly('storm');
  await shoot();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('onvo:game:mosslight')).burns.length);
  const broken = (await save()).burns;
  assert.ok(
    broken.every(
      ([i]) => forest[i].kind === 'crate' && burnAge({ burns: broken }, i, Date.now()) >= burnTime,
    ),
  );
  await capture('crates');
  assert.deepEqual(errors, []);
  console.log('Veyra shattered supply crates. No browser errors.');
} catch (err) {
  console.error(errors);
  await capture('grove-error');
  throw err;
} finally {
  await browser.close();
}
