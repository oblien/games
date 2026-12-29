import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
export const url = new URL(process.env.ONVO_PREVIEW_ORIGIN || 'http://127.0.0.1:7741');
export const lan = process.env.MOSSLIGHT_LAN === '1';
export const browser = await chromium.launch({
  args: [
    '--enable-unsafe-swiftshader',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
  ],
});
export const errors = [];
const shots = process.env.ONVO_GAME_CAPTURES;
if (shots) await mkdir(shots, { recursive: true });
export async function open(href, mobile = false, initialSave = null) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 744, height: 415 } : { width: 920, height: 569 },
    isMobile: mobile,
    hasTouch: mobile,
  });
  page.on('pageerror', (err) => errors.push(err.stack.slice(0, 200)));
  page.on('console', (e) => {
    if (e.type() === 'error') {
      console.log('Console error', e.text().slice(0, 150));
      if (/WebGL|shader|THREE|Uncaught/.test(e.text())) errors.push(e.text().slice(-520));
    }
  });
  page.setDefaultTimeout(75000);
  if (lan && initialSave)
    await page.addInitScript((data) => {
      if (!localStorage.getItem('mosslight.island'))
        localStorage.setItem('mosslight.island', JSON.stringify(data));
    }, initialSave);
  await page.goto(href);
  const game = lan ? page : page.frameLocator('#game');
  const get = (id) =>
    game.locator(['map', 'ride', 'hud', 'controls'].includes(id) ? '#battleGame #' + id : '#' + id);
  const tap = async (id) => await get(id)[mobile ? 'tap' : 'click']();
  const shot = async (n) => {
    if (shots) await page.screenshot({ path: shots + '/' + n + '.jpg', quality: 90 });
  };
  return { page, game, tap, get, shot };
}
export async function createRoom(hostSave, guestSave) {
  const host = await open(new URL(lan ? '/' : '/game/mosslight', url).href, false, hostSave);
  await host.tap('royale');
  await host.tap('friends');
  await host.page.locator(lan ? '#lanCreate' : '#create').click();
  const link = host.page.locator(lan ? '#lanLink' : '#link');
  if (!lan) await host.page.locator('#roster').waitFor();
  await link.waitFor({ state: lan ? 'visible' : 'attached' });
  const invite = await link.inputValue();
  console.log('Room created');
  const guest = await open(invite, true, guestSave);
  if (!lan) {
    // When the SDK times out its first lookup on a busy browser it
    // displays the room retry screen. Follow that visible path once.
    const enter = guest.page.getByRole('button', { name: /^Join room$/i });
    const retry = guest.page.getByRole('button', { name: /^Try again$/i });
    try {
      await enter.or(retry).first().waitFor();
      if (await retry.isVisible()) await retry.tap();
      await enter.tap();
    } catch (error) {
      await guest.shot('admission');
      throw error;
    }
  }
  if (lan) await host.page.locator('#lanBack').click();
  else await host.page.keyboard.press('Escape');
  await guest.get('lobby').waitFor();
  await host.get('roomLine').filter({ hasText: '2 / 8' }).waitFor();
  return { host, guest, invite };
}
