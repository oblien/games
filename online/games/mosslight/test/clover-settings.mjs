// End-to-end integration of the island, the arena and the bay on one device.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';

const offline = process.argv.includes('--offline');
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ['--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({
  viewport: offline ? { width: 390, height: 844 } : { width: 920, height: 620 },
  hasTouch: offline,
  isMobile: offline,
});
const errors = [];
let server;
try {
  page.setDefaultTimeout(105000);
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-360));
  });
  let url;
  if (offline) {
    url = new URL('../dist/solo.html', import.meta.url).href;
    await page.context().setOffline(true);
    page.on('request', (req) => {
      if (/^https?:/.test(req.url())) errors.push(req.url());
    });
  } else {
    server = spawn(process.execPath, ['dist/wifi/server.cjs'], {
      env: { ...process.env, MOSSLIGHT_LOCAL: '1', PORT: '0' },
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    const [data] = await once(server.stdout, 'data');
    url = data.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  }
  const scope = offline ? page.frameLocator('#game') : page;
  const el = (s) => scope.locator(s);
  const tap = (s) => el(s).first()[offline ? 'tap' : 'click']();
  const match = (s, hasText) => el(s).filter({ hasText }).waitFor();
  const act = (id) => tap('[data-bay="' + id + '"]:visible');
  const pressed = async (i) =>
    assert.equal(await el('[data-bay=quality' + i + ']').getAttribute('aria-pressed'), 'true');
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await tap('#journal');
  await match('#graphics', 'Auto');
  assert.equal(await el('#islandOptions').count(), 0);
  await tap('#graphics');
  await act('quality2');
  await act('close');
  await tap('#journal');
  await match('#graphics', 'Balanced');
  await tap('#bayTravel');
  await el('#cb-home').waitFor();
  await act('settings');
  await pressed(2);
  await act('quality3');
  await act('close');
  await el('#cb-home').waitFor();
  await act('map');
  await act('return');
  await act('home');
  await tap('#journal');
  await match('#graphics', 'Lite');
  console.log('Balanced from the island reached the bay. Lite reached the journal.');
  await tap('#battleTravel');
  await tap('#battleGame #help');
  await match('#battleGame #quality', 'Performance');
  await tap('#battleGame #quality');
  await match('#battleGame #quality', 'Auto');
  await tap('#battleGame #quality');
  await match('#battleGame #quality', 'High');
  await tap('#battleGame #back');
  await tap('#battleGame #classic');
  await tap('#journal');
  await match('#graphics', 'High');
  console.log('Arena Performance matched Lite. High reached the journal.');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await tap('#bayTrip');
  await el('#cb-home').waitFor();
  await act('settings');
  await pressed(1);
  await act('quality0');
  await act('close');
  await el('#cb-home').waitFor();
  assert.deepEqual(errors, []);
  console.log(
    offline ? 'Offline touch' : 'Wi-Fi keyboard',
    'preserved High through reload and returned to Auto.',
  );
} catch (err) {
  console.error(errors);
  if (process.env.ONVO_GAME_CAPTURES)
    await page
      .screenshot({ path: process.env.ONVO_GAME_CAPTURES + '/settings-failure.png' })
      .catch(() => {});
  throw err;
} finally {
  await browser.close();
  server?.kill();
}
