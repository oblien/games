// The browser joins a second process. Advance the host clock by hand so the
// test still exercises the same drop on a slow software graphics backend.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { server, until } from './lan-session.mjs';
import { ARENA } from '../mosslight/royale/island-field.js';
import { distance } from '../mosslight/royale/map.js';
import { mapCenter, mapSize } from '../mosslight/royale/deployment.js';

const folder = process.env.ONVO_GAME_CAPTURES;
if (folder) await mkdir(folder, { recursive: true });
const lab = await server(true);
let browser, page, heartbeat;
const errors = [];
const shot = async (n) => {
  if (folder) await page.screenshot({ path: folder + '/' + n + '.jpg', quality: 94, timeout: 60000 });
};
try {
  const host = await lab.join('Oak');
  browser = await chromium.launch({
    executablePath: process.env.CHROME,
    args: ['--enable-unsafe-swiftshader', '--disable-background-timer-throttling'],
  });
  page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  page.setDefaultTimeout(75000);
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-300));
  });
  const get = (id) => page.locator('#battleGame #' + id);
  await page.goto(lab.invite);
  await until(() => host.game.snapshot.players.length === 2, 'phone admission', 90000);
  const net = host.room;
  net.show('lobby');
  Object.assign(net.settings, { mode: ARENA, bots: false, duos: false });
  heartbeat = setInterval(() => host.update(0), 340);
  await get('roomLine').filter({ hasText: '2 / 8' }).waitFor();
  net.launch();
  const [leader, p] = net.state.players;
  if (leader.z < -304) net.action('site', p.z > 110 ? 10 : 9);
  host.update(0.6);
  await get('dropMap').waitFor();
  assert.equal(await get('jumpNow').isVisible(), false);
  const a = net.state.field.sites[0];
  async function tapMap(id, where) {
    const b = await get(id).boundingBox();
    await page.touchscreen.tap(
      b.x + b.width * 0.5 + (where.x * b.height) / mapSize,
      b.y + b.height * (0.5 + (where.z - mapCenter) / mapSize),
    );
  }
  await get('nextSite').tap();
  await tapMap('dropMap', a);
  await until(() => distance(p, a) < 0.01, 'guest choice accepted by host', 30000);
  await get('dropName').filter({ hasText: 'Citadel' }).waitFor();
  // A canvas can be visible and still lose long text on mobile WebKit.
  // Check for the actual lettering in each marker's label band.
  const missing = await get('dropMap').evaluate(
    (canvas, { sites, mid, span }) => {
      const w = canvas.width,
        h = canvas.height;
      const pixels = canvas.getContext('2d').getImageData(0, 0, w, h).data;
      return sites
        .filter((a) => {
          let letters = 0;
          const x = Math.round(w / 2 + (a.x * h) / span),
            y = Math.round(h / 2 + ((a.z - mid) * h) / span);
          for (let j = y + 30; j <= y + 51; j++)
            for (let i = x - 58; i <= x + 58; i++) {
              const k = 4 * (j * w + i),
                r = pixels[k],
                g = pixels[k + 1],
                b = pixels[k + 2];
              if (
                (r === 255 && g === 255 && b === 255) ||
                (r === 255 && g === 224 && b === 92) ||
                (r === 170 && g === 193 && b === 204)
              )
                letters++;
            }
          return letters < 30;
        })
        .map((a) => a.name);
    },
    { sites: net.state.field.sites, mid: mapCenter, span: mapSize },
  );
  assert.deepEqual(missing, [], 'Every district has a name on the chart');
  await shot('portrait');
  console.log('Reserved Citadel', p.x, p.z, 'rival separation', distance(leader, p));
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(500);
  await shot('landscape');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(500);
  await shot('desktop');
  host.update(6.6);
  await get('deployment').waitFor({ state: 'hidden' });
  await get('alive').filter({ hasText: /^2$/ }).waitFor();
  await shot('sky');
  host.update(4);
  await page.waitForTimeout(1050);
  await shot('glide');
  host.update(5);
  await get('target').locator('b').waitFor();
  assert.ok(!p.chute && p.grounded);
  await shot('ground');
  await get('expand').tap();
  await get('map').waitFor();
  await shot('chart');
  const q = net.state.field.sites[2];
  await tapMap('map', q);
  await until(
    () => net.state.markers[p.team] && distance(net.state.markers[p.team], q) < 3,
    'northern waypoint reached the host',
    30000,
  );
  assert.deepEqual(errors, []);
  console.log('Touch selection, countdown, glide, landing and northern waypoint passed');
} catch (e) {
  console.error(e, errors);
  if (page) await shot('failed').catch(() => {});
  process.exitCode = 1;
} finally {
  clearInterval(heartbeat);
  await browser?.close();
  await lab.close();
}
