import assert from 'node:assert/strict';
import test from 'node:test';
import { server, until } from './lan-session.mjs';
import { HUNT, ARENA } from '../mosslight/royale/island-field.js';
import { standings } from '../mosslight/royale/standings.js';

test('Eight LAN players exchange full Arena frames, pair up, rematch in co-op and elect the next host', async (t) => {
  const lab = await server();
  t.after(lab.close);
  const host = await lab.join('Leader');
  const guests = [];
  for (let n = 1; n < 8; n++) guests.push(await lab.join('Ranger ' + n));
  const extra = await lab.join('Overflow');
  assert.match(extra.stats.error, /full/);
  const party = [host, ...guests];
  await until(
    () => party.every((peer) => peer.game.snapshot.players.length === 8),
    'the eight-player roster',
  );
  const ready = (frames) => guests.every((peer) => peer.stats.frames >= frames);
  Object.assign(host.room.settings, { mode: ARENA, bots: false, duos: true });
  host.room.launch();
  host.update(4.2);
  await until(() => ready(1), 'opening state');
  const state = host.room.state;
  const seed = state.seed;
  for (const [i, peer] of party.entries()) {
    const s = peer.room.state;
    assert.equal(s.seed, seed);
    assert.deepEqual(
      s.players.map((p) => p.team),
      [0, 0, 1, 1, 2, 2, 3, 3],
    );
    assert.ok(peer.room.local().grounded);
    assert.equal(peer.room.local().index, i);
    peer.room.action('bloom');
    peer.room.action('slot');
    if (i % 2) peer.room.action('pin', i, 10);
    if (i) peer.update(0);
  }
  await until(() => state.players.every((p) => p.slot === 1), 'all seven guest inputs');
  host.update();
  await until(() => ready(2), 'spring launches');
  for (const peer of party) {
    const s = peer.room.state;
    assert.equal(s.field.blooms.length, 8);
    assert.ok(s.players.every((p) => p.slot === 1 && !p.grounded && p.vy > 10));
    assert.deepEqual(
      s.markers.map((m) => m.x),
      [1, 3, 5, 7],
    );
    assert.ok(peer.stats.bytes <= 2048);
    assert.deepEqual(
      standings(s).map((g) => g.players.length),
      [2, 2, 2, 2],
    );
  }
  host.room.settings.mode = HUNT;
  host.room.launch();
  host.update(0.1);
  await until(() => ready(3), 'shared hunt');
  for (const peer of party) {
    const s = peer.room.state;
    assert.equal(s.mode, HUNT);
    assert.equal(s.players.length, 8);
    assert.ok(s.players.every((p) => p.team === 0));
    assert.ok(s.boss.hp > 4000);
    assert.equal(s.field.blooms.length, 0);
    assert.ok(peer.stats.bytes <= 2048);
  }
  host.ws.close();
  await until(() => guests.every((peer) => peer.game.snapshot.players.length === 7), 'host change');
  assert.equal(guests[0].room.host(), true);
  assert.ok(guests.every((peer) => peer.room.screen === 'lobby' && peer.room.state === null));
  guests[0].room.settings.mode = ARENA;
  guests[0].room.launch();
  guests[0].update();
  await until(
    () => guests.every((peer) => peer.room.state?.players.length === 12),
    'new host starts a bot-filled rematch',
  );
});
