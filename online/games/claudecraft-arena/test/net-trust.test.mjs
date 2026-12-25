// What a guest sends is never trusted, and what everybody hears stays small.
import assert from 'node:assert/strict';
import test from 'node:test';
import { packPress } from '../src/protocol.js';
import { table } from './helpers/table.mjs';

test('nonsense, spam and foreign cards change nothing', async () => {
  const t = table({ seats: 3 });
  await t.fight({ size: 2 });
  const [a, b] = t.seats, bad = [null, 7, 'x', [], {}, [1], [NaN, 1, 2], ['smash'], [99, 1, 2, 3, 4], { q: 1 }, [0, -1e20, 1e20, 'a', null, []], Array(400).fill(1)];
  t.S.slots.forEach((u) => (u.hp = u.hpMax = 50000));
  b.idle = true;
  for (const data of bad) b.net.press('b', data);
  await t.run(400);
  for (const data of bad) {
    b.net.sendInput(data);
    await t.run(70);
  }
  for (const name of ['b', 'qa', 'boon', 'say', 'swap', 'hat', 'option', 'start', 'toString', '__proto__']) for (const data of [null, 5, { id: 'nope', line: 'nope', hat: 'nope', key: 'mode', value: 'ring' }]) {
    const answer = t.ask(b, name, data);
    if (name === 'b') assert.equal(await answer, null);
    else await assert.rejects(answer, name);
  }
  // A hundred presses in one second from one hand.
  const now = b.net.time();
  for (let i = 0; i < 100; i++) b.net.press('b', packPress('smash', now, 0, 0, 0, 0));
  await t.run(3000);
  const mine = a.log.filter((e) => e.name === 'use' && e.by === b.me.slot && e.what.endsWith('.smash')).length;
  assert.ok(mine <= 2, 'cooldowns hold: ' + mine);
  // Somebody claims to be on the other side of the arena.
  const body = { ...t.S.slots[b.me.slot].body };
  for (let i = 0; i < 20; i++) {
    b.net.sendInput([0, 0, 0, 0, 15, 3000, -3000]);
    await t.run(40);
  }
  const after = t.S.slots[b.me.slot].body;
  assert.ok(Math.hypot(after.x - body.x, after.z - body.z) < 9);
  t.S.slots.forEach((u) => assert.ok([u.hp, u.hype, u.body.x, u.body.z, u.body.yaw].every(Number.isFinite)));
  t.room.assertClean();
  assert.ok(t.seats.every((s) => s.net.phase === 'live'));
});

test('the draft: only my own cards, all have chosen and it goes on, quick lines and hats arrive', async () => {
  const t = table({ seats: 2 });
  await t.fight({ size: 1 });
  const [a, b] = t.seats;
  t.fell(b.me.team);
  await t.until(() => t.S.m.phase === 'draft');
  await t.until(() => b.frame.draft);
  assert.deepEqual([b.frame.draft.cards[a.me.slot].length, b.frame.draft.cards[b.me.slot].length], [3, 4], 'the loser sees one more');
  const other = b.frame.draft.cards[a.me.slot].find((id) => !b.frame.draft.cards[b.me.slot].includes(id));
  if (other) await assert.rejects(t.ask(b, 'boon', { id: other }), /not on the table/);
  const mine = b.frame.draft.cards[b.me.slot][3];
  assert.equal(await t.ask(b, 'boon', { id: mine }), mine);
  a.idle = b.idle = true;
  const from = t.room.now;
  await t.ask(a, 'boon', { id: a.frame.draft.cards[a.me.slot][0] });
  await t.until(() => t.S.m.phase === 'ready');
  assert.ok(t.room.now - from < 2600, 'nobody waits for the clock');
  await t.ask(b, 'hat', { hat: 'crown' }).catch(() => {});
  await t.ask(b, 'say', { line: b.session.lobby ? (await import('../src/protocol.js')).LINES[0].id : '' });
  await t.run(400);
  assert.ok(a.log.some((e) => e.name === 'say' && e.by === b.me.slot));
  assert.deepEqual(b.me.boons, [mine]);
  await assert.rejects(t.ask(b, 'swap'), /between rounds|even/);
  t.room.assertClean();
});

test('friends who all chose one side fight bots, and one of them can help out there', async () => {
  const t = table({ seats: 4 });
  await t.until(() => t.seats.every((s) => s.frame.screen === 'lobby'));
  for (const s of t.seats) await t.ask(s, 'team', { team: 0 });
  await t.fight();
  assert.deepEqual([0, 1].map((team) => t.S.slots.filter((u) => u.team === team && !u.isBot).length), [4, 0]);
  assert.ok(t.S.slots.filter((u) => u.team === 1).length >= 1);
  t.fell(1);
  await t.until(() => t.S.m.phase === 'draft');
  const d = t.seats[3], slot = d.me.slot;
  assert.equal(await t.ask(d, 'swap'), true);
  await t.until(() => d.me.team === 1);
  assert.equal(d.me.slot, slot);
  await t.until(() => t.S.m.phase === 'fight', 20000);
  await t.run(1500);
  assert.ok(t.seats[0].frame.units[slot].ally === false && d.frame.units.filter((u) => u.ally).length >= 1);
  t.room.assertClean();
});

test('bad Wi-Fi: everything arrives in heaps, the round goes on and nobody is lost', async () => {
  const t = table({ seats: 4, latency: 90, jitter: 40, loss: 0.05, stall: { every: 1500, ms: 220 } });
  await t.fight({ size: 2 });
  await t.run(12000);
  assert.ok(t.seats.every((s) => s.net.phase === 'live' && s.frame.screen === 'play'));
  assert.ok(t.seats.every((s) => (s.seen.hit ?? 0) > 5));
  t.room.assertClean();
  for (const s of t.seats) assert.deepEqual(s.net.stats.warnings, []);
});
