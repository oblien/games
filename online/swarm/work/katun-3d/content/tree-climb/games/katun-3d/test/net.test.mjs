// The game over a simulated ONVO room: lobby, start, prediction, late join, leaving, host change.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeRoom } from '../../../testkit/fake-room.mjs';
import { intoSeason, player, run } from './helpers.mjs';

test('three friends start a year, walk, and the host agrees with everybody', async () => {
  const room = fakeRoom({ seats: 3, latency: 60, jitter: 20, loss: 0.03 }), ps = [];
  for (const game of room.games) ps.push(await player(room, game));
  await run(room, ps, 2500);
  assert.ok(ps.every((p) => p.net.phase === 'live'), ps.map((p) => p.net.phase).join());
  assert.equal(ps[1].view.match.kind, 'yard');
  assert.equal(ps[2].view.bodies.size, 3);
  assert.equal(ps[1].net.shared.lobby.opts.n, 3);
  await intoSeason(room, ps);
  const [host, a, b] = ps;
  assert.equal(a.view.match.kind, 'season');
  assert.equal(a.view.bodies.size, 6, 'every house has two villagers');
  assert.equal(new Set(ps.map((p) => p.view.me.info.house)).size, 3);
  const x0 = a.view.me.x, z0 = a.view.me.z;
  const g = a.view.ground.map.homes[a.view.me.info.home].gate;
  a.stick(g.nx, g.nz);
  await run(room, ps, 120);
  assert.ok(Math.hypot(a.view.me.x - x0, a.view.me.z - z0) > 0.2, 'the own villager moves before the host can answer');
  await run(room, ps, 900);
  a.stick(0, 0);
  await run(room, ps, 900);
  const there = a.onHost(host);
  assert.ok(Math.hypot(there.x - a.view.me.x, there.z - a.view.me.z) < 0.25, 'prediction ends where the host has me: ' + [there.x, a.view.me.x, there.z, a.view.me.z].map((v) => v.toFixed(2)));
  const seen = b.view.bodies.get(a.view.myId);
  assert.ok(Math.hypot(there.x - seen.x, there.z - seen.z) < 0.1, 'others see it too');
  room.assertClean();
});

test('late join takes over a cousin, leaving gives the villager back', async () => {
  const room = fakeRoom({ seats: 2, latency: 40, capacity: 6 }), ps = [];
  for (const game of room.games) ps.push(await player(room, game));
  await run(room, ps, 1500);
  await intoSeason(room, ps);
  assert.equal(ps[0].view.match.houses, 2);
  const cousins = ps[0].rules.game.m.bodies.filter((b) => !b.seat).length;
  assert.equal(cousins, 2);
  const late = await player(room, await room.join('Late'));
  ps.push(late);
  await run(room, ps, 1500);
  assert.equal(late.net.phase, 'live');
  assert.ok(late.view.me, 'plays at once');
  assert.equal(ps[0].rules.game.m.bodies.length, 4);
  room.leave(2);
  ps.pop();
  await run(room, ps, 1500);
  assert.equal(ps[0].rules.game.m.bodies.filter((b) => !b.seat).length, 2);
  room.assertClean();
});

test('a new host continues the same season', async () => {
  const room = fakeRoom({ seats: 3, latency: 40 }), ps = [];
  for (const game of room.games) ps.push(await player(room, game));
  await run(room, ps, 1500);
  await intoSeason(room, ps);
  await run(room, ps, 6000);
  const before = { t1: ps[1].view.match.t1, now: ps[1].view.now, animals: ps[1].view.animals.size, home: ps[1].view.me.info.home };
  room.transfer(1);
  await run(room, ps, 5000);
  assert.ok(ps[1].net.isHost);
  const v = ps[2].view;
  assert.equal(v.match.kind, 'season');
  assert.equal(v.animals.size, before.animals);
  assert.equal(ps[1].view.me.info.home, before.home);
  assert.ok(Math.abs(v.match.t1 - v.now - (before.t1 - before.now)) < 9000, 'the clock goes on');
  room.assertClean();
});
