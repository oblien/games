// The game in the in-memory room of the testkit: latency, late join, leave, host change, traffic.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fakeRoom } from '../../../testkit/fake-room.mjs';
import { createGameNet } from '../src/net/game.js';
import { decodeSnap } from '../src/protocol.js';

export function seatUp(room, game) {
  const log = [], seat = { log, snaps: 0, last: null, count: {} };
  seat.net = createGameNet(game, {
    onSnapshot: (d) => { seat.snaps++; seat.last = decodeSnap(d); assert.ok(seat.last, 'snapshot decodes'); },
    onEvent: (name, data) => { log.push([name, data]); seat.count[name] = (seat.count[name] ?? 0) + 1; },
  });
  room.attach(game, seat.net.handlers);
  return seat;
}
const walk = (seats, room) => { for (const [n, s] of seats.entries()) { const a = room.now / 700 + n * 2; s.net.sendInput({ x: +Math.cos(a).toFixed(2), z: +Math.sin(a * 0.7).toFixed(2), h: 0 }); } };
async function play(room, seats, ms) { for (let t = 0; t < ms; t += 50) { walk(seats, room); if (t % 1500 === 0) for (const s of seats) s.net.press('kick', { t: s.net.time(), x: 1, z: 0 }); await room.advance(50); } }

test('two people play a match with bots, one more joins, one leaves', async () => {
  const room = fakeRoom({ seats: 2, latency: 60, jitter: 20 }), seats = room.games.map((g) => seatUp(room, g));
  await room.advance(1500);
  assert.equal(seats[1].net.phase, 'live');
  assert.equal(seats[1].net.shared.lobby.phase, 'lobby');
  assert.equal(seats[1].last.kids.length, 4, 'the warm-up already has bots');
  const started = seats[0].net.act('start'); await room.advance(400); await started;
  await play(room, seats, 12000);
  assert.equal(seats[1].net.shared.lobby.phase, 'play');
  assert.equal(seats[1].last.kids.length, 4);
  const late = seatUp(room, await room.join('Late'));
  seats.push(late);
  await play(room, seats, 3000);
  assert.ok([0, 1, 2, 3, 4, 5, 6, 7].filter((i) => late.net.shared['s' + i]?.seat >= 0).length === 3, 'the third person took over a bot');
  assert.ok(late.snaps > 20, 'the late joiner sees the match');
  room.leave(1);
  seats.splice(1, 1);
  await play(room, seats, 3000);
  assert.equal([0, 1, 2, 3, 4, 5, 6, 7].filter((i) => seats[0].net.shared['s' + i]?.seat >= 0).length, 2, 'a bot plays on for the leaver');
  room.assertClean();
});
test('the room survives a host change in the middle of a match', async () => {
  const room = fakeRoom({ seats: 3, latency: 50, jitter: 10 }), seats = room.games.map((g) => seatUp(room, g));
  await room.advance(1000);
  const started = seats[0].net.act('start'); await room.advance(400); await started;
  await play(room, seats, 15000);
  const before = seats[1].last.clock;
  room.transfer(1);
  await play(room, seats, 4000);
  assert.equal(seats[2].net.shared.lobby.phase, 'play');
  assert.ok(Math.abs(seats[2].last.clock - (before - 4)) < 3, 'the clock goes on: ' + before + ' -> ' + seats[2].last.clock);
  room.assertClean();
});
test('eight people stay inside the budgets of a free room', async () => {
  const room = fakeRoom({ seats: 8, latency: 60, jitter: 25 }), seats = room.games.map((g) => seatUp(room, g));
  await room.advance(1500);
  const started = seats[0].net.act('start'); await room.advance(400); await started;
  const from = { ...room.counters, now: room.now };
  await play(room, seats, 20000);
  const s = (room.now - from.now) / 1000, rate = (k) => ((room.counters[k] - from[k]) / s).toFixed(1);
  console.log('per second: motion sent', rate('signals'), 'coalesced', rate('coalesced'), 'events', rate('events'), 'limited', room.counters.limited - from.limited, 'KB out', ((room.counters.bytes - from.bytes) / s / 1024).toFixed(1), 'snapshot', seats[1].net.stats?.snapshotBytes ?? '');
  assert.equal(seats[7].last.kids.length, 8);
  assert.ok(room.counters.limited - from.limited < 5, 'events are not refused');
  room.assertClean();
});
