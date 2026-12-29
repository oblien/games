import { firingLane } from './arena-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ARENA } from '../mosslight/royale/island-field.js';
import { makeMatch, tick, command, input } from '../mosslight/royale/match.js';
import { ballistics } from '../mosslight/royale/combat.js';
import { earn } from '../mosslight/royale/rules.js';
import { shotFrame, maxLookback } from '../mosslight/royale/lag.js';
import { accept, session } from '../mosslight/royale/room.js';

const seats = ['red', 'blue'];
const step = (s) => tick(s, 0.025);
function cross(elapsed = 5) {
  const s = makeMatch(16, seats, false, false, 1, ARENA);
  firingLane(s);
  s.history = [];
  const [runner, guest] = s.players;
  const seen = Math.round(s.time * 100);
  step(s);
  for (let n = 1; n < elapsed; n++) {
    runner.x += 0.258;
    step(s);
  }
  const msg = [s.seed, 0, 0, Math.PI, 0, 17, 1, [], 2, seen];
  return { s, runner, guest, msg };
}

test('A guest tracking a sprint on a delayed link hits the pose they saw. Live positions never change', () => {
  const { s, runner, guest, msg } = cross();
  const before = runner.x;
  assert.equal(ballistics(s, guest, guest.yaw, 0, true)[0].target, null);
  accept(s, guest.id, msg);
  assert.equal(ballistics(s, guest, guest.yaw, 0, true)[0].target, runner);
  step(s);
  assert.equal(guest.shots, 1);
  assert.ok(guest.damage > 0);
  assert.equal(guest.lastImpact.target, runner);
  assert.equal(runner.x, before);
  assert.ok(runner.hp < 100);
  assert.ok(shotFrame(s, guest).time < s.time);
  assert.equal(shotFrame(s, runner), s);
});

test('Recent cover, a changing seat, a rescue or a different hitbox can veto a historical hit', () => {
  for (const reason of ['wall', 'seat', 'rescue', 'mounted', 'death']) {
    const { s, runner, guest, msg } = cross();
    accept(s, guest.id, msg);
    if (reason === 'wall') command(s, guest, 'wall');
    if (reason === 'seat') runner.id = 'other';
    if (reason === 'rescue') runner.life = 1;
    if (reason === 'mounted') {
      earn(s, runner, 1);
      command(s, runner, 'ride');
    }
    if (reason === 'death') runner.hp = 0;
    const h = ballistics(s, guest, guest.yaw, 0, true)[0];
    assert.equal(h.target, null, reason);
    if (reason === 'wall') assert.equal(h.cover, s.field.walls[0]);
  }
});

test('Rewind memory and age are bounded and guests cannot claim future or non-numeric ticks', () => {
  const { s, runner, guest, msg } = cross(17);
  for (const tick of [-1, Number.NaN, Infinity, '413', Math.round(s.time * 100) + 50]) {
    accept(s, guest.id, [...msg.slice(0, 9), tick]);
    assert.equal(guest.control.fire, false);
  }
  accept(s, guest.id, msg);
  assert.equal(guest.control.fire, true);
  assert.ok(s.time - shotFrame(s, guest).time <= maxLookback);
  assert.equal(ballistics(s, guest, guest.yaw, 0, true)[0].target, null);
  assert.equal(s.history.length, 9);
  const old = new Set(s.history);
  for (let i = 0; i < 80; i++) step(s);
  assert.equal(s.history.length, 9);
  assert.ok(s.history.every((frame) => old.has(frame)));
  assert.equal(runner.hp, 100);
});

test('Input carries the interpolated pose time and a reconnect can still issue a fresh command', () => {
  const snapshot = { connected: true, online: true, host: 'red', seats, players: seats, session: 'duel' };
  let packet, msg;
  const client = (self) =>
    session(
      {
        snapshot: { ...snapshot, self },
        sync(k, data) {
          if (k === 'br.state') packet = data;
          if (k === 'br.input') msg = data;
        },
      },
      () => {},
    );
  const host = client('red'),
    guest = client('blue');
  host.settings.bots = false;
  host.launch();
  const send = () => {
    host.update(0.11, host.state.time, input());
    guest.sync('red', 'br.state', packet);
  };
  for (let n = 0; n < 150; n++) send();
  guest.action('slot');
  guest.update(0.024, 6, input());
  assert.equal(msg.length, 10);
  assert.ok(msg[9] < packet[4]);
  host.sync('blue', 'br.input', msg);
  const p = host.state.players[1];
  assert.equal(p.slot, 1);
  host.sync('blue', 'br.input', msg);
  assert.equal(p.slot, 1);
  const first = msg;
  for (let n = 0; n < 3; n++) send();
  const returned = client('blue');
  returned.sync('red', 'br.state', packet);
  returned.action('slot');
  returned.update(0.03, 7, input());
  assert.ok(msg[8] > first[8]);
  host.sync('blue', 'br.input', msg);
  assert.equal(p.slot, 0);
  host.sync('blue', 'br.input', first);
  assert.equal(p.slot, 0);
});

test('Guest fire and release leave immediately between the usual network samples', () => {
  const state = { connected: true, online: true, host: 'red', seats, players: seats, session: 'duel' };
  const sent = [];
  let packet;
  const host = session(
    {
      snapshot: { ...state, self: 'red' },
      sync(k, data) {
        packet = data;
      },
    },
    () => {},
  );
  const guest = session(
    {
      snapshot: { ...state, self: 'blue' },
      sync(k, data) {
        sent.push(data);
      },
    },
    () => {},
  );
  host.settings.bots = false;
  host.launch();
  host.update(16, 4.5, input());
  guest.sync('red', 'br.state', packet);
  for (const [now, fire, pressed] of [
    [4.51, false, false],
    [4.52, true, true],
    [4.53, true, false],
    [4.54, false, false],
  ]) {
    guest.update(0.01, now, { ...input(), fire, pressed });
  }
  assert.equal(sent.length, 3);
  assert.deepEqual(
    sent.map((row) => !!(row[5] & 16)),
    [false, true, false],
  );
  assert.ok(sent[1][6] > 0);
  assert.equal(sent[2][6], sent[1][6]);
  // The press packet is lost. Its sequence on the release still represents
  // a complete tap, even if a stale press then arrives out of order.
  for (const j of [0, 2, 1]) host.sync('blue', 'br.input', sent[j]);
  const p = host.state.players[1];
  host.update(0.17, 4.71, input());
  assert.equal(p.shots, 1);
  assert.equal(p.control.fire, false);
  assert.equal(p.bag[0].ammo, 29);
});
