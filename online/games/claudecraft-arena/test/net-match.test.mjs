// Eight friends, one bad Wi-Fi, one whole evening: lobby, match, results, rematch. Real sessions in a room in memory.
import assert from 'node:assert/strict';
import test from 'node:test';
import { AWARDS } from '../src/data/awards.js';
import { table } from './helpers/table.mjs';

test('Arena with eight people from the lobby to the rematch, 80 ms, 20 ms jitter, 3% loss', async () => {
  const t = table({ seats: 8, latency: 80, jitter: 20, loss: 0.03, names: ['Ada', 'Bo', 'Cem', 'Dana', 'Eli', 'Fay', 'Gus', 'Hana'], seed: 3 });
  await t.until(() => t.seats.every((s) => s.net.phase === 'live' && s.frame.screen === 'lobby'));
  assert.equal(t.seats[3].frame.units.filter((u) => u.on).length, 8, 'everybody stands in the lobby');
  assert.deepEqual(t.same((s) => s.frame.units.filter((u) => u.on).map((u) => u.name)).size, 1);
  const picks = ['warrior', 'mage', 'rogue', 'shaman', 'paladin', 'mage', 'warrior', 'rogue'];
  await Promise.all([...t.seats.map((s, i) => s.session.act('pick', { pick: picks[i] })), t.run(600)]);
  for (const s of t.seats) s.session.act('ready', { ready: true });
  await t.until(() => t.seats.every((s) => s.frame.screen === 'countdown'));
  await t.until(() => t.seats.every((s) => s.frame.screen === 'play' && s.frame.match.phase === 'fight'), 20000);
  t.seats.forEach((s, i) => assert.deepEqual([s.me.cls, s.me.isBot], [picks[i], false]));
  assert.ok(t.seats.every((s) => s.frame.units.filter((u) => u.on).length === 8 && s.frame.units.filter((u) => u.ally).length === 4));

  // My own body answers at once and still ends where the host has it.
  let worst = 0, sum = 0, n = 0;
  await t.run(16000, () => {
    if (t.S?.m.phase !== 'fight') return;
    for (const s of t.seats.slice(1)) {
      const u = t.S.slots[s.me?.slot];
      if (!u || u.body.drive || u.form !== 'fighter' || !(u.hp > 0)) continue;
      const e = Math.hypot(u.body.x - s.me.x, u.body.z - s.me.z);
      worst = Math.max(worst, e);
      sum += e;
      n++;
    }
  });
  assert.ok(sum / n < 1.4, 'my body is ' + (sum / n).toFixed(2) + ' m from the truth on average, worst ' + worst.toFixed(1));
  // Four rounds, the losers are helped a little so the test stays short.
  for (let i = 0; i < 6 && t.S?.m.phase !== 'over' && t.lobby.phase === 'play'; i++) {
    await t.until(() => t.S?.m.phase === 'fight' || t.lobby.phase !== 'play', 30000);
    if (t.lobby.phase !== 'play') break;
    await t.run(2500);
    t.fell(i % 3 === 1 ? 0 : 1);
    await t.until(() => t.S?.m.phase !== 'fight' || t.lobby.phase !== 'play', 20000);
    await t.run(700);
    assert.equal(t.same((s) => [s.frame.match.score, s.frame.match.round]).size, 1, 'everybody sees the same score');
  }
  await t.until(() => t.seats.every((s) => s.frame.screen === 'results'), 30000);
  const r = t.seats[5].net.shared.lobby.results, ids = t.seats.map((s) => s.id);
  assert.match(r.title, / wins 3-/);
  assert.equal(r.winners.length, 4);
  assert.deepEqual(r.rows.map((x) => x.id).sort(), [...ids].sort());
  assert.deepEqual(r.awards.map((a) => a.player).sort(), [...ids].sort(), 'one award for everybody');
  assert.equal(new Set(r.awards.map((a) => a.id)).size, 8, 'all different');
  assert.ok(r.awards.every((a) => AWARDS.some((x) => x.id === a.id)));
  assert.ok(r.rows.every((x) => [x.takedowns, x.falls, x.damage, x.healing, x.fame].every(Number.isInteger)));

  for (const s of t.seats) s.session.act('rematch', {});
  await t.until(() => t.seats.every((s) => s.frame.screen === 'play'), 20000);
  assert.deepEqual(t.S.m.score, [0, 0]);
  assert.notEqual(t.S.m.arena, 'tusk', 'the next arena');
  await t.run(6000);
  t.room.assertClean();
  for (const s of t.seats) assert.deepEqual(s.net.stats.warnings, []);
  const { snapshotMax, checkpointBytes } = t.host().net.stats;
  assert.ok(snapshotMax > 300 && snapshotMax <= 700, 'snapshot ' + snapshotMax);
  assert.ok(checkpointBytes <= 4096, 'checkpoint ' + checkpointBytes);
  assert.equal(t.room.counters.limited, 0, 'no refused events');
  console.log('# snapshot', snapshotMax, 'checkpoint', checkpointBytes, 'own error', (sum / n).toFixed(2), 'worst', worst.toFixed(1), JSON.stringify(t.room.counters));
});
