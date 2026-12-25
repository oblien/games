import { choose, previewOrigin } from '../../../test-target.mjs';
import { browse, game, visit, errors, waitText, probe, picture, describe, check } from './browser.mjs';
import assert from 'node:assert/strict';
const preview = previewOrigin;
const origin = preview || 'http://127.0.0.1:' + Number(process.env.ONVO_DEV_WEB_PORT || 39805);
const url = origin + '/games/rooftails/play';
const browser = await browse();
let host, guest;
try {
  host = await visit(browser, url);
  await host.click('#invite');
  await choose(host.locator('#access'), 'code');
  await host.fill('#code', 'PAWS');
  await host.click('#create');
  await host.waitForSelector('#roster');
  const invite = new URL(await host.locator('#link').inputValue());
  assert.match(invite.pathname, /^\/games\/rooftails\/rooms\/[a-f0-9]{20}$/);
  guest = await visit(browser, origin + invite.pathname, true);
  await guest.fill('#code', 'PAWS');
  await guest.tap('#create');
  await host.getByText('Make host').waitFor();
  await guest.tap('#chat');
  await guest.fill('#message', 'Welcome to Lantern Market');
  await guest.tap('#compose button');
  await host.click('#chatTab');
  await host.locator('#log').filter({ hasText: 'Welcome to Lantern Market' }).waitFor();
  for (const page of [host, guest]) await page.click('#resume');
  console.log('A host and guest joined the code room. Chat received.');
  await waitText(guest, 'guide', 'Waiting for the host');
  await game(guest).locator('#coat').tap();
  await picture(host, 'lobby');
  await picture(guest, 'phone-lobby');
  await game(host).locator('#seek').click();
  await waitText(guest, 'role', 'Hider');
  await waitText(host, 'role', 'Seeker');
  assert.ok(await game(host).locator('#fly').isHidden());
  assert.ok(await game(guest).locator('#action').isHidden());
  await game(guest).locator('#fly').tap();
  await waitText(guest, 'fly', 'Land');
  const firstStick = await game(guest).locator('#pad').boundingBox();
  const touch = await guest.context().newCDPSession(guest);
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: firstStick.x + firstStick.width / 2, y: firstStick.y + 8, id: 1 }],
  });
  // Release on an authoritative position, including on slow first WebGL frames.
  try {
    await game(guest)
      .locator('canvas')
      .evaluate(
        () =>
          new Promise((resolve, reject) => {
            const start = performance.now();
            const inspect = () => {
              const row = window.probe.last?.[6].find((a) => a[0] === window.probe.session.seat);
              if (row?.[8] & 32 && row[3] < 317) return resolve();
              if (performance.now() - start > 3100)
                return reject(Error('Flight did not advance on the host'));
              setTimeout(inspect, 25);
            };
            inspect();
          }),
      );
  } finally {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  await picture(guest, 'phone');
  assert.ok((await probe(guest)).last[6][1][8] & 32, 'Guest flight must be confirmed by host');
  await game(guest).locator('#fly').tap();
  await game(guest).locator('#fly:enabled').waitFor();
  await waitText(host, 'clock', /^1:/);
  assert.ok((await probe(host)).moved, 'Host should receive touch movement');
  const round = (await probe(guest)).last;
  assert.ok(round[6][1][3] < 390 && round[7] === 3, 'Host should send back movement and a trail-free frame');
  assert.equal(await game(host).locator('#heading').count(), 0);
  console.log('Both roles synced. The guest flew, steered and landed.');
  await picture(host, 'pursuit');
  await host.keyboard.down('w');
  try {
    await game(host).locator('h1').filter({ hasText: 'Seekers win' }).waitFor({ timeout: 8000 });
  } finally {
    await host.keyboard.up('w');
  }
  await game(guest).locator('h1').filter({ hasText: 'Seekers win' }).waitFor();
  console.log('The desktop seeker tagged the phone player. Both showed the result.');
  await game(host).locator('#hide').click();
  await waitText(guest, 'role', 'Seeker');
  await host.keyboard.down('a');
  await host.keyboard.down('s');
  try {
    await waitText(host, 'action', 'Hide');
  } finally {
    await host.keyboard.up('a');
    await host.keyboard.up('s');
  }
  await host.keyboard.press('e');
  await waitText(host, 'action', 'Exit');
  await waitText(host, 'tip', 'Tea chest');
  await picture(host, 'hidden-online');
  await waitText(guest, 'clock', /^1:/);
  const secret = (await probe(guest)).last[6][0];
  assert.deepEqual(secret.slice(1), [-2, 0]);
  assert.deepEqual((await probe(guest)).checkpoint[6][0].slice(1), [-2, 0]);
  await host.click('#people');
  host.once('dialog', (dialog) => dialog.accept());
  await host.getByText('Make host').click();
  await guest.tap('#people');
  await guest.getByText('Make host').waitFor();
  await host.click('#resume');
  await guest.tap('#resume');
  await waitText(host, 'role', 'Hider');
  await waitText(guest, 'role', 'Seeker');
  await waitText(host, 'tip', 'Hidden');
  await waitText(host, 'action', 'Exit');
  const stick = await game(guest).locator('#pad').boundingBox();
  const point = { x: stick.x + stick.width / 2, y: stick.y + 6, id: 1 };
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ ...point, x: point.x - 26, y: point.y + 9 }],
  });
  try {
    await waitText(guest, 'action', 'Search');
  } finally {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  await waitText(guest, 'tip', 'Tea chest');
  await picture(guest, 'search');
  await game(guest).locator('#action').tap();
  await waitText(guest, 'action', 'Checking');
  await game(guest).locator('h1').filter({ hasText: 'Seekers win' }).waitFor({ timeout: 8500 });
  await game(host).locator('h1').filter({ hasText: 'Seekers win' }).waitFor();
  console.log('Transferred host during round two. The phone searched the right chest and won.');
  await check(host);
  await check(guest);
  assert.ok((await probe(host)).session.host === false && (await probe(guest)).session.host);
  // Guests can inspect rules. Only the current room host can change them.
  const touchGame = game(guest),
    desktop = game(host);
  const configure = async (mode) => {
    await touchGame.locator('#options').tap();
    for (const [key, value] of Object.entries({ mode, head: 5, chase: 45, flight: 10 }))
      await touchGame.locator('[data-rule="' + key + '"][value="' + value + '"]').tap();
    await touchGame.locator('#apply').tap();
  };
  await desktop.locator('#options').click();
  assert.ok(await desktop.locator('[data-rule="mode"]').first().isDisabled());
  await configure(1);
  await desktop.locator('[data-rule="mode"][value="1"][aria-pressed="true"]').waitFor();
  await desktop.locator('#apply').click();
  await waitText(host, 'options', 'Lantern Rush · 45s');
  await guest.tap('#identity');
  await choose(guest.locator('#graphics-reflections'), 'off');
  await guest.uncheck('#graphics-rain');
  await guest.check('#graphics-fps');
  await guest.tap('#resume');
  await waitText(guest, 'fps', 'FPS');
  await host.click('#identity');
  assert.equal(await host.inputValue('#graphics-reflections'), 'auto');
  assert.ok(await host.isChecked('#graphics-rain'));
  await host.click('#resume');
  await touchGame.locator('#seek').tap();
  await waitText(host, 'mission', '0/3');
  await waitText(guest, 'mission', '0/3');
  await picture(host, 'rush-beacon');
  await desktop.locator('canvas').focus();

  await host.keyboard.down('w');
  try {
    await waitText(host, 'mission', '1/3');
    await waitText(guest, 'mission', '1/3');
  } finally {
    await host.keyboard.up('w');
  }
  assert.equal((await probe(host)).last[10], 1);
  console.log(
    'The phone host changed rules. Device preferences stayed separate. A desktop runner lit the lantern on both clients.',
  );
  const drive = async () => {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
    try {
      await guest.waitForTimeout(450);
      await desktop.locator('h1').filter({ hasText: 'Seekers win' }).waitFor({ timeout: 10000 });
    } finally {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
  };
  await drive();
  await configure(2);
  await waitText(host, 'options', 'Pack Hunt · 45s');
  await touchGame.locator('#seek').tap();
  await waitText(host, 'role', 'Hider');
  await waitText(guest, 'alive', '2 left');
  await waitText(host, 'clock', /^0:4/);
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  try {
    await waitText(host, 'role', 'Seeker');
    await waitText(guest, 'alive', '1 left');
  } finally {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  const pack = (await probe(host)).last;
  assert.ok(pack[6].some((r) => r[8] & 16));
  assert.equal(pack[8][0], 2);
  assert.deepEqual((await probe(host)).rejected, []);
  assert.deepEqual((await probe(guest)).rejected, []);
  console.log('Pack Hunt conversion synced across the room. One runner left and both human players seeking.');
  await guest.tap('#people');
  await guest.tap('#leave');
  await host.locator('#count').filter({ hasText: '1' }).waitFor();
  await host.click('#people');
  await host.click('#leave');
  await game(host).locator('#seek').waitFor();
  assert.deepEqual(errors, []);
  console.log('Left the ONVO room and returned to solo.');
} catch (e) {
  for (const [name, p] of [
    ['host', host],
    ['guest', guest],
  ])
    if (p) {
      await describe(p).catch(() => {});
      await picture(p, 'fail-' + name).catch(() => {});
    }
  throw e;
} finally {
  await browser.close();
}
