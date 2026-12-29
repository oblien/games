// A phone joins a real two-player match. Drive multiple simultaneous
// contacts through Chromium and check what the other machine receives.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { server, until } from './lan-session.mjs';
import { ARENA } from '../mosslight/royale/island-field.js';

const out = process.env.ONVO_GAME_CAPTURES;
if (out) await mkdir(out, { recursive: true });
const lab = await server(true);
let browser, heartbeat, page;
const errors = [];
const shot = async (name) => {
  if (out) await page.screenshot({ path: out + '/' + name + '.jpg', quality: 92, timeout: 30000 });
};
try {
  const host = await lab.join('Oak');
  browser = await chromium.launch({
    executablePath: process.env.CHROME,
    args: ['--enable-unsafe-swiftshader', '--disable-background-timer-throttling'],
  });
  page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  page.setDefaultTimeout(105000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-440));
  });
  const get = (id) => page.locator('#battleGame #' + id);
  const cdp = await page.context().newCDPSession(page);
  const send = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  const press = (...points) => send('touchStart', ...points);
  const move = (...points) => send('touchMove', ...points);
  const end = () => send('touchEnd');
  const cancel = () => send('touchCancel');
  const point = async (id, finger = 2) => {
    const b = await get(id).boundingBox();
    assert.ok(b, 'Visible ' + id);
    return { id: finger, x: Math.round(b.x + b.width / 2), y: Math.round(b.y + b.height / 2) };
  };
  const offset = (p, x, y) => ({ ...p, x: p.x + x, y: p.y + y });
  const wait = (fn, msg) => until(fn, msg, 48000);
  await page.goto(lab.invite);
  await until(() => host.game.snapshot.players.length === 2, 'phone admission', 90000);
  const net = host.room;
  net.show('lobby');
  Object.assign(net.settings, { mode: ARENA, bots: false, duos: false });
  heartbeat = setInterval(() => host.update(0), 450);
  await get('roomLine').filter({ hasText: '2 / 8' }).waitFor();
  net.launch();
  host.update(4.2);
  const p = net.state.players[1],
    i = p.control;
  const idle = () => !i.fire && !i.lift && !i.fast && !i.x && !i.z;
  await get('alive').filter({ hasText: /^2$/ }).waitFor();
  await wait(() => i.assist && i.narrow && !p.chute, 'landed phone player');
  console.log('Mobile guest in Island Arena');
  const stick = await point('pad', 1),
    up = offset(stick, 0, -52);
  await press(stick);
  const frame = p.lastFrame;
  await move(offset(stick, 2, 1));
  await wait(() => p.lastFrame > frame, 'neutral input');
  assert.ok(idle(), 'slight thumb movement should not cause drift');
  await move(up);
  await wait(() => i.fast && i.z > 0.95, 'sprint');
  assert.ok(await get('pad.sprint').isVisible());
  const fire = await point('shoot'),
    ammo = p.bag[0].ammo,
    oldYaw = i.yaw;
  await press(up, fire);
  await wait(() => i.fast && i.fire, 'fire with first finger held');
  const aimed = offset(fire, -38, -17);
  await move(up, aimed);
  await wait(() => i.fire && Math.abs(i.yaw - oldYaw) > 0.1, 'track during fire');
  host.update(0.13);
  assert.ok(p.bag[0].ammo < ammo, 'firing consumes ammunition on the host');
  const jump = await point('hop', 3);
  await press(up, aimed, jump);
  await wait(() => i.lift && i.jump && i.fire && i.z > 0.95, 'fire, run, jump simultaneously');
  await shot('sprint-fire-jump');
  host.update(0.05);
  await cancel();
  await wait(idle, 'cancel releases all contacts');
  host.update(1.3);
  console.log('Dead zone, sprint, drag-fire, three simultaneous contacts and cancellation passed');

  // Secondary taps on touch browsers do not reliably synthesize click.
  async function movingTap(id, accepted) {
    await press(stick);
    await move(up);
    await wait(() => i.fast, 'sprinting before ' + id);
    await press(up, await point(id));
    await wait(() => accepted() && i.z > 0.94, 'secondary ' + id);
    const frame = p.lastFrame;
    await end();
    await wait(() => idle() && p.lastFrame > frame, 'release after ' + id);
    assert.ok(accepted(), id + ' must not repeat on compatibility click');
  }
  await movingTap('ads', () => i.aim);
  await movingTap('ads', () => !i.aim);
  await movingTap('weapon', () => p.slot === 1);
  await movingTap('weapon', () => p.slot === 0);
  await movingTap('reload', () => p.reload > 0);
  host.update(2.6);
  assert.equal(p.bag[0].ammo, ammo);
  p.hp = 55;
  host.update(0.05);
  await get('life').filter({ hasText: '55' }).waitFor();
  const med = p.med;
  await movingTap('heal', () => p.heal > 0);
  host.update(2.65);
  assert.ok(p.hp > 55 && p.med === med - 1);
  console.log('Zoom, weapon swap, reload and first aid worked without lifting the movement thumb');

  await movingTap('ads', () => i.aim);
  const grenade = await point('frag');
  const count = p.frag;
  const beforeThrow = i.yaw;
  await press(stick);
  await press(stick, grenade);
  await get('frag.primed').waitFor();
  await move(up, offset(grenade, 22, -36));
  await wait(
    () => i.fast && !i.aim && !i.fire && Math.abs(i.yaw - beforeThrow) > 0.1,
    'drag grenade at normal sensitivity outside zoom',
  );
  await shot('grenade');
  await cancel();
  await wait(() => idle() && i.aim, 'cancel grenade and restore sight');
  assert.equal(p.frag, count);
  await get('frag.primed').waitFor({ state: 'hidden' });
  await press(grenade);
  await get('frag.primed').waitFor();
  await end();
  await wait(() => p.frag === count - 1 && i.aim, 'throw exactly once and restore sight');
  await movingTap('ads', () => !i.aim);
  console.log('Grenade sight, drag speed, cancel and deliberate throw passed');

  await press(stick);
  await move(up);
  await press(up, fire);
  await wait(() => i.fast && i.fire, 'before rotating');
  await page.setViewportSize({ width: 844, height: 390 });
  await wait(() => idle() && !i.narrow, 'orientation change');
  await end();
  const base = { id: 1, x: 156, y: 255 },
    right = offset(base, 45, 0);
  await press(base);
  await move(right);
  await wait(() => i.x > 0.94 && i.fast, 'floating stick');
  const view = { id: 2, x: 522, y: 185 },
    before = i.yaw;
  await press(right, view);
  await move(right, offset(view, 51, -13));
  await wait(() => Math.abs(i.yaw - before) > 0.15 && i.x > 0.94, 'independent free look');
  await shot('landscape');
  await end();
  await wait(idle, 'floating stick recentred');
  await press(await point('pad', 1));
  const run = offset(await point('pad', 1), 0, -44);
  await move(run);
  await wait(() => i.fast, 'fixed pad after rotation');
  await press(run, await point('pause'));
  await get('pauseMenu').waitFor();
  await wait(idle, 'pause clears held controls');
  await end();
  await get('continue').tap();
  await get('pauseMenu').waitFor({ state: 'hidden' });
  await press(await point('shoot'));
  await wait(() => i.fire, 'trigger after pause');
  await end();
  await wait(idle, 'stop firing');
  assert.deepEqual(errors, []);
  console.log('Rotation reset, independent free look, floating stick and pause recovery passed');
} catch (error) {
  console.error(errors);
  await shot('error').catch(() => {});
  throw error;
} finally {
  clearInterval(heartbeat);
  await browser?.close();
  await lab.close();
}
