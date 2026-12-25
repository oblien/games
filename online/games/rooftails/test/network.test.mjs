import { test } from 'node:test';
import assert from 'node:assert/strict';
import { connect, packet, decode, parseMove } from '../src/network.js';
import { begin, advance, practice, STEP, HIDE } from '../src/match.js';
import { random, exitPoint } from '../src/district.js';
const roster = Array.from({ length: 8 }, (_, i) => 'seat_' + i + 'x'.repeat(42));
test('eight players fit in the SDK signal and checkpoint budgets during flight', () => {
  const g = begin(roster, roster[0]);
  for (const c of g.cats)
    Object.assign(c, {
      x: -19.88,
      y: 6.85,
      z: -20.62,
      grounded: false,
      flying: true,
      fuel: 0.72,
      lift: 0.63,
      vx: 5.72,
      vz: 3.85,
      vy: 4.8,
    });
  for (const full of [true, false]) {
    const payload = packet(g, full);
    const bytes = Buffer.byteLength(JSON.stringify(payload));
    assert.ok(bytes < (full ? 8192 : 2048), 'packet size ' + bytes);
    const state = decode(payload);
    assert.equal(state.cats.length, 8);
    assert.ok(state.cats.every((c) => c.flying && c.fuel === 0.72));
  }
});
test('actual jumping, falling, sprinting, flying and bot states survive host migration', () => {
  const rand = random(134);
  for (const ids of [roster, ['one']]) {
    const g = begin(ids, ids[0]);
    const cmd = new Map();
    for (let i = 0; i < 5600; i++) {
      if (i % 34 === 0)
        for (const id of ids) {
          const theta = rand() * 6.28;
          cmd.set(id, {
            dx: Math.sin(theta),
            dz: Math.cos(theta),
            sprint: rand() > 0.35,
            jump: rand() > 0.8,
            fly: rand() > 0.89,
            up: rand() > 0.5,
            down: rand() > 0.85,
            power: rand() > 0.8,
          });
        }
      advance(g, STEP, cmd);
      for (const input of cmd.values()) input.jump = input.power = input.fly = false;
      if (i % 7) continue;
      const frame = packet(g, true);
      const restored = decode(frame);
      assert.ok(restored, 'at step ' + i);
      assert.equal(restored.tick, g.tick);
      assert.equal(restored.phase, g.phase);
    }
  }
});
test('malformed, duplicated or out-of-range data cannot become game state', () => {
  assert.equal(parseMove([1, 100, 101, 1]), null);
  assert.equal(parseMove([1, 0, NaN, 0]), null);
  assert.equal(parseMove([1, 0, 0, 'true']), null);
  const move = parseMove([1, -100, 100, 1]);
  assert.ok(move.sprint && Math.hypot(move.dx, move.dz) <= 1);
  const g = begin(['a', 'b'], 'a');
  for (const mutate of [
    (p) => p[6].push(p[6][0]),
    (p) => (p[6][0][1] = 100000),
    (p) => (p[6][0][8] = -1),
    (p) => (p[7] = []),
    (p) => (p[6][1] = ['b', -2, 0, 1]),
    (p) => (p[6][1][12] = 101),
    (p) => (p[6][0][18] = 6000),
    (p) => (p[6][0][9] = 100),
    (p) => (p[2] = 'invalid'),
    (p) => (p[6][0][0] = '<>'),
  ]) {
    const p = packet(g, true);
    mutate(p);
    assert.equal(decode(p), undefined);
  }
});
const join = (self = 'a') => ({
  session: 'one',
  online: true,
  connected: true,
  seats: ['a', 'b'],
  players: ['a', 'b'],
  self,
  host: 'a',
});
function harness(s, now) {
  const saves = [],
    signals = [],
    events = [];
  const game = {
    snapshot: s,
    signal: (data) => {
      signals.push(data);
      return true;
    },
    emit: async (...data) => {
      events.push(data);
    },
    save: async (data) => {
      saves.push(data);
    },
  };
  const net = connect(game, () => {}, now);
  const update = (patch) => {
    const before = game.snapshot;
    game.snapshot = { ...before, ...patch };
    net.changed(before);
  };
  const tick = (n, input = { dx: 0, dz: 0 }) => {
    for (let i = 0; i < n; i++) {
      net.step(input, STEP);
      net.send(input);
    }
  };
  return { net, update, tick, saves, signals, events };
}
test('clients accept only their host, retain newer live state over stale saves and transfer authority', () => {
  const b = harness(join('b'));
  b.net.start(false);
  assert.equal(b.net.world.phase, 'roam');
  const g = begin(['a', 'b'], 'a');
  b.net.signal('other', packet(g));
  assert.equal(b.net.world.phase, 'roam');
  const old = packet(g, true);
  for (let i = 0; i < 60; i++) advance(g, STEP, new Map());
  b.net.signal('a', packet(g));
  b.update({ data: old });
  assert.equal(b.net.world.tick, 60);
  b.net.input('power');
  assert.deepEqual(b.events[0], [['power'], 'a']);
  b.tick(5);
  assert.equal(b.saves.length, 0);
  b.update({ host: 'b' });
  b.tick(12);
  assert.equal(b.net.world.tick, 72);
  assert.ok(b.net.host() && b.saves.length === 1);
  b.net.signal('a', packet(g));
  assert.equal(b.net.world.tick, 72);
  b.update({ session: 'two', data: null, seats: ['b'], players: ['b'] });
  assert.equal(b.net.world.phase, 'roam');
  assert.equal(b.net.world.cats.length, 1);
});
test('a late join receives the checkpoint and an interrupted connection resumes on the newer frame', () => {
  const g = begin(['a', 'b'], 'a');
  for (let i = 0; i < (HIDE + 1) * 60; i++) advance(g, STEP, new Map());
  const b = harness({ ...join('b'), data: packet(g, true) });
  assert.equal(b.net.world.phase, 'hunt');
  const t = b.net.world.tick;
  b.update({ connected: false });
  for (let i = 0; i < 30; i++) advance(g, STEP, new Map());
  b.net.signal('a', packet(g));
  assert.equal(b.net.world.tick, t);
  b.update({ connected: true, data: packet(g, true) });
  assert.equal(b.net.world.tick, t + 30);
  b.net.signal('a', packet(practice(['a', 'b'])));
  assert.equal(b.net.world.tick, t + 30);
});
test('unauthorized and stale input is ignored, idle traffic is bounded and input loss stops a cat', () => {
  const b = harness(join('b'));
  b.tick(120);
  assert.ok(b.signals.length <= 4);
  b.tick(2, { dx: 1, dz: 0 });
  assert.deepEqual(b.signals.at(-1), [1, 100, 0, 0]);
  const a = harness(join());
  a.tick(120);
  assert.ok(a.signals.length < 8);
  a.net.start(true);
  const runner = a.net.world.cats.find((c) => c.id === 'b');
  a.net.event('intruder', ['power']);
  a.net.signal('intruder', [1, 100, 0, 1]);
  a.tick(4);
  assert.equal(runner.x, 0);
  assert.equal(runner.hidden, -1);
  a.net.signal('b', [1, 100, 0, 0]);
  a.tick(21);
  assert.ok(runner.x > 1);
  a.tick(60);
  assert.ok(runner.x < 2.2 && Math.abs(runner.vx) < 0.05);
  a.update({ players: ['a'] });
  assert.ok(a.net.world.cats.some((c) => c.id === 'b'));
  a.update({ seats: ['a'] });
  assert.ok(a.net.world.cats.some((c) => c.id.startsWith('bot-')));
});

test('only the current host can configure between rounds, including after handoff', () => {
  const a = harness(join()),
    b = harness(join('b'));
  const next = { mode: 1, head: 5, chase: 120, flight: 10 };
  assert.equal(b.net.configure(next), false);
  assert.equal(a.net.configure({ ...next, chase: 33 }), false);
  assert.equal(a.net.configure(next), true);
  a.tick(1);
  b.net.signal('a', a.signals.at(-1));
  assert.deepEqual(b.net.world.next, next);
  b.update({ host: 'b', data: a.saves.at(-1) });
  b.net.start(false);
  assert.deepEqual(b.net.world.rules, next);
  assert.equal(b.net.world.time, 5);
  assert.equal(b.net.configure({ ...next, mode: 0 }), false);
  b.net.world.phase = 'end';
  b.net.world.winner = 'hide';
  assert.ok(b.net.configure({ ...next, mode: 2 }));
  b.tick(2);
  assert.equal(decode(b.signals.at(-1)).next.mode, 2);
  assert.equal(decode(b.signals.at(-1)).rules.mode, 1);
});

test('concealment is private, delayed frames work, only the previous host can hand off other seats', () => {
  const snapshot = { ...join(), players: ['a', 'b', 'c'], seats: ['a', 'b', 'c'] };
  const a = harness(snapshot),
    b = harness({ ...snapshot, self: 'b' }),
    c = harness({ ...snapshot, self: 'c' });
  a.net.start(true);
  const runner = a.net.world.cats[1];
  Object.assign(runner, exitPoint(2));
  a.net.event('b', ['power']);
  a.tick(1);
  for (const full of [true, false]) {
    const payload = packet(a.net.world, full);
    assert.deepEqual(payload[6][1], ['b', -2, 0]);
    assert.equal(decode(payload).cats[1].hidden, -2);
  }
  const events = a.events.filter(([cmd]) => cmd[0] === 'seat');
  assert.deepEqual(events, [[['seat', 1, 2], 'b']]);
  for (const client of [b, c]) client.net.signal('a', a.signals.at(-1));
  b.net.event('a', events[0][0]);
  assert.equal(b.net.mine().hidden, 2);
  assert.equal(c.net.world.cats[1].hidden, -2);
  c.update({ host: 'c' });
  a.update({ host: 'c' });
  b.update({ host: 'c' });
  assert.equal(a.net.world.cats[1].hidden, -2);
  c.net.event('b', ['transfer', 1, 'b', 8]);
  assert.equal(c.net.world.cats[1].hidden, -2);
  const hand = a.events.find(([v]) => v[0] === 'transfer');
  assert.deepEqual(hand, [['transfer', 1, 'b', 2], 'c']);
  c.net.event('a', hand[0]);
  assert.equal(c.net.world.cats[1].hidden, 2);
  c.net.event('b', ['resume', 1, 7]);
  assert.equal(c.net.world.cats[1].hidden, 2);
  c.net.event('b', ['power']);
  c.tick(3);
  assert.equal(c.net.world.cats[1].hidden, -1);
  assert.equal(c.signals.at(-1)[6][1].length, 18);
});
test('seat restoration handles a restart or an early private event and ignores other rounds', () => {
  const a = harness(join());
  a.net.start(true);
  Object.assign(a.net.world.cats[1], exitPoint(0));
  a.tick(1);
  const b = harness({ ...join('b'), data: packet(a.net.world, true) });
  a.net.event('b', ['power']);
  a.tick(1);
  b.net.event('a', ['seat', 1, 0]);
  b.net.signal('a', a.signals.at(-1));
  assert.equal(b.net.mine().hidden, 0);
  const r = harness({ ...join('b'), data: packet(a.net.world, true) });
  r.tick(3);
  assert.deepEqual(r.events[0], [['where', 1], 'a']);
  a.net.event('b', r.events[0][0]);
  r.net.event('a', ['seat', 2, 3]);
  assert.equal(r.net.mine().hidden, -2);
  r.net.event('a', a.events.at(-1)[0]);
  assert.equal(r.net.mine().hidden, 0);
});
test('vertical controls renew their lease even with a centered joystick', () => {
  const b = harness(join('b'));
  b.tick(75, { dx: 0, dz: 0, up: true });
  assert.ok(b.signals.length >= 7 && b.signals.every((a) => a[3] === 2));
  b.tick(9, { dx: 0, dz: 0, down: true });
  assert.equal(b.signals.at(-1)[3], 4);
});

test('room event rate spaces checkpoints and actions without delaying the world', () => {
  let ms = 100;
  const room = { ...join(), rates: { playerEvents: 20, playerHz: 15 } };
  const host = harness(room, () => ms);
  host.net.start(true);
  host.tick(1);
  assert.equal(host.events.length, 1);
  assert.equal(host.signals.length, 1);
  assert.equal(host.saves.length, 0);
  ms += 51;
  host.tick(1);
  assert.equal(host.saves.length, 1);
  const peer = harness({ ...room, self: 'b' }, () => ms);
  peer.net.input('jump');
  peer.net.input('fly');
  peer.net.input('power');
  assert.deepEqual(peer.events, [[['jump'], 'a']]);
  ms += 51;
  peer.tick(1);
  assert.deepEqual(peer.events[1], [['fly'], 'a']);
  peer.update({ host: 'b' });
  ms += 100;
  peer.tick(1);
  assert.equal(peer.events.length, 2, 'queued input must never cross host changes');
});
