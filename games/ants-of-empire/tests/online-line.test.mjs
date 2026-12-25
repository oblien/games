// ONVO takes twenty messages in a second, but only two of those that come at one moment. In
// the first real room (2026-12-25) the host sent too many together, sent the refused ones
// again in the same way, and the guests got nothing any more.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dice, world, busy, same, meet } from './online-tools.mjs';

const behind = (a, b) => a.b.known - (b.b?.known ?? 0);
async function still(w, d, seconds) {
  d.stuck = d.asleep = true;
  await w.run(seconds);
  d.stuck = d.asleep = false;
}

test('a host that stands still for a moment does not jam the messages', async () => {
  const w = world(),
    [a, b] = await meet(w, ['ann', 'bob']);
  for (const seconds of [0.7, 1.4, 5]) {
    await w.run(3);
    await still(w, a, seconds);
    await w.run(1.5);
    assert.ok(behind(a, b) <= 3, `${behind(a, b)} turns behind after ${seconds} s`);
  }
  const before = w.room.refused;
  await w.run(20);
  assert.equal(w.room.refused, before, 'nothing is refused while all is well');
  await same(w);
});

test('who has to wait for the host is told so', async () => {
  const w = world(),
    [a, b] = await meet(w, ['ann', 'bob']);
  await w.run(3);
  assert.equal(b.room.trouble, undefined);
  a.stuck = a.asleep = true;
  await w.run(4);
  assert.equal(b.room.trouble?.what, 'host');
  a.stuck = a.asleep = false;
  await w.run(4);
  assert.equal(b.room.trouble, undefined);
});

test('the battle comes back within seconds after the page was loaded again', async () => {
  const w = world(),
    [a, b] = await meet(w, ['ann', 'bob']);
  await still(w, a, 1.4);
  await w.run(30);
  const again = w.again(b, false);
  await w.run(3);
  assert.ok(again.b?.state, 'the copy has arrived');
  assert.ok(behind(a, again) <= 3);
  await same(w);
});

test('many orders at the same moment arrive in their order', async () => {
  const w = world(),
    [a, b] = await meet(w, ['ann', 'bob']);
  await w.run(3);
  const nest = b.b.state.entities.find((e) => e.team === 1 && e.kind === 'nest'),
    orders = Array.from({ length: 14 }, (_, i) => ({ type: 'rally', ids: [nest.id], point: { x: nest.x - 3 - i / 10, z: nest.z } }));
  for (const o of orders) assert.equal(b.give(o), undefined);
  await w.run(3);
  for (const d of [a, b]) assert.equal(d.b.state.entities.find((e) => e.id === nest.id).rally.x, orders.at(-1).point.x);
  await same(w);
});

test('a very long order travels in parts while the battle goes on', async () => {
  const w = world(),
    [a, b, c] = await meet(w, ['ann', 'bob', 'cat'], { players: 4 });
  await w.run(3);
  const sections = Array.from({ length: 150 }, (_, i) => ({ x: 40.25 + i / 8, z: -40.75 + i / 8, angle: 1.234, gate: false, level: 1 }));
  for (const d of [a, b]) d.b.give({ type: 'fence', sections });
  await w.run(2.5);
  assert.ok(w.room.log.every((m) => m.bytes < 8192));
  for (const d of [b, c]) {
    assert.ok(behind(a, d) <= 3, `${behind(a, d)} turns behind`);
    assert.equal([...d.b.log.values()].flat().filter(([, o]) => o.type === 'fence' && o.sections.length === 150).length, 2);
  }
  await same(w);
});

test('double speed with four busy people', async () => {
  const w = world(),
    all = await meet(w, ['ann', 'bob', 'cat', 'dan'], { players: 4 }),
    luck = dice(5);
  (all[0].room.nextSpeed(), all[0].room.nextSpeed());
  let late = 0;
  await w.run(40, () => all.forEach((d) => (busy(d, luck), (late = Math.max(late, behind(all[0], d))))));
  assert.equal(all[1].b.speed, 2);
  assert.ok(late <= 6, `${late} turns behind`);
  assert.ok(w.room.refused <= 2, `${w.room.refused} refused`);
  assert.ok(all.every((d) => d.orders > 10));
  await same(w);
});
