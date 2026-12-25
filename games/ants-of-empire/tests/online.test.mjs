// One battle on several devices: is it really the same, and is nothing lost?
import test from 'node:test';
import assert from 'node:assert/strict';
import { dice, world, busy, same, meet, zipper } from './online-tools.mjs';
import { Shared, newBattle, checkOf, clean, STEP } from '../assets/online.js';
import { advance, command } from '../assets/rules.js';

test('two people play one battle, with slow and uneven messages', async () => {
  const w = world({ delay: 60, jitter: 120 }),
    [a, b] = await meet(w, ['ann', 'bob'], { difficulty: 'Hard' }),
    luck = dice(5);
  assert.deepEqual([a.b.me, b.b.me], [0, 1]);
  assert.equal(a.b.state.sides.filter((s) => s.ai).length, 0, 'no bots');
  await w.run(150, () => (busy(a, luck), busy(b, luck)));
  assert.ok(a.orders > 60 && b.orders > 60, `both gave orders: ${a.orders} and ${b.orders}`);
  assert.ok(b.b.turn > 650, 'the battle runs in real time: ' + b.b.turn);
  assert.equal(a.b.repairs + b.b.repairs, 0);
  await same(w);
});

test('four people, everyone for himself, and nobody sends too much', async () => {
  const w = world(),
    all = await meet(w, ['ann', 'bob', 'cat', 'dan'], { players: 4, map: 2 }),
    luck = dice(9);
  assert.deepEqual(all.map((d) => d.b.me), [0, 1, 2, 3]);
  w.room.log = [];
  const from = w.clock.now();
  await w.run(90, () => all.forEach((d) => busy(d, luck)));
  await same(w);
  const { log } = w.room;
  for (const d of all) {
    let most = 0;
    for (let t = from; t < w.clock.now(); t += 500) most = Math.max(most, log.filter((m) => m.from === d.seat && m.at >= t && m.at < t + 1000).length);
    assert.ok(most <= 20, 'messages in a second: ' + most);
  }
  assert.ok(Math.max(...log.map((m) => m.bytes)) < 4096, 'no long messages');
  const rate = log.reduce((n, m) => n + m.bytes, 0) / ((w.clock.now() - from) / 1000);
  assert.ok(rate < 3000, 'bytes in a second: ' + Math.round(rate));
});

test('two friends against two bots', async () => {
  const w = world(),
    [a, b] = await meet(w, ['ann', 'bob'], { players: 22, difficulty: 'Hard' }),
    luck = dice(3);
  assert.deepEqual([a.b.me, b.b.me], [0, 3], 'the friend is the ally');
  assert.deepEqual(a.b.state.sides.map((s) => !!s.ai), [false, true, true, false]);
  await w.run(220, () => (busy(a, luck), busy(b, luck)));
  await same(w);
});

test('a wrong order is refused at once and changes nothing', async () => {
  const w = world(),
    [a, b] = await meet(w, ['ann', 'bob']);
  const nest = b.b.state.entities.find((e) => e.kind === 'nest' && e.team === 0),
    before = checkOf(b.b.state);
  assert.equal(b.b.refuse({ type: 'produce', id: nest.id, kind: 'worker' }), 'Select your own building');
  assert.ok(b.b.refuse({ type: 'build', ids: [1], kind: 'nest', point: { x: 5, z: 5 } }));
  const own = b.b.state.entities.find((e) => e.kind === 'nest' && e.team === 1);
  assert.equal(b.b.refuse({ type: 'produce', id: own.id, kind: 'worker' }), undefined);
  assert.equal(checkOf(b.b.state), before, 'trying an order changes nothing');
  // Someone who sends orders for another colony gets nothing done.
  (b.room.say(a.seat, { t: 'order', b: a.b.id, r: { type: 'produce', id: nest.id, kind: 'worker' } }), await w.run(1));
  assert.equal(a.b.state.entities.find((e) => e.id === nest.id).queue.length, 0);
  await same(w);
});

test('nonsense from another device does no harm', () => {
  const point = { x: 5, z: 5 };
  for (const bad of [undefined, null, 5, 'x', {}, { type: 'toString' }, { type: 'build', ids: [1], kind: 'nest', point }, { type: 'order', ids: [1], point: { x: NaN, z: 1 } },
    { type: 'order', ids: 'all', point }, { type: 'order', ids: [1.5], point }, { type: 'fence', sections: [] }, { type: 'fence', sections: [{ x: 1 }] },
    { type: 'fence', sections: Array(500).fill({ x: 1, z: 1, angle: 0 }) }, { type: 'power', kind: 'age', point }, { type: 'produce', id: 3 }, { type: 'bot', team: 0 }])
    assert.equal(clean(bad), undefined, JSON.stringify(bad));
  assert.deepEqual(clean({ type: 'order', ids: [3], point: { x: 1.23456, z: 2, y: 9 }, target: undefined, id: 4, extra: 1 }), { type: 'order', ids: [3], point: { x: 1.23, z: 2 } });
  const once = clean({ type: 'fence', ids: [], sections: [{ x: 1.005, z: 2.3456, angle: 1.23456, gate: true, level: 2 }] });
  assert.deepEqual(clean(once), once);
});

test('a device with another battle is put right', async () => {
  const w = world(),
    [a, b] = await meet(w, ['ann', 'bob'], { players: 4 }),
    luck = dice(2),
    warn = console.warn;
  console.warn = () => {};
  await w.run(10, () => w.devices.forEach((d) => busy(d, luck)));
  // Something this small would grow into another battle.
  b.b.state.entities.find((e) => e.kind === 'worker' && e.team === 0).x += 1e-9;
  await w.run(15, () => w.devices.forEach((d) => busy(d, luck)));
  console.warn = warn;
  assert.equal(b.b.repairs, 1);
  assert.ok(b.notes.includes('swapped'));
  await same(w);
});

test('the speed is the same for everyone and only the host changes it', async () => {
  const w = world(),
    [a, b] = await meet(w, ['ann', 'bob']);
  b.room.nextSpeed();
  await w.run(1);
  assert.equal(a.b.speed, 1);
  (a.room.nextSpeed(), a.room.nextSpeed());
  await w.run(1);
  assert.deepEqual([a.b.speed, b.b.speed], [2, 2]);
  const t = b.b.state.time;
  await w.run(20);
  assert.ok(Math.abs(b.b.state.time - t - 40) < 2, 'twice as fast: ' + (b.b.state.time - t));
  await same(w);
});

test('the zipped copy is the same battle', async () => {
  globalThis.CompressionStream = zipper;
  const state = newBattle({ map: 1, players: 4, difficulty: 'Hard', who: [1, null, 1, null] });
  for (let i = 0; i < 1500; i++) advance(state, STEP);
  state.events.length = 0;
  let doc;
  const make = (seat, host, others) => {
    const d = new Shared({ id: 'x', me: 0, say: (to, m) => setTimeout(() => others[to]?.hear(seat, m)), keep: async (v) => ((doc = JSON.parse(JSON.stringify(v))), 'key'), get: async () => doc, others: () => [] });
    return ((d.host = host), d);
  };
  const devices = {},
    a = (devices.a = make('a', 'a', devices)),
    b = (devices.b = make('b', 'a', devices));
  (a.set(state, 75), (a.leads = true));
  b.beat();
  for (let i = 0; i < 100 && !b.state; i++) (await new Promise((ok) => setTimeout(ok, 10)), a.beat());
  globalThis.CompressionStream = undefined;
  assert.ok(doc.zip.length < 60000, 'small enough: ' + doc.zip.length);
  assert.equal(checkOf(b.state), checkOf(state));
  assert.equal(b.turn, 75);
  for (const s of [state, b.state]) for (let i = 0; i < 400; i++) advance(s, STEP);
  assert.equal(checkOf(b.state), checkOf(state));
  assert.equal(command(b.state, { type: 'mend', ids: [] }, 0), command(state, { type: 'mend', ids: [] }, 0));
});
