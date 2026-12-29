import assert from 'node:assert/strict';
import { browser, lan, errors, createRoom } from './rooms.mjs';
let host, guest;
try {
  ({ host, guest } = await createRoom());
  await host.tap('fill');
  await guest.get('fill').filter({ hasText: 'Friends only' }).waitFor();
  await host.shot('room');
  await guest.shot('guestLobby');
  // The full island starts opponents out of firing range. Confirm the
  // assigned districts are different and neither player takes a spawn hit.
  await host.tap('deploy');
  await Promise.all([host, guest].map((p) => p.get('dropMap').waitFor()));
  const places = await Promise.all([host, guest].map((p) => p.get('dropName').textContent()));
  assert.notEqual(places[0], places[1]);
  await guest.shot('landingChoices');
  await Promise.all([host, guest].map((p) => p.get('target').locator('b').waitFor({ timeout: 180000 })));
  await guest.tap('shoot');
  await guest.get('weapon').locator('strong').filter({ hasNotText: '30' }).waitFor();
  await host.get('shield').locator('b').filter({ hasText: '35' }).waitFor();
  console.log('Far starts and guest fire passed', places);
  await host.page.keyboard.press('p');
  await host.tap('retire');
  await guest.get('lobby').waitFor();
  // Verdant Isle has a fixed sight line for the close-range duel and
  // winner persistence check. Return to Island Arena for the Duo rematch.
  await host.tap('room-verdant');
  await guest.get('room-verdant').and(guest.game.locator('[aria-pressed=true]')).waitFor();
  await host.tap('deploy');
  await Promise.all([host, guest].map((p) => p.get('alive').filter({ hasText: '2' }).waitFor()));
  console.log('Synced match');
  await guest.shot('guestChute');
  await Promise.all(
    [host, guest].map((p) =>
      p.get('ribbon').filter({ hasText: 'Glide' }).waitFor({ state: 'hidden', timeout: 175000 }),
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
  await host.tap('room-arena');
  await host.tap('fill');
  await host.tap('format');
  await host.tap('deploy');
  await guest.get('alive').filter({ hasText: '12' }).waitFor();
  await guest.tap('expand');
  await guest.get('map').tap();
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
  await host.get('crown').waitFor();
  assert.equal(await host.get('crown').getAttribute('aria-pressed'), 'true');
  await host.tap('crown');
  assert.equal(await host.get('crown').getAttribute('aria-pressed'), 'false');
  await host.tap('crown');
  await host.shot('crown');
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
  if (lan) {
    const owns = (p) =>
      p.page.evaluate(() => JSON.parse(localStorage.getItem('mosslight.island'))?.crown === true);
    assert.ok(await owns(host));
    assert.equal(await owns(guest), false);
    await host.page.reload();
    await host.get('view').waitFor();
    await host.tap('journal');
    await host.get('crown').waitFor();
    await host.tap('x');
    await host.shot('champion');
    console.log('The winner kept the victory crown after leaving the room and reloading.');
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
