import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

const captures = process.env.ONVO_GAME_CAPTURES;
if (captures) await mkdir(captures, { recursive: true });
const errors = [];
let server;
async function origin() {
  if (process.env.ONVO_PREVIEW_ORIGIN) return process.env.ONVO_PREVIEW_ORIGIN;
  server = spawn(process.execPath, ['dist/wifi/server.cjs'], {
    env: { ...process.env, MOSSLIGHT_LOCAL: '1', PORT: '0' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  const [lines] = await once(server.stdout, 'data');
  return lines.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
}
const browser = await chromium.launch({
  executablePath: process.env.CHROME,
  args: [
    '--enable-unsafe-swiftshader',
    '--disable-renderer-backgrounding',
    '--disable-background-timer-throttling',
  ],
});
const open = async (url, mobile = false, offline = false) => {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 904, height: 586 },
    hasTouch: mobile,
    isMobile: mobile,
  });
  page.setDefaultTimeout(75000);
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 320));
  });
  const sent = [];
  page.on('websocket', (ws) =>
    ws.on('framesent', ({ payload }) => {
      const packet = JSON.parse(payload);
      if (packet.key === 'bay') sent.push(packet.data);
    }),
  );
  if (offline) {
    await page.context().setOffline(true);
    page.on('request', (req) => {
      if (/^https?:/.test(req.url())) errors.push('Unexpected request in offline play');
    });
  }
  await page.goto(url);
  const scope = offline ? page.frameLocator('#game') : page;
  const get = (selector) => scope.locator(selector);
  const tap = (target) => target[mobile ? 'tap' : 'click']();
  const act = (id) => tap(get('[data-bay="' + id + '"]:visible').first());
  const shot = async (name) => {
    if (captures) await page.screenshot({ path: captures + '/' + name + '.png' });
  };
  const match = (selector, text) => get(selector).filter({ hasText: text }).waitFor();
  await get('#view').waitFor();
  return { page, get, act, tap: (id) => tap(get('#' + id)), shot, match, sent };
};

async function room(base) {
  const host = await open(base);
  const h = host.page;
  await host.tap('lanPlayers');
  await host.get('#lanName').fill('Yellow cab');
  await host.tap('lanCreate');
  await host.get('#lanLink').waitFor();
  const link = await host.get('#lanLink').inputValue();
  const guest = await open(new URL(new URL(link).search, base).href, true);
  await host.match('#lanPlayers', '2 / 8');
  await host.tap('lanBack');
  await guest.match('#lanPlayers', '2 / 8');
  await h.keyboard.press('v');
  await host.tap('garageKey');
  await host.act('model1');
  await host.act('paint2');
  await host.act('apply');
  await host.get('#cb-panel').waitFor({ state: 'hidden' });
  await h.keyboard.press('e');
  await host.get('#driveTools').waitFor({ state: 'hidden' });
  await Promise.all([host.tap('bayTrip'), guest.tap('bayTrip')]);
  await Promise.all([host.get('#cb-home').waitFor(), guest.get('#cb-home').waitFor()]);
  await guest.act('exit');
  await guest.get('[data-bay="ride"]').waitFor();
  await guest.shot('bay-ride-offer');
  await guest.act('ride');
  await guest.match('#cb-area', 'Passenger');
  await host.match('#cb-area', 'Two aboard');
  await host.act('cruise');
  for (const client of [host, guest]) await client.match('#cb-gauge strong', /^[1-9]\d/);
  await guest.shot('bay-passenger');
  assert.ok(host.sent.some((a) => a[3] === 10 && a[8] > 1));
  assert.ok(guest.sent.some((a) => a[1] === 1));
  console.log('Room car paint, two riders, driver and passenger speed passed');
  await guest.act('exit');
  await host.match('#cb-area', 'Free roam');
  await guest.match('#cb-area', 'Free roam');
  await host.act('race');
  await host.act('start');
  await host.get('#cb-go').waitFor();
  await host.get('#cb-go').waitFor({ state: 'hidden' });
  assert.ok(host.sent.some((a) => a.length === 1 && a[0] === 1));
  assert.ok(!guest.sent.some((a) => a.length === 1 && a[0] === 1));
  await host.act('pause');
  await host.act('roam');
  await host.act('map');
  await host.act('return');
  await host.act('home');
  await host.tap('royale');
  await guest.get('#battleGame #lobby').waitFor();
  await host.tap('classic');
  await guest.get('#cb-home').waitFor();
  await guest.act('car');
  await guest.act('map');
  await guest.act('return');
  await guest.act('home');
  await guest.tap('use');
  await host.match('#qty', '1');
  await guest.match('#qty', '1');
  console.log('Private race, guest in Clover Bay during arena visit and island co-op after return passed');
}

async function solo(base, mobile, offline) {
  const a = await open(
    offline ? new URL('../dist/solo.html', import.meta.url).href : base + '/?bay=1',
    mobile,
    offline,
  );
  const { act, get, tap, match, page, shot } = a;
  const name = mobile ? 'touch' : 'keyboard';
  if (offline) await tap('bayTrip');
  await get('#cb-home').waitFor();
  await shot(name + '-drive');
  await act('garage');
  await act('model2');
  await act('paint4');
  await shot(name + '-garage');
  await act('apply');
  // The confirmation fades rapidly. Check the actual selection again
  // from the garage after a cold reload, even if a slow frame hid it.
  await get('#cb-notice').filter({ hasText: 'Cherry Pickup' }).waitFor({ state: 'attached' });
  console.log(name, 'selected Cherry Pickup');
  if (mobile) {
    const touch = await page.context().newCDPSession(page);
    const dispatch = (type, touchPoints) => touch.send('Input.dispatchTouchEvent', { type, touchPoints });
    const point = async (selector, id) => {
      const r = await get(selector).boundingBox();
      return { id, x: r.x + r.width * 0.5, y: r.y + r.height * 0.5 };
    };
    const gas = await point('[data-hold=gas]', 1),
      stick = await point('#cb-stick', 2),
      boost = await point('#cb-pedals [data-hold=boost]', 3);
    await dispatch('touchStart', [gas]);
    await dispatch('touchStart', [gas, stick]);
    await dispatch('touchMove', [gas, { ...stick, x: stick.x + 12 }]);
    await match('#cb-gauge strong', /^[1-9]\d/);
    await dispatch('touchStart', [gas, stick, boost]);
    await get('#cb-gauge.cb-fast').waitFor();
    await dispatch('touchEnd', []);
    await get('.cb-held').first().waitFor({ state: 'hidden' });
    await act('reset');
  }
  await act('race');
  await act('course1');
  await act('level1');
  await act('level0');
  await act('start');
  await get('#cb-go').waitFor();
  if (mobile) await act('cruise');
  else {
    await page.keyboard.down('w');
    await page.keyboard.down('Shift');
  }
  await match('#cb-position span', '2/10');
  await act('pause');
  await match('#cb-heading', 'Race paused');
  await act('close');
  if (!mobile) {
    await page.keyboard.up('Shift');
    await page.keyboard.up('w');
    await page.keyboard.down('w');
    await page.keyboard.down('Shift');
  }
  await get('[data-panel=result]').waitFor({ timeout: 180000 });
  if (!mobile) {
    await page.keyboard.up('Shift');
    await page.keyboard.up('w');
  }
  await match('#cb-panel li.cb-you', 'You');
  console.log(name, 'finished the circuit');
  await shot(name + '-podium');
  await act('race');
  await act('course2');
  await act('close');
  await match('#cb-heading', 'place!');
  await act('ghost');
  await get('#cb-go').waitFor();
  await get('#cb-go').waitFor({ state: 'hidden' });
  await match('#cb-position b', 'Ghost');
  if (captures) await page.waitForTimeout(740);
  await shot(name + '-ghost');
  await act('pause');
  await act('roam');
  await act('map');
  const chart = get('#cb-panel canvas');
  const rect = await chart.boundingBox();
  await chart[mobile ? 'tap' : 'click']({ position: { x: rect.width * 0.31, y: rect.height * 0.5 } });
  await match('#cb-direction', 'Map pin');
  await act('map');
  await act('unpin');
  await act('close');
  await act('jobs');
  await act('job2');
  await match('#cb-area', 'Sky mail');
  await get('#cb-controls[data-mode=dragon]').waitFor();
  await act('dash');
  await act('map');
  await act('jobs');
  await act('cancel');
  await act('map');
  await act('dock');
  await get('#cb-actions [data-bay=return]').waitFor();
  await shot(name + '-ferry');
  await act('settings');
  await act('dusk1');
  await act('quality2');
  await act('fps');
  await act('close');
  await match('#cb-fps', 'Balanced');
  await shot(name + '-dusk');
  await act('settings');
  await act('quality3');
  await act('close');
  await match('#cb-fps', 'Lite');
  await act('return');
  await act('home');
  await get('#royale').waitFor();
  await tap('journal');
  await tap('bayTravel');
  await get('#cb-home').waitFor();
  await page.reload();
  console.log(name, 'reloaded the saved game');
  if (offline) await tap('bayTrip');
  await get('#cb-home').waitFor();
  await match('#cb-fps', 'Lite');
  await act('garage');
  assert.equal(await get('[data-bay=model2]').getAttribute('aria-pressed'), 'true');
  assert.equal(await get('[data-bay=paint4]').getAttribute('aria-pressed'), 'true');
  await act('close');
  await act('race');
  await get('[data-bay=ghost]').waitFor();
  assert.equal(await get('[data-bay=course1]').getAttribute('aria-pressed'), 'true');
  if (!offline) {
    const settings = await page.evaluate(() => JSON.parse(localStorage['mosslight.clover.1']));
    assert.equal(settings.skin, 20);
    assert.ok(settings.best['1-1-0'] > 12);
    const best = await page.evaluate(() => JSON.parse(localStorage['mosslight.clover.1.ghost.1-1-0']));
    assert.equal(best.time, settings.best['1-1-0']);
    assert.equal(settings.quality, 'lite');
    assert.equal(settings.dusk, true);
  }
  console.log(
    offline ? 'offline' : 'Wi-Fi',
    name,
    'passed garage, race, pause, finish, replay, map pin, flight, ferry, graphics changes and reload',
  );
}
try {
  const args = process.argv.slice(2);
  if (args.includes('--room')) await room(await origin());
  else
    await solo(
      args.includes('--offline') ? '' : await origin(),
      args.includes('--mobile'),
      args.includes('--offline'),
    );
  assert.deepEqual(errors, []);
} catch (e) {
  console.error('Browser errors', errors);
  for (const [i, c] of browser.contexts().entries())
    if (captures)
      await c
        .pages()[0]
        ?.screenshot({ path: captures + '/error-' + i + '.png' })
        .catch(() => {});
  throw e;
} finally {
  server?.kill();
  await browser.close();
}
