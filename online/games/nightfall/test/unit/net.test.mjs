// Rooms in memory (testkit/fake-room.mjs, virtual time): start, secrecy, leaving, late join, reload of the host, new host, referee. Owner: core.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeRoom } from '../../../../testkit/fake-room.mjs';
import { createSession } from '../../src/net/session.js';
import { createReferee } from '../../src/net/referee.js';
import { openView } from '../../src/net/protocol.js';
import { readKeys } from '../../src/net/seal.js';

const sides = (s) => s.debug.state.actors.map((a) => a?.side?.[0]).join('');
function party(seats, seed = 9) {
  const room = fakeRoom({ seats, seed, latency: 45, jitter: 15 }), views = [], frames = [];
  const open = (game, i) => {
    const s = createSession(game, { onMotion: (v) => void (views[i] = v) });
    room.attach(game, { ...s.handlers, signal: (from, data) => (data?.t === 's' && frames.push(data.d), s.handlers.signal(from, data)) });
    return s;
  };
  const list = room.games.map(open);
  return { room, views, frames, open, list, live: () => room.until(() => list.every((s) => s.phase === 'live')), tide: async () => (list[0].act('start'), await room.until(() => list[0].shared.round.phase === 'tide', 30000), await room.advance(1500)) };
}

test('every guest sees only the own section', async () => {
  const p = party(4);
  await p.live();
  await p.tide();
  const guest = p.list[1], index = guest.net.me.index, key = readKeys(guest.mine.key).down, frame = p.frames.at(-1);
  assert.ok(openView(frame, index, key));
  for (const other of [1, 2, 3].filter((i) => i !== index)) assert.equal(openView(frame, other, key), null);
  assert.equal(p.room.errors.length, 0);
});
test('leave, late join, reload of the host and a new host in a meeting', async () => {
  const p = party(4);
  await p.live();
  await p.tide();
  const left = p.list[2].mine.i;
  p.room.leave(2);
  await p.room.advance(5000);
  assert.ok(p.list[0].shared.cast.find((c) => c.i === left).bot, 'a wind-up goes on for the leaver');
  const late = p.open(await p.room.join('Late'), 4);
  await p.room.advance(3000);
  assert.ok(late.mine.i >= 0 && late.mine.took, 'the late joiner plays a wind-up');
  await p.room.advance(6000);
  const before = sides(p.list[0]);
  p.list[0].dispose();
  p.room.drop(0);
  await p.room.advance(1500);
  assert.equal(p.list[1].phase, 'host-away');
  p.room.back(0);
  p.list[0] = p.open(p.room.games[0], 0);
  await p.room.advance(4000);
  assert.equal(sides(p.list[0]), before, 'same roles after a reload');
  assert.equal(p.list[1].phase, 'live');
  const s = p.list[0].debug.state;
  s.round.until = s.now + 100;
  await p.room.advance(4000);
  p.room.transfer(1);
  await p.room.advance(2500);
  assert.equal(p.list[1].mode, 'host');
  assert.equal(sides(p.list[1]), before, 'same roles on the new host');
  assert.equal(p.list[0].phase, 'live');
  assert.equal(p.room.errors.length, 0);
});
test('ten people stay inside the free budgets', async () => {
  const p = party(10, 5);
  await p.live();
  await p.tide();
  await p.room.advance(8000);
  const stats = p.list[0].net.stats;
  assert.ok(stats.snapshotMax <= 1700, 'snapshot ' + stats.snapshotMax);
  assert.ok(stats.checkpointBytes <= 7900, 'checkpoint ' + stats.checkpointBytes);
  assert.equal(p.room.counters.tooLarge, 0);
  assert.equal(p.room.errors.length, 0);
});
test('the same session talks to the trusted referee', async () => {
  let now = 0;
  const timers = [], later = [], games = [], ids = ['aaaaaaaaaaaaaaaaaaa1', 'aaaaaaaaaaaaaaaaaaa2', 'aaaaaaaaaaaaaaaaaaa3'], access = [];
  const every = (fn, ms) => {
    const t = { fn, ms, at: now + ms };
    timers.push(t);
    return () => timers.splice(timers.indexOf(t), 1);
  };
  const referee = createReferee({ game: 'nightfall', seats: () => ({ host: ids[0], players: ids, reserved: ids }), restrict: (a) => access.push(a), authoritative() {}, send: (id, data) => later.push([now + 40, () => sessions[ids.indexOf(id)]?.handlers.event('@rules', JSON.parse(JSON.stringify(data)))]) > 0 }, { now: () => now, every, seed: 4 });
  for (const self of ids)
    games.push({
      snapshot: { connection: 'connected', rulesOnly: true, self, host: ids[0], players: ids, seats: ids }, players: ids.map((id, i) => ({ id, displayName: 'Name ' + i })),
      emit: async (data, to) => (assert.equal(to, '@rules'), void later.push([now + 40, () => referee.receive(self, JSON.parse(JSON.stringify(data)))])), env: { now: () => now, ticker: every },
    });
  const views = [], sessions = games.map((g, i) => createSession(g, { onMotion: (v) => void (views[i] = v) }));
  const advance = async (ms) => {
    for (const end = now + ms; now < end; ) {
      now += 10;
      for (const t of [...timers]) if (now >= t.at) (t.at += t.ms), t.fn();
      for (const x of later.filter((l) => l[0] <= now)) later.splice(later.indexOf(x), 1), x[1]();
      await Promise.resolve();
    }
  };
  await advance(1000);
  assert.ok(sessions.every((s) => s.mode === 'referee' && s.phase === 'live' && s.shared.cast.length >= 3));
  sessions[1].act('ready', { ready: true }), sessions[2].act('ready', { ready: true });
  await advance(300);
  await Promise.all([sessions[0].act('start').catch((e) => assert.fail(e.message)), advance(14000)]);
  assert.equal(sessions[1].shared.round.phase, 'tide');
  assert.ok(sessions[1].mine.side && views[1].me.x > 0);
  assert.ok(access.at(-1).groups.length === 2, 'chat is split by the server');
  referee.close();
  sessions.forEach((s) => s.dispose());
});
