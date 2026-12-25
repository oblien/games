// The whole room without a browser: the normal life of a room. More in net-rooms, net-faults, net-rules, net-clock and net-lobby.
import { test } from 'node:test';
import { assert, open, pack } from './net-kit.mjs';

test('two people play the same battle, then a rematch, then the Campaign', async () => {
  const T = await open({ options: { size: 1, map: 0 } }), [a, b] = T.matches;
  assert.notEqual(a.side, b.side);
  assert.equal(a.battle.slots.length, 2);
  const pad = (m) => m.battle.field.sites.findIndex((s, i) => s.side === m.side && !m.battle.bases[i]);
  for (const m of T.matches) assert.equal(await T.go(m.act('build', pad(m), 0)), true);
  assert.equal(b.battle.bases.filter(Boolean).length, 2);
  await T.same('first battle');
  assert.ok(a.debug.tick - b.debug.tick < 24, 'guest is at most 0.4 s behind, now ' + (a.debug.tick - b.debug.tick));
  assert.ok(pack(a.battle).length < 5200);
  assert.equal(b.debug.syncs, 0, 'a guest who was there at the start needs no copy of the battle');
  // the host ends the battle, both are back in the lobby
  await T.refuse(b.lobbyAct('stop'), /Only the host/);
  await T.go(a.lobbyAct('stop'), 600);
  assert.equal(b.lobby.phase, 'lobby');
  assert.equal(b.battle, null);
  await T.set({ mode: 'campaign', camp: 0 });
  await T.start();
  assert.equal(b.battle.duel, false);
  assert.equal(b.side, 0);
  await T.go(b.act('send'), 500);
  await T.go(a.act('build', 0, 0), 300);
  await T.same('campaign');
  T.clean();
});
test('a battle ends on both devices with the same result, both vote for a rematch', async () => {
  const T = await open({ options: { size: 1, map: 3, length: 'quick' } }), [a, b] = T.matches;
  // nobody defends the gate of the guest: a damaged state would show here at once
  for (const m of T.matches) m.battle.sides[1].hearts = 1;
  await T.until(() => a.battle.over && b.battle.over, 150000, 'the gate falls');
  assert.deepEqual(a.battle.result, b.battle.result);
  await T.until(() => b.lobby.phase === 'results', 9000);
  const { results } = b.lobby;
  assert.equal(results.winner, 0);
  assert.equal(results.reason, 'gate');
  assert.deepEqual(results.tally, [1, 0]);
  assert.equal(results.rows.length, 2);
  await T.go(Promise.all(T.matches.map((m) => m.lobbyAct('rematch', { vote: true }))), 500);
  await T.until(() => T.matches.every((m) => m.debug?.round === 2 && m.battle.tick > 60), 9000, 'second round');
  await T.same('rematch');
  assert.equal(b.debug.syncs, 0);
  T.clean();
});
test('practice alone, then a room with a friend', async () => {
  const T = await open({ seats: 1, solo: true, options: { map: 2 } }), [a] = T.matches;
  assert.equal(a.net.phase, 'solo');
  assert.deepEqual(a.battle.cfg.sizes, [2, 2], 'a partner and two rivals');
  assert.equal(a.battle.slots.filter((s) => s.bot).length, 3);
  assert.equal(await T.go(a.act('build', 0, 0)), true);
  await T.run(4000);
  assert.ok(a.battle.bases[0]);
  assert.ok(Math.abs(a.debug.tick - 60 * (T.r.now - 1000) / 1000) < 400);
  assert.equal(a.debug.stalls, 0);
  T.clean();
});
