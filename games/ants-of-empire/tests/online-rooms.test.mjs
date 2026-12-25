// People come, choose a colony, leave and come back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { dice, world, busy, same, meet } from './online-tools.mjs';
import { crew, lobby, lobbyTitle } from '../assets/lobby.js';
import { nameFrom } from '../assets/room.js';
import { homeOf } from '../assets/field.js';

test('people choose their colony before the battle', async () => {
  const w = world(),
    a = w.add('ann'),
    b = w.add('bob');
  await w.run(0.5);
  a.room.set({ players: 22 });
  await w.run(0.5);
  b.room.sit(1);
  await w.run(0.5);
  for (const d of [a, b]) assert.deepEqual(d.room.people.map((p) => (p.bot ? '-' : p.name)), ['Player 1', 'Player 2', '-', '-']);
  // A place that is taken stays taken, and only the host changes the table.
  (b.room.sit(0), b.room.set({ map: 3 }), b.room.start());
  await w.run(0.5);
  assert.equal(a.room.me, 0);
  assert.equal(a.room.table.map, 1);
  assert.equal(a.room.table.phase, 'lobby');
  // Fewer colonies: everyone sits down again.
  a.room.set({ players: 2 });
  await w.run(0.5);
  assert.deepEqual([a.room.me, b.room.me], [0, 1]);
});

test('a room that does not open is something else than a room that is gone', async () => {
  const w = world(),
    [a, b] = [w.add('ann'), w.add('bob')];
  w.room.leave(b.seat);
  assert.deepEqual([b.notes, b.why], [['enter', 'left'], 'never']);
  await w.run(0.5);
  w.room.leave(a.seat);
  assert.deepEqual([a.notes, a.why], [['enter', 'left'], undefined]);
});

test('someone who comes later takes the colony of a bot', async () => {
  const w = world(),
    [a, b] = await meet(w, ['ann', 'bob'], { players: 4 }),
    luck = dice(21);
  await w.run(60, () => (busy(a, luck), busy(b, luck)));
  const c = w.add('cat');
  await w.run(1);
  assert.equal(c.b, undefined, 'nothing happens before a colony is chosen');
  assert.equal(c.room.table.phase, 'battle');
  c.room.sit(2);
  await w.run(4);
  assert.equal(c.b.me, 2);
  assert.ok(!a.b.state.sides[2].ai && a.b.state.sides[3].ai);
  await w.run(60, () => w.devices.forEach((d) => busy(d, luck)));
  assert.ok(c.orders > 10);
  await same(w);
});

test('a bot goes on when someone leaves, and gives the colony back', async () => {
  const w = world(),
    [a, b, c] = await meet(w, ['ann', 'bob', 'cat'], { players: 4, difficulty: 'Hard' }),
    luck = dice(8);
  await w.run(40, () => w.devices.forEach((d) => busy(d, luck)));
  w.room.leave(b.seat);
  w.devices = [a, c];
  await w.run(3);
  assert.ok(a.b.state.sides[1].ai, 'a bot plays');
  assert.equal(b.why, undefined);
  assert.equal(b.notes.at(-1), 'left');
  await w.run(50, () => w.devices.forEach((d) => busy(d, luck)));
  // The same person comes back with a new seat.
  const again = w.add('bob');
  await w.run(5);
  assert.equal(again.b.me, 1);
  assert.ok(!a.b.state.sides[1].ai);
  await w.run(30, () => w.devices.forEach((d) => busy(d, luck)));
  await same(w);
});

test('someone gives up the battle but stays in the room', async () => {
  const w = world(),
    [a, b] = await meet(w, ['ann', 'bob']);
  b.room.leave();
  await w.run(1);
  assert.equal(b.b, undefined);
  assert.equal(b.notes.at(-1), 'closed');
  assert.ok(a.b.state.sides[1].ai);
  assert.equal(b.room.me, undefined, 'and does not get it back without asking');
  b.room.sit(1);
  await w.run(4);
  assert.equal(b.b.me, 1);
  await same(w);
});

// The last hit is missing on one device. It must not wait for the host for ever.
test('a device that missed the end hears of it', async () => {
  const w = world(),
    [a, b] = await meet(w, ['ann', 'bob']);
  const nest = (d) => d.b.state.entities.find((e) => e.kind === 'nest' && e.team === 1),
    soldier = a.b.state.entities.find((e) => e.kind === 'soldier' && e.team === 0);
  nest(a).hp = 1;
  Object.assign(soldier, { x: nest(a).x + 5, z: nest(a).z, hp: 5000 });
  for (let i = 0; i < 80 && !a.b.over; i++) await w.run(0.1);
  await w.run(2);
  assert.deepEqual([b.b.over, b.b.state.winner, b.b.repairs, nest(b)], [true, 0, 1, undefined]);
});

test('the end of a battle and the next one', async () => {
  const w = world(),
    [a, b] = await meet(w, ['ann', 'bob']);
  // The last hit on the red nest, on both devices in the same turn.
  a.b.system({ type: 'speed', speed: 2 });
  for (const d of [a, b])
    for (const e of d.b.state.entities) {
      if (e.kind === 'nest' && e.team === 1) e.hp = 1;
      if (e.kind === 'soldier' && e.team === 0) e.hp = e.maxHp = 5000;
    }
  const army = a.b.state.entities.filter((e) => e.team === 0 && e.kind === 'soldier').map((e) => e.id),
    nest = a.b.state.entities.find((e) => e.kind === 'nest' && e.team === 1);
  a.give({ type: 'attackMove', ids: army, point: { x: nest.x, z: nest.z } });
  for (let i = 0; i < 60 && !b.b.over; i++) await w.run(1);
  assert.deepEqual([a.b.state.winner, b.b.state.winner], [0, 0]);
  assert.equal(a.b.over, true);
  b.room.leave();
  await w.run(1);
  assert.equal(b.b, undefined);
  assert.equal(b.room.me, 1, 'the place at the table stays');
  a.room.leave();
  await w.run(1);
  assert.equal(b.room.table.phase, 'lobby');
  (a.room.set({ map: 3 }), a.room.start());
  await w.run(3);
  assert.equal(b.b.state.seed, 3);
  assert.ok(b.b.known > 0);
  await same(w);
});

test('everyone sees who plays which colony, and a name is only text', async () => {
  const w = world(),
    [a] = await meet(w, ['ann', 'bob'], { players: 22 }),
    l = (english) => english,
    words = (html) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  assert.equal(words(crew(a.room, l)), 'You Player 2 against Bot Bot');
  const game = a.room.game,
    players = game.players.map((p) => ({ ...p, displayName: '<img src=x onerror=alert(1)>' }));
  Object.defineProperty(game, 'players', { get: () => players });
  for (const html of [crew(a.room, l), lobby(a.room, { l, button: () => '', maps: [], level: l })]) {
    assert.ok(!html.includes('<img src=x'));
    assert.ok(html.includes('<bdi>&#60;img src=x'));
  }
});

test('everyone is called by the name they chose, and people hear who comes and goes', async () => {
  const w = world(),
    a = w.add('ann');
  a.room.rename('  Osama\u202e  <b> ');
  await w.run(3);
  assert.ok(a.room.alone);
  const b = w.add('bob');
  b.room.rename('Nour');
  await w.run(0.6);
  assert.deepEqual(a.news, [], 'the name may still be on its way');
  await w.run(3);
  assert.ok(!a.room.alone);
  assert.deepEqual([a.news, b.news], [['+Nour'], []]);
  for (const d of [a, b]) assert.deepEqual(d.room.people.map((p) => p.name), ['Osama <b>', 'Nour']);
  // The name can change at any time, and an empty one brings ONVO's own back.
  (b.room.rename('Noor'), await w.run(3));
  assert.equal(a.room.people[1].name, 'Noor');
  (b.room.rename(''), await w.run(3));
  assert.equal(a.room.people[1].name, 'Player 2');
  w.room.leave(b.seat);
  await w.run(1);
  assert.deepEqual(a.news, ['+Nour', '-Player 2']);
  assert.ok(a.room.alone);
  assert.deepEqual([nameFrom(5), nameFrom('x'.repeat(50)).length, nameFrom('a\nb')], ['', 24, 'a b']);
});

// The pages ask the document where the pictures are.
globalThis.document ??= { createElement: () => ({ getAttribute: () => null }) };
test('the host waits, and the start button lights up when somebody comes', async () => {
  const w = world(),
    a = w.add('ann'),
    l = (en) => en,
    page = (d) => lobby(d.room, { l, button: (act, text, icon, look = '') => `<button class="${look}" data-act="${act}">${text}</button>`, maps: ['A', 'B', 'C'], level: l });
  await w.run(0.5);
  assert.equal(lobbyTitle(a.room, l), 'Waiting for Players');
  assert.match(page(a), /Waiting for a player to join.*data-act="cancelroom".*<button disabled class="primary" data-act="roomstart"/s);
  assert.doesNotMatch(page(a), /roommap|Bot/);
  const b = w.add('bob', { name: 'Nour' });
  await w.run(0.5);
  assert.equal(lobbyTitle(a.room, l), 'Ready to Start');
  assert.match(page(a), /<bdi>Nour<\/bdi> joined! You can start.*<button class="primary lit" data-act="roomstart"/s);
  assert.match(page(b), /Waiting for <bdi>Player 1<\/bdi> to start/);
  assert.doesNotMatch(page(b), /roomstart/);
});

test('an attack says who it is, to the person attacked, the attacker and the ally', async () => {
  const w = world(),
    [a, b, c] = await meet(w, ['ann', 'bob', 'cat'], { players: 22 }), // ann 0 and bob 3 against cat 1
    said = [];
  const { state } = a.b,
    goal = homeOf(state, 1),
    army = state.entities.filter((e) => e.team === 0 && ['soldier', 'spitter'].includes(e.kind)).map((e) => e.id);
  assert.equal(b.b.me, 3);
  // Everyone is put next to the nest on every device.
  for (const d of [a, b, c]) for (const e of d.b.state.entities) if (army.includes(e.id)) ((e.x = goal.x + 9), (e.z = goal.z + 9 + (e.id % 4)));
  a.frame = function (dt) {
    this.b?.play(dt);
    said.push(...this.b.state.events.filter((e) => e.message && e.by !== undefined).map((e) => [e.type, e.for, e.by, e.message]));
    this.b.state.events.length = 0;
  };
  a.give({ type: 'attackMove', ids: army, point: { x: goal.x, z: goal.z } });
  await w.run(8);
  const has = (type, to) => said.filter((x) => x[0] === type && x[1] === to && x[2] === 0).map((x) => x[3]);
  assert.match(has('alert', 1)[0], /attack/);
  assert.deepEqual(has('raid', 0), ['You are attacking the enemy!']);
  assert.deepEqual(has('raid', 3), ['Your ally is attacking the enemy!']);
  await same(w);
});
