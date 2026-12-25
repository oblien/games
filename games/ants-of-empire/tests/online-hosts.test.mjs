// Broken connections, sleeping phones and a host who goes away.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dice, world, busy, same, meet } from './online-tools.mjs';
import { STEP } from '../assets/online.js';
import { advance } from '../assets/rules.js';

test('a short break in the connection is caught up', async () => {
  const w = world(),
    [a, b] = await meet(w, ['ann', 'bob'], { players: 4 }),
    luck = dice(31);
  await w.run(20, () => w.devices.forEach((d) => busy(d, luck)));
  w.room.drop(b.seat);
  await w.run(8, () => busy(a, luck));
  assert.equal(b.room.trouble.what, 'lost');
  assert.ok(!a.b.state.sides[1].ai, 'the seat is kept');
  w.room.back(b.seat);
  await w.run(20, () => w.devices.forEach((d) => busy(d, luck)));
  assert.equal(b.room.trouble, undefined);
  assert.equal(b.b.repairs, 0, 'the missing turns were enough');
  await same(w);
});

test('a phone that was in the pocket catches up', async () => {
  const w = world(),
    [a, b] = await meet(w, ['ann', 'bob'], { players: 4 }),
    luck = dice(17);
  b.asleep = true;
  await w.run(90, () => busy(a, luck));
  b.asleep = false;
  await w.run(0.05);
  await w.run(6);
  assert.ok(a.b.turn - b.b.turn < 12, `back again: ${a.b.turn} and ${b.b.turn}`);
  await same(w);
});

for (const same_ of [true, false])
  test(`the host loads the page again and gets ${same_ ? 'the same' : 'another'} seat`, async () => {
    const w = world(),
      [a, b] = await meet(w, ['ann', 'bob'], { players: 22 }),
      luck = dice(13);
    await w.run(40, () => w.devices.forEach((d) => busy(d, luck)));
    const turn = b.b.known,
      next = w.again(a, same_);
    await w.run(8, () => busy(b, luck));
    assert.equal(next.b.me, 0);
    assert.ok(next.b.sealing, 'the host goes on');
    assert.ok(b.b.known > turn + 10);
    await w.run(30, () => w.devices.forEach((d) => busy(d, luck)));
    assert.ok(next.orders > 3);
    await same(w);
  });

test('another person becomes the host', async () => {
  const w = world(),
    [a, b, c] = await meet(w, ['ann', 'bob', 'cat'], { players: 4 }),
    luck = dice(41);
  await w.run(20, () => w.devices.forEach((d) => busy(d, luck)));
  w.room.transfer(b.seat);
  await w.run(6, () => w.devices.forEach((d) => busy(d, luck)));
  assert.deepEqual([a.b.leads, b.b.leads, c.b.leads], [false, true, false]);
  assert.ok(b.b.sealing);
  await w.run(20, () => w.devices.forEach((d) => busy(d, luck)));
  await same(w);
  // The old host may leave now.
  w.room.leave(a.seat);
  w.devices = [b, c];
  await w.run(3);
  assert.ok(b.b.state.sides[0].ai);
  await same(w);
});

test('when the host stays away, the battle goes on alone', async () => {
  const w = world(),
    [a, b] = await meet(w, ['ann', 'bob'], { players: 4 });
  await w.run(20);
  w.room.leave(a.seat);
  w.devices = [b];
  await w.run(5);
  assert.equal(b.room.trouble.what, 'away');
  await w.run(60);
  assert.equal(b.notes.at(-1), 'left');
  assert.equal(b.why, 'host_timeout');
  const s = b.rest.alone(),
    t = s.time;
  assert.deepEqual(s.sides.map((x) => !!x.ai), [true, false, true, true]);
  for (let i = 0; i < 2000; i++) advance(s, STEP);
  assert.ok(s.time > t + 90);
});
