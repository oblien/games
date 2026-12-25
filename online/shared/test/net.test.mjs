import test from 'node:test';
import assert from 'node:assert/strict';
import { createNet } from '../net.js';
import { fakeRoom } from '../../testkit/fake-room.mjs';

// A tiny complete game: move, collect points reliably, keep one secret per player.
function rules(log = {}) {
  log.events = [];
  log.snaps = 0;
  log.presses = 0;
  log.phases = [];
  return {
    neutral: { x: 0 },
    init: () => ({ round: 1, people: {}, total: 0, clock: 0 }),
    restore: (saved, ctx, last) => ({ ...(saved ?? { round: 1, people: {}, total: 0, clock: 0 }), restored: true, hadSnapshot: !!last.snapshot }),
    checkpoint: (s) => ({ round: s.round, people: Object.fromEntries(Object.entries(s.people).map(([k, p]) => [k, { ...p, secret: undefined }])), total: s.total, clock: s.clock }),
    join: (s, seat) => (s.people[seat.id] ??= { x: 0, points: 0, taps: 0, secret: 'secret-' + seat.id }),
    leave: (s, seat) => delete s.people[seat.id],
    recover: (s, seat, v) => (s.people[seat.id].secret = v.secret),
    input: (s, seat, raw) => (raw && Number.isFinite(raw.x) ? { x: Math.max(-1, Math.min(1, raw.x)) } : undefined),
    action(s, seat, name, data, ctx) {
      const p = s.people[seat.id];
      if (name === 'tap') return void (p.taps++, s.total++);
      if (name === 'score') {
        p.points += data.n;
        s.total += data.n;
        ctx.broadcast('scored', { i: seat.index, n: data.n });
        return { points: p.points };
      }
      if (name === 'round') return ++s.round;
      throw Error('nope');
    },
    bot: () => ({ x: 1 }),
    step(s, dt, ctx) {
      s.clock += dt;
      for (const seat of ctx.seats) s.people[seat.id].x += ctx.input(seat).x * dt * 5;
    },
    snapshot: (s, ctx) => ({ c: Math.round(s.clock * 100) / 100, p: ctx.seats.map((seat) => [seat.index, Math.round(s.people[seat.id].x * 100) / 100]) }),
    shared: (s) => ({ round: s.round, total: s.total, points: Object.fromEntries(Object.entries(s.people).map(([k, p]) => [k, p.points])) }),
    privateView: (s, seat) => ({ secret: s.people[seat.id].secret }),
    onSnapshot: (d, info) => ((log.snap = d), log.snaps++, (log.info = info)),
    onEvent: (name, data) => log.events.push([name, data]),
    onPhase: (p) => log.phases.push(p),
    onPrivate: (v) => (log.secret = v),
  };
}
function setup(options) {
  const room = fakeRoom(options);
  const logs = [];
  const add = (game) => {
    const log = {};
    logs.push(log);
    const net = createNet(game, rules(log));
    room.attach(game, net.handlers);
    return net;
  };
  return { room, logs, nets: room.games.map(add), add };
}
const live = (nets) => nets.every((n) => n.phase === 'live');

test('solo runs the same rules without a room', async () => {
  const { room, nets, logs } = setup({ seats: 1, solo: true });
  const [net] = nets;
  assert.equal(net.phase, 'solo');
  net.sendInput({ x: 1 });
  await room.advance(1000);
  assert.ok(Math.abs(logs[0].snap.p[0][1] - 5) < 0.4, 'moved ' + logs[0].snap.p[0][1]);
  assert.ok(logs[0].snaps >= 28);
  assert.deepEqual(await net.act('score', { n: 3 }), { points: 3 });
  await assert.rejects(net.act('bad'), /nope/);
  net.press('tap');
  await room.advance(100);
  assert.equal(net.shared.total, 4);
  assert.equal(net.private.secret, 'secret-' + net.me.id);
  room.assertClean();
});

test('callbacks may use the returned object, also the very first ones', async () => {
  for (const solo of [true, false]) {
    const room = fakeRoom({ seats: 1, solo });
    const seen = [];
    const net = createNet(room.games[0], { ...rules(), onPlayers: () => seen.push('players ' + net.players.length), onShared: () => seen.push('round ' + net.shared.round), onPhase: () => seen.push(net.phase) });
    room.attach(room.games[0], net.handlers);
    assert.deepEqual(seen, []);
    await room.advance(1);
    assert.ok(seen.includes('players 1') && seen.includes('round 1') && seen.includes(solo ? 'solo' : 'live'), seen.join());
  }
});

test('four players share one world', async () => {
  const { room, nets, logs } = setup({ seats: 4, latency: 60, jitter: 30 });
  await room.until(() => live(nets), 3000);
  assert.deepEqual(nets.map((n) => n.me.index).sort(), [0, 1, 2, 3]);
  for (const n of nets) assert.equal(n.players.length, 4);
  nets.forEach((n, i) => n.sendInput({ x: i % 2 ? 1 : -1 }));
  await room.advance(1500);
  for (const log of logs) for (const [index, x] of log.snap.p) assert.ok(index % 2 ? x > 3 : x < -3, index + ' at ' + x);
  const answer = nets[2].act('score', { n: 5 });
  await room.advance(600);
  assert.deepEqual(await answer, { points: 5 });
  await room.advance(300);
  for (const [i, n] of nets.entries()) {
    assert.equal(n.shared.total, 5);
    assert.deepEqual(logs[i].events, [['scored', { i: 2, n: 5 }]]);
    assert.equal(logs[i].secret.secret, 'secret-' + n.me.id);
  }
  await assert.rejects(Promise.all([nets[1].act('bad'), room.advance(800)]), /nope/);
  room.assertClean();
});

test('a silent player stops, lies about position are refused by the rules', async () => {
  const { room, nets } = setup({ seats: 2 });
  await room.until(() => live(nets));
  nets[1].sendInput({ x: 9999 });
  await room.advance(1000);
  const x = nets[0].state.people[nets[1].me.id].x;
  assert.ok(x > 3 && x < 6, 'clamped speed, got ' + x);
  nets[1].dispose();
  await room.advance(1200);
  const stopped = nets[0].state.people[nets[1].me?.id ?? room.games[1].snapshot.self].x;
  await room.advance(1000);
  assert.equal(nets[0].state.people[room.games[1].snapshot.self].x, stopped);
});

test('twelve busy players stay inside a free room budget', async () => {
  const { room, nets } = setup({ seats: 12, latency: 40, jitter: 20 });
  await room.until(() => live(nets), 6000);
  Object.assign(room.counters, { signals: 0, coalesced: 0, limited: 0, delivered: 0 });
  const from = room.now;
  let results = 0,
    refused = 0;
  for (let t = 0; t < 20000; t += 50) {
    nets.forEach((n, i) => n.sendInput({ x: Math.sin(t / 200 + i) }));
    if (t % 1000 === 0) nets.forEach((n) => n.act('score', { n: 1 }).then(() => results++, () => refused++));
    await room.advance(50);
  }
  await room.advance(1500);
  const c = room.counters;
  assert.equal(refused, 0);
  assert.equal(results, 240);
  assert.equal(nets[5].shared.total, 240);
  const perSecond = c.signals / ((room.now - from) / 1000);
  assert.ok(perSecond > 100 && perSecond <= 118, 'motion per second ' + perSecond);
  assert.ok(c.coalesced / c.signals < 0.06, 'lost to coalescing ' + c.coalesced + ' of ' + c.signals);
  assert.ok(c.limited < 12, 'refused events ' + c.limited);
  room.assertClean();
});

test('presses arrive exactly once with 25% motion loss', async () => {
  const { room, nets } = setup({ seats: 3, latency: 50, jitter: 40, loss: 0.25 });
  await room.until(() => live(nets), 5000);
  for (let i = 0; i < 60; i++) {
    nets[1].press('tap');
    nets[1].sendInput({ x: 0 });
    await room.advance(120);
  }
  await room.advance(1500);
  assert.equal(nets[0].state.people[nets[1].me.id].taps, 60);
});

test('a burst of actions is applied exactly once and in order', async () => {
  const { room, nets } = setup({ seats: 5 });
  await room.until(() => live(nets));
  const all = [];
  for (const n of nets) for (let i = 0; i < 30; i++) all.push(n.act('score', { n: 1 }));
  await room.advance(5000);
  await Promise.all(all);
  assert.equal(nets[0].state.total, 150);
  assert.equal(nets[4].shared.total, 150);
});

test('a stalling connection loses nothing, keeps the order and is rarely refused', async () => {
  const room = fakeRoom({ seats: 3, latency: 50, jitter: 30, stall: { every: 1500, ms: 220 } });
  const got = [[], [], []];
  let sent = 0;
  const nets = room.games.map((game, i) => {
    const base = rules();
    const net = createNet(game, {
      ...base,
      step(s, dt, ctx) {
        base.step(s, dt, ctx);
        if (ctx.tick % 3 === 0 && sent < 200) ctx.broadcast('n', { k: ++sent, at: room.now });
      },
      onEvent: (name, d) => name === 'n' && got[i].push([d.k, room.now - d.at]),
    });
    room.attach(game, net.handlers);
    return net;
  });
  await room.advance(1500);
  const before = { ...room.counters };
  await room.advance(24000);
  const tries = room.counters.events - before.events, refused = room.counters.limited - before.limited;
  for (const i of [1, 2]) {
    const numbers = got[i].map(([k]) => k);
    assert.deepEqual(numbers, [...numbers].sort((a, b) => a - b), 'guest ' + i + ' saw events out of order');
    const first = numbers[0];
    assert.equal(numbers.at(-1), 200);
    assert.equal(numbers.length, 200 - first + 1, 'guest ' + i + ' missed events');
    const slow = got[i].map(([, ms]) => ms).sort((a, b) => a - b);
    assert.ok(slow[Math.floor(slow.length * 0.95)] < 700, '95% of events within 0.7 s, was ' + slow[Math.floor(slow.length * 0.95)]);
  }
  assert.ok(refused / (tries + refused) < 0.08, refused + ' refused, ' + tries + ' accepted');
  assert.ok(nets.every((n) => n.phase === 'live'));
});

test('a player who loses the connection gets everything back', async () => {
  const { room, nets, logs } = setup({ seats: 3 });
  await room.until(() => live(nets));
  room.drop(1);
  await room.advance(300);
  assert.equal(nets[1].phase, 'reconnecting');
  assert.equal(nets[0].player(room.games[1].snapshot.self).connected, false);
  await assert.rejects(nets[1].act('score', { n: 1 }), /not_connected/);
  nets[2].act('score', { n: 7 });
  await room.advance(1000);
  room.back(1);
  await room.until(() => live(nets), 3000);
  assert.equal(nets[1].shared.total, 7);
  assert.equal(logs[1].secret.secret, 'secret-' + nets[1].me.id);
  assert.equal(nets[0].players.filter((p) => p.connected).length, 3);
  room.assertClean();
});

test('a late player sees the running game quickly', async () => {
  const { room, nets, logs, add } = setup({ seats: 2, latency: 70 });
  await room.until(() => live(nets));
  await Promise.all([nets[0].act('score', { n: 4 }), room.advance(2000)]);
  const late = add(await room.join('Late'));
  const from = room.now;
  await room.until(() => late.phase === 'live' && logs[2].snap, 3000);
  assert.ok(room.now - from < 900, 'took ' + (room.now - from));
  assert.equal(late.shared.total, 4);
  assert.equal(late.me.index, 2);
  await room.advance(300);
  assert.equal(nets[1].players.length, 3);
});

test('"Make host" continues the exact game: scores, secrets, world, order', async () => {
  const { room, nets, logs } = setup({ seats: 3 });
  await room.until(() => live(nets));
  await Promise.all([nets[2].act('score', { n: 9 }), room.advance(400)]);
  nets[1].sendInput({ x: 1 });
  await room.advance(6000);
  const secret = logs[2].secret.secret;
  // Changed after the last checkpoint. Only a direct handover can know it.
  await Promise.all([nets[2].act('score', { n: 5 }), room.advance(200)]);
  const before = nets[0].state.clock;
  room.transfer(1);
  await room.until(() => nets[1].isHost && live(nets), 3000);
  assert.equal(nets[0].isHost, false);
  assert.equal(nets[1].state.restored, true);
  assert.ok(nets[1].state.clock >= before, 'the world went back in time');
  await room.advance(500);
  assert.equal(nets[2].shared.total, 14);
  assert.equal(nets[0].shared.total, 14);
  assert.equal(nets[1].state.people[nets[2].me.id].secret, secret);
  assert.deepEqual(nets[0].players.map((p) => p.index), [0, 1, 2]);
  room.leave(0);
  await room.advance(500);
  assert.deepEqual(nets[1].players.map((p) => p.index), [1, 2]);
  await Promise.all([nets[2].act('score', { n: 1 }), room.advance(500)]);
  assert.equal(nets[1].state.total, 15);
  assert.equal(nets[0].phase, 'solo');
  room.assertClean();
});

test('a new host without the old one starts from the checkpoint and asks guests for their secrets', async () => {
  const { room, nets, logs } = setup({ seats: 3 });
  await room.until(() => live(nets));
  await Promise.all([nets[2].act('score', { n: 9 }), room.advance(6000)]);
  room.transfer(1);
  room.drop(0);
  await room.until(() => nets[1].isHost && nets[1].phase === 'live' && nets[2].phase === 'live', 4000);
  await room.advance(700);
  assert.equal(nets[1].state.hadSnapshot, true);
  assert.equal(nets[1].shared.total, 9);
  assert.equal(nets[1].state.people[nets[2].me.id].secret, logs[2].secret.secret);
  room.assertClean();
});

test('a host who leaves is not replaced: the room waits, then everyone is back in solo', async () => {
  const { room, nets } = setup({ seats: 2, graceMs: 8000 });
  await room.until(() => live(nets));
  room.leave(0);
  await room.advance(500);
  assert.equal(nets[0].phase, 'solo');
  assert.equal(nets[1].phase, 'host-away');
  await room.advance(9000);
  assert.equal(nets[1].phase, 'solo');
  assert.equal(nets[1].leaveReason, 'host_timeout');
  assert.equal(nets[1].isHost, true);
  room.assertClean();
});

test('while the host is away the world waits', async () => {
  const { room, nets, logs } = setup({ seats: 2 });
  await room.until(() => live(nets));
  await room.advance(1000);
  room.drop(0);
  await room.advance(300);
  assert.equal(nets[1].phase, 'host-away');
  const clock = nets[0].state.clock;
  await room.advance(5000);
  assert.equal(nets[0].state.clock, clock);
  room.back(0);
  await room.until(() => live(nets), 3000);
  await room.advance(500);
  assert.ok(logs[1].snap.c > clock && logs[1].snap.c < clock + 2);
});

test('bots fill seats and use the same input path', async () => {
  const { room, nets } = setup({ seats: 2 });
  await room.until(() => live(nets));
  nets[0].ctx.addBot();
  nets[0].ctx.addBot('Beep');
  await room.advance(1000);
  assert.deepEqual(nets[1].players.map((p) => p.isBot), [false, false, true, true]);
  assert.equal(nets[1].players[3].name, 'Beep');
  assert.ok(nets[0].state.people['bot-2'].x > 3);
  nets[0].ctx.removeBot('bot-2');
  await room.advance(400);
  assert.equal(nets[1].players.length, 3);
});

test('large shared state is split, oversized state is reported and not sent', async () => {
  const room = fakeRoom({ seats: 2 });
  const big = { a: 'x'.repeat(5000), b: 'y'.repeat(5000), c: 'z'.repeat(5000), huge: 'h'.repeat(9000) };
  const make = (game) => {
    const net = createNet(game, { init: () => ({}), step() {}, snapshot: () => 0, shared: () => big });
    room.attach(game, net.handlers);
    return net;
  };
  const nets = room.games.map(make);
  await room.advance(2500);
  assert.equal(nets[1].shared.c?.length, 5000);
  assert.equal(nets[1].shared.a?.length, 5000);
  assert.equal(nets[1].shared.huge, undefined);
  assert.match(nets[0].stats.warnings.join(), /huge/);
  room.assertClean();
});

test('guest clock follows the host within the network delay', async () => {
  const { room, nets } = setup({ seats: 2, latency: 80, jitter: 30 });
  await room.until(() => live(nets));
  nets[1].sendInput({ x: 0 });
  await room.advance(4000);
  const real = nets[0].time(),
    seen = nets[1].time(),
    guess = nets[1].hostTime();
  assert.ok(real - seen > 120 && real - seen < 230, 'behind by ' + (real - seen));
  assert.ok(Math.abs(real - guess) < 60, 'guess off by ' + (real - guess));
  assert.ok(nets[1].rtt > 250 && nets[1].rtt < 420, 'rtt ' + nets[1].rtt);
});

test('a sleeping host tab keeps the right speed', async () => {
  const { room, nets } = setup({ seats: 2 });
  await room.until(() => live(nets));
  const before = nets[0].state.clock;
  for (let i = 0; i < 10; i++) {
    room.freeze(980);
    await room.advance(20);
  }
  const passed = nets[0].state.clock - before;
  assert.ok(Math.abs(passed - 10) < 0.6, 'ran ' + passed + ' s in 10 s');
});
