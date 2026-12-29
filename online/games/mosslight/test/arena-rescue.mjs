// A real touch client enters a private three-person match. Seed a downed
// teammate at the host so the rescue can be tested independently of bot RNG.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { server, until } from './lan-session.mjs';
import { defeat, hurt } from '../mosslight/royale/rules.js';
import { ARENA } from '../mosslight/royale/island-field.js';

const out = process.env.ONVO_GAME_CAPTURES;
if (out) await mkdir(out, { recursive: true });
const lab = await server(true);
let browser, heartbeat;
try {
  const host = await lab.join('Oak');
  browser = await chromium.launch({
    args: ['--enable-unsafe-swiftshader', '--disable-background-timer-throttling'],
  });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  page.setDefaultTimeout(95000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-460));
  });
  const get = (id) => page.locator('#battleGame #' + id);
  const shot = async (label) => {
    if (out) await page.screenshot({ path: out + '/' + label + '.jpg', quality: 92 });
  };
  const wait = (id, hasText) => get(id).filter({ hasText }).waitFor();
  await page.goto(lab.invite);
  await until(() => host.game.snapshot.players.length === 2, 'phone admission', 90000);
  const rival = await lab.join('Shore');
  await until(() => host.game.snapshot.players.length === 3, 'rival admission');
  const net = host.room;
  net.show('lobby');
  Object.assign(net.settings, { mode: ARENA, bots: false, duos: true });
  // Advance simulation time separately from the wall clock so that host
  // checkpoints are deterministic even on a software WebGL renderer.
  heartbeat = setInterval(() => host.update(0), 450);
  await wait('roomLine', '3 / 8');
  console.log('Party joined');
  net.launch();
  host.update(4.2);
  const s = net.state,
    [friend, p, enemy] = s.players;
  assert.equal(enemy.id, rival.game.snapshot.self);
  await wait('alive', /^3$/);
  console.log('Landed');
  friend.x = p.x;
  friend.z = p.z - 2.1;
  friend.y = s.field.ground(friend.x, friend.z);
  defeat(s, friend, enemy, 0);
  host.update(0.1);
  await wait('pickup', 'Rescue teammate');
  assert.equal(await get('pickup').locator('b').textContent(), '20s');
  await shot('beacon');
  console.log('Beacon found by the mobile player');
  await get('pickup').tap();
  await until(() => p.rescuing, 'rescue input', 75000);
  host.update(0.66);
  await wait('centerNote', 'Rescuing');
  await shot('rescuing');
  hurt(s, enemy, p, 7, 0);
  host.update(0.05);
  await wait('pickup', 'Rescue teammate');
  assert.equal(friend.hp, 0);
  assert.equal(p.rescuing, false);
  await get('pickup').tap();
  await until(() => p.rescuing, 'rescue retry', 75000);
  host.update(2.35);
  await wait('alive', /^3$/);
  assert.equal(p.med, 2);
  assert.equal(friend.hp, 55);
  assert.ok(friend.rescued);
  await shot('revived');
  console.log('Rescue after taking damage passed');
  await get('pause').tap();
  await get('showBoard').tap();
  await wait('scoreTitle', 'Standings');
  assert.equal(await get('ranking').locator('tr').count(), 4);
  assert.equal(await get('ranking').locator('.friend').count(), 1);
  assert.equal(await get('ranking').locator('.mine').count(), 1);
  await shot('live');
  await get('back').tap();
  await get('continue').tap();
  defeat(s, enemy, p, 0);
  host.update(0.05);
  await wait('placement', /victory/i);
  await get('placement').evaluate((el) => Promise.all(el.getAnimations().map((anim) => anim.finished)));
  await shot('champion');
  await get('finalBoard').tap();
  await wait('scoreTitle', 'Final standings');
  assert.equal(await get('ranking').locator('.champion').count(), 2);
  await shot('final');
  await get('back').tap();
  await page.setViewportSize({ width: 744, height: 415 });
  await wait('placement', /victory/i);
  await shot('landscape');
  net.show('island');
  await page.locator('#islandGame #view').waitFor();
  assert.deepEqual(errors, []);
  console.log(
    'Mobile guest rescued after interruption, earned a duo victory, checked live and final scores and returned home.',
  );
} finally {
  clearInterval(heartbeat);
  await browser?.close();
  await lab.close();
}
