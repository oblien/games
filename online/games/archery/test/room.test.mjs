import test from 'node:test';
import assert from 'node:assert/strict';
import { FLAG } from '../src/config.js';
import { LOBBY } from '../src/data/modes.js';
import { freshField, spawn, spawnPoint } from '../src/sim/world.js';
import { openRoom as open, still } from './helpers.mjs';

const errors = (all) => all.flatMap((p) => p.client.net.stats.warnings);

test('three people meet, start a match with bots and see the same world', async () => {
  const { room, all, play } = await open({ seats: 3 });
  await play(2500);
  for (const p of all) assert.ok(p.view.ready && p.view.me, 'everybody has an archer');
  await Promise.all([all[1].client.net.act('pick', { pick: 'wren' }), play(300)]);
  await Promise.all([all[0].client.net.act('option', { key: 'mode', value: 'heist' }), play(300)]);
  await Promise.all([all[0].client.net.act('start'), play(4500)]);
  assert.equal(all[2].view.mode, 'heist');
  assert.equal(all[2].view.archers.length, 6);
  assert.equal(all[2].view.archers.filter((a) => a.bot).length, 3);
  assert.equal(all[1].view.me.hero, 'wren');
  // Player 1 runs. Everybody sees him where he is, within the delay.
  let run = 0;
  all[1].hands = () => ({ ...still, my: run++ < 90 ? -1 : 0 });
  await play(3000);
  const me = all[1].view.me, there = all[2].view.archers.find((a) => a.i === me.i), host = all[0].view.archers.find((a) => a.i === me.i);
  if (me.alive) for (const o of [there, host]) assert.ok(Math.hypot(o.x - me.x, o.z - me.z) < 0.3, 'differs by ' + Math.hypot(o.x - me.x, o.z - me.z));
  assert.deepEqual(errors(all), []);
  room.assertClean();
});

test('leaving, dropping out, coming late, a new host', async () => {
  const { room, all, play, add } = await open({ seats: 3, capacity: 8 });
  await play(2000);
  await Promise.all([all[0].client.net.act('start'), play(6000)]);
  const slot = all[2].view.me.i;
  room.leave(2);
  all[2].gone = true;
  await play(1500);
  const left = all[1].view.archers.find((a) => a.i === slot);
  assert.ok(left.bot && / bot$/.test(left.name), 'a bot goes on');
  add(await room.join('Late'));
  await play(3000);
  const late = all.at(-1);
  assert.equal(late.view.mode, 'heist');
  assert.ok(late.view.me && !(late.view.me.flags & FLAG.AWAY), 'the late guest plays');
  const before = all[1].view.archers.map((a) => a.hats.length).join();
  room.transfer(1);
  await play(3000);
  assert.ok(all[1].client.net.isHost);
  assert.equal(all[0].view.archers.length, 6);
  assert.equal(all[0].view.mode, 'heist');
  assert.ok(before.length > 0);
  room.assertClean();
});

test('the match moves to another map, everybody follows', async () => {
  const { all, play } = await open({ seats: 3 });
  await play(1200);
  const [host, guest] = all;
  await Promise.all([host.client.net.act('option', { key: 'level', value: -1 }), play(300)]);
  await Promise.all([host.client.net.act('start'), play(5500)]);
  assert.equal(guest.view.mode, 'heist');
  const w = host.client.net.state.w, before = guest.view.n;
  freshField(w, { map: 'aqueduct' });
  for (const a of w.archers) spawn(w, a, spawnPoint(w, a));
  await play(1000);
  for (const p of all) {
    assert.equal(p.view.map.id, 'aqueduct');
    assert.ok(p.view.ready && p.view.n !== before && p.view.me.alive);
    const real = w.archers[p.view.me.i];
    assert.ok(Math.hypot(p.client.body.x - real.x, p.client.body.z - real.z) < 0.3, 'the own body stands where the host says');
    assert.ok(Math.abs(p.client.body.x) <= 24 && Math.abs(p.client.body.z) <= 4.5);
  }
});

test('every mode and map the lobby offers starts without an error', async () => {
  for (const mode of LOBBY.options.find((o) => o.key === 'mode').values.map((v) => v.value)) {
    for (const map of LOBBY.options.find((o) => o.key === 'map').values.map((v) => v.value)) {
      const { all, play } = await open({ seats: 1 }), [host] = all;
      await play(600);
      await Promise.all([host.client.net.act('option', { key: 'mode', value: mode }), play(200)]);
      await Promise.all([host.client.net.act('option', { key: 'map', value: map }), play(200)]);
      await Promise.all([host.client.net.act('start'), play(6500)]);
      assert.notEqual(host.view.mode, 'warmup', mode + ' on ' + map);
      assert.ok(host.view.ready && host.view.me, mode + ' on ' + map);
      assert.deepEqual(errors(all), []);
    }
  }
});

test('a defeated or idle-handed person stays a person, only a silent page is played by the bot', async () => {
  const { all, play } = await open({ seats: 2 }), [host, guest] = all;
  await play(1200);
  await Promise.all([host.client.net.act('option', { key: 'mode', value: 'heist' }), play(300)]);
  await Promise.all([host.client.net.act('start'), play(5000)]);
  const w = host.client.net.state.w, a = w.archers[guest.view.me.i];
  assert.equal(a.name, w.archers[a.slot].name);
  let bot = 0;
  guest.watch = () => (bot += a.away ? 1 : 0);
  a.respawnAt = w.time + 9000;
  a.alive = false; // out for nine seconds, his page keeps talking
  await play(8000);
  assert.equal(bot, 0, 'the bot must not flicker in while somebody waits for his return');
  guest.gone = true; // the page freezes: nothing is sent any more
  await play(4500);
  assert.equal(a.away, true);
  guest.gone = false;
  await play(1500);
  assert.equal(a.away, false, 'back at the keyboard');
});
