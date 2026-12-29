// Real desktop and touch clients, using the same build and transport as friends.
import assert from 'node:assert/strict';
import { browser, lan, errors, createRoom } from './rooms.mjs';
import { empty } from '../mosslight/island.js';
const fresh = () => ({ ...empty(), picked: [0], bonds: 7 });
const own = { ...empty(), blocks: [[-2, 11, 0, 0]] };
let host, guest;
const read = (p) => p.page.evaluate(() => JSON.parse(localStorage.getItem('mosslight.island')));
const wait = (player, id, hasText) => player.get(id).filter({ hasText }).waitFor({ timeout: 175000 });
const both = (id, text) => Promise.all([host, guest].map((p) => wait(p, id, text)));
async function afterFight(player) {
  await player.get('view').waitFor();
  await player.tap('journal');
  const buttons = player.get('bondList').locator('button:visible');
  await buttons.nth(2).waitFor();
  assert.equal(await buttons.count(), 3);
  await player.tap('x');
}
try {
  ({ host, guest } = await createRoom(fresh(), own));
  await host.tap('room-hunt');
  await host.tap('level');
  await host.tap('level');
  await wait(guest, 'level', 'Relaxed');
  assert.equal(await guest.get('room-hunt').getAttribute('aria-pressed'), 'true');
  await guest.shot('party');
  await host.tap('deploy');
  await both('alive', '2');
  await both('bossName', 'Cinder');
  await host.page.keyboard.press('y');
  await both('track', 'Locked');
  await host.page.keyboard.down('f');
  await guest.tap('shoot');
  await guest.get('weapon').locator('strong').filter({ hasNotText: /^30$/ }).waitFor();
  await both('kills', /^1$/);
  await host.page.keyboard.up('f');
  console.log('Cinder defeated. Both players earned the first bond.');
  if (lan) {
    assert.deepEqual(await read(guest), { ...own, bonds: 1 });
    assert.deepEqual(await read(host), fresh());
    // Rejoin a running hunt from the invite, with no remembered client pose.
    await guest.page.reload();
    await guest.get('battle').waitFor();
    await both('alive', '2');
    await both('kills', /^1$/);
    await wait(guest, 'track', 'Locked');
    console.log('Guest rejoined the active Hunt with the first bond.');
  }
  await guest.tap('ride');
  await wait(guest, 'weapon', 'Cinder');
  await host.page.keyboard.down('f');
  await both('bossName', 'Skadi');
  await guest.tap('shoot');
  await guest.shot('mounted');
  await both('bossName', 'Veyra');
  await host.shot('storm');
  await both('placement', /Dragons bonded/i);
  await host.page.keyboard.up('f');
  await guest.shot('victory');
  await host.tap('return');
  await guest.get('lobby').waitFor();
  await host.tap('classic');
  await Promise.all([host, guest].map(afterFight));
  if (lan) {
    await guest.page.locator('#lanPlayers').tap();
    await guest.page.locator('#lanLeave').tap();
    await guest.page.locator('#lanCreate').waitFor({ state: 'hidden' });
    await guest.page.waitForURL((u) => !u.search);
    assert.deepEqual(await read(guest), { ...own, bonds: 7 });
    assert.deepEqual(await read(host), fresh());
    await guest.page.reload();
    await guest.get('view').waitFor();
    assert.equal(await guest.get('qty').textContent(), '0');
    await guest.tap('journal');
    await guest.get('bondList').locator('[data-call="2"]').tap();
    await guest.get('saddleTools').waitFor();
    await guest.shot('home');
  }
  assert.deepEqual(errors, []);
  console.log('Shared three-dragon hunt passed. Both journals show all three dragons.');
} catch (e) {
  for (const [client, name] of [
    [host, 'hostError'],
    [guest, 'guestError'],
  ])
    await client?.shot(name).catch(() => {});
  console.log(errors);
  throw e;
} finally {
  await browser.close();
}
