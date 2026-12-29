import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const url = new URL(process.env.ONVO_PREVIEW_ORIGIN || 'http://127.0.0.1:7741');
const lan = process.env.MOSSLIGHT_LAN === '1';
const browser = await chromium.launch({
  args: [
    '--enable-unsafe-swiftshader',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
  ],
});
const errors = [];
const shots = process.env.ONVO_GAME_CAPTURES;
if (shots) await mkdir(shots, { recursive: true });
async function open(href, mobile = false) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 744, height: 415 } : { width: 920, height: 569 },
    isMobile: mobile,
    hasTouch: mobile,
  });
  page.on('pageerror', (err) => errors.push(err.stack.slice(0, 200)));
  page.on('console', (e) => {
    if (e.type() === 'error') console.log('Console error', e.text().slice(0, 150));
  });
  page.setDefaultTimeout(40000);
  await page.goto(href);
  const game = lan ? page : page.frameLocator('#game');
  const get = (id) => game.locator(id === 'map' ? '#battleGame #map' : '#' + id);
  const tap = async (id) => await get(id)[mobile ? 'tap' : 'click']();
  const shot = async (n) => {
    if (shots) await page.screenshot({ path: shots + '/' + n + '.jpg', quality: 90 });
  };
  return { page, game, tap, get, shot };
}
let host, guest;
try {
  host = await open(new URL(lan ? '/' : '/game/mosslight', url).href);
  await host.tap('royale');
  await host.tap('friends');
  await host.page.locator(lan ? '#lanCreate' : '#create').click();
  const link = host.page.locator(lan ? '#lanLink' : '#link');
  if (!lan) await host.page.locator('#roster').waitFor();
  await link.waitFor({ state: lan ? 'visible' : 'attached' });
  const invite = await link.inputValue();
  console.log('Room created');
  guest = await open(invite, true);
  if (!lan) await guest.page.getByRole('button', { name: /^Join room$/i }).tap();
  if (lan) await host.page.locator('#lanBack').click();
  else await host.page.keyboard.press('Escape');
  await guest.get('lobby').waitFor();
  await host.get('roomLine').filter({ hasText: '2 / 8' }).waitFor();
  await host.tap('fill');
  await guest.get('fill').filter({ hasText: 'Friends only' }).waitFor();
  await host.shot('room');
  await guest.shot('guestLobby');
  await host.tap('deploy');
  await Promise.all([host, guest].map((p) => p.get('alive').filter({ hasText: '2' }).waitFor()));
  console.log('Synced match');
  await guest.shot('guestChute');
  await Promise.all(
    [host, guest].map((p) =>
      p.get('ribbon').filter({ hasText: 'Glide' }).waitFor({ state: 'hidden', timeout: 85000 }),
    ),
  );
  console.log('Landed');
  await guest.tap('weapon');
  await guest.get('weapon').filter({ hasText: 'Sprig' }).waitFor();
  await guest.tap('ads');
  await guest.shot('guestSight');
  const target = await guest.get('shoot').boundingBox();
  await guest.page.touchscreen.tap(target.x + target.width / 2, target.y + target.height / 2);
  await guest.get('weapon').filter({ hasText: '11' }).waitFor();
  await host.get('shield').locator('b').filter({ hasNotText: '35' }).waitFor();
  console.log('Guest shot consumed ammo and damaged host');
  await host.page.keyboard.down('q');
  await host.page.keyboard.up('q');
  await host.page.waitForTimeout(600);
  await host.shot('hostSight');
  await host.page.keyboard.down('f');
  await host.get('results').waitFor({ timeout: 60000 });
  await host.page.keyboard.up('f');
  await guest.get('results').waitFor();
  console.log(
    'End results',
    await host.get('placement').textContent(),
    await guest.get('placement').textContent(),
  );
  await host.shot('winner');
  await guest.shot('guestEnd');
  assert.match(await host.get('placement').textContent(), /Victory/);
  await host.tap('return');
  await guest.get('lobby').waitFor();
  await host.tap('fill');
  await host.tap('format');
  await host.tap('deploy');
  await guest.get('alive').filter({ hasText: '12' }).waitFor();
  await guest.tap('expand');
  await guest.get('map').tap({ position: { x: 81, y: 83 } });
  await host.get('float').locator('div').filter({ hasText: '◆' }).waitFor();
  await host.shot('duos');
  console.log('Rematch with duos and shared map ping passed');
  await host.page.keyboard.press('p');
  await host.get('pauseMenu').waitFor();
  await host.tap('retire');
  await guest.get('lobby').waitFor();
  await host.tap('classic');
  for (const user of [guest, host]) {
    await user.get('view').waitFor();
    await user.get('labels').locator('.peer').waitFor({ state: 'attached' });
  }
  await guest.tap('use');
  for (const user of [guest, host]) await user.get('qty').filter({ hasText: '1' }).waitFor();
  await host.shot('island');
  await guest.tap('royale');
  await host.get('message').filter({ hasText: 'wants to play' }).waitFor();
  await host.tap('journal');
  await host.tap('battleTravel');
  await guest.get('lobby').waitFor();
  await host.tap('classic');
  await guest.get('view').waitFor();
  console.log('Co-op, shared shard, guest request and travel back to the island passed');
  for (const user of [guest, host]) {
    await user.page.click(lan ? '#lanPlayers' : '#people');
    await user.page.click(lan ? '#lanLeave' : '#leave');
    await user.get('view').waitFor();
  }
  assert.deepEqual(errors, []);
  console.log('Room OK');
} catch (err) {
  console.log('Errors', errors);
  for (const [client, n] of [
    [host, 'hostError'],
    [guest, 'guestError'],
  ])
    if (client) await client.shot(n).catch(() => {});
  throw err;
} finally {
  await browser.close();
}
