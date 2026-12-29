import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from '../mosslight/island.js';
import { movement, acceptMotion, advanceMotion, needsCorrection } from '../mosslight/multiplayer.js';
const rider = () => ({ ...spawn(), x: 0, y: 18, z: 0, dragon: 0, flying: true, grounded: false });
const flight = (p) => movement(p, p.x, p.y, p.z + 20 / 60, 1 / 60, false, false);

test('steady flight uses sparse anchors, movement changes send immediately and rest is silent', () => {
  const p = rider();
  let last,
    at = 0,
    count = 0;
  for (let f = 0; f < 120; f++) {
    const now = f / 12;
    p.z = -20 * now;
    const q = flight(p);
    if (needsCorrection(last, q, now - at)) {
      last = q;
      at = now;
      count++;
    }
  }
  // The game evaluates the send budget at 12 Hz in this fixture.
  assert.equal(count, 40);
  assert.equal(last.vz, -20);
  for (const key of ['walk', 'wingSpeed', 'bank']) assert.ok(!(key in last));
  const stop = movement(p, p.x, p.y, p.z, 1 / 60, false, false);
  assert.equal(needsCorrection(last, stop, 0.01), true);
  assert.equal(needsCorrection(stop, stop, 100), false);
  assert.equal(needsCorrection(stop, { ...stop, boost: true }, 0), true);
  assert.equal(needsCorrection(stop, { ...stop, yaw: stop.yaw + 0.1 }, 0), true);
});

test('local animation advances at display frequency and holds on a missing correction', () => {
  const peer = { pose: spawn() };
  const p = rider();
  assert.ok(acceptMotion(peer, flight(p), 0));
  for (let f = 1; f <= 12; f++) {
    advanceMotion(peer, f / 60, 1 / 60);
    assert.ok(Math.abs(peer.pose.z + (20 * f) / 60) < 0.001);
  }
  assert.ok(peer.pose.walk > 0 && peer.pose.wingSpeed > 15);
  assert.equal(peer.pending.z, 0);
  for (let f = 13; f <= 90; f++) advanceMotion(peer, f / 60, 1 / 60);
  assert.ok(Math.abs(peer.pose.z + 5.2) < 0.001);
  assert.ok(peer.pose.wingSpeed < 0.01);
  const dest = { ...flight(p), x: 50, z: 0, vz: 0 };
  assert.ok(acceptMotion(peer, dest, 2));
  assert.equal(peer.pose.x, 50);
  assert.equal(peer.pose.walk, 0);
  assert.ok(!acceptMotion(peer, { ...dest, vx: 9999 }, 3));
  assert.ok(!acceptMotion(peer, { ...dest, vy: Infinity }, 3));
  assert.ok(!acceptMotion(peer, { ...dest, flying: 'yes' }, 3));
  assert.equal(peer.pending.x, 50);
});

test('turns bank locally, controls settle and stale cosmetics cannot select animation phase', () => {
  const peer = { pose: spawn() };
  const base = flight(rider());
  assert.ok(acceptMotion(peer, { ...base, walk: 998, wingSpeed: 12, bank: 0.6 }, 0));
  advanceMotion(peer, 0, 0);
  assert.equal(peer.pose.bank, 0);
  assert.equal(peer.pose.walk, 0);
  assert.ok(acceptMotion(peer, { ...base, yaw: 0.8, vz: 0 }, 0.016));
  advanceMotion(peer, 0.032, 0.016);
  assert.ok(peer.pose.bank < 0);
  for (let n = 0; n < 150; n++) advanceMotion(peer, 0.05 + n / 60, 1 / 60);
  assert.ok(Math.abs(peer.pose.bank) < 0.001);
});

test('Start and end of a ground slide replicate immediately, even at constant speed', () => {
  const p = spawn();
  const peer = { pose: spawn() };
  const send = () => movement(p, p.x, p.y, p.z + 0.18, 1 / 60, false, false);
  const a = send();
  p.sliding = true;
  const b = send();
  assert.ok(needsCorrection(a, b, 0));
  assert.ok(acceptMotion(peer, b, 0));
  advanceMotion(peer, 0.05, 0.05);
  assert.equal(peer.pose.sliding, true);
  advanceMotion(peer, 0.32, 0.27);
  assert.equal(peer.pose.sliding, false);
  assert.ok(needsCorrection(b, a, 0.01));
  assert.ok(!acceptMotion(peer, { ...b, sliding: 'yes' }, 1));
  assert.ok(acceptMotion(peer, a, 1));
  advanceMotion(peer, 1.02, 0.02);
  assert.equal(peer.pose.sliding, false);
});

test('A cosmetic change travels while standing still and is independent of the shared save', () => {
  const p = spawn();
  const guest = { pose: spawn() };
  const stationary = () => movement(p, p.x, p.y, p.z, 1 / 60, false, false);
  const old = stationary();
  p.crown = true;
  const upgraded = stationary();
  assert.ok(needsCorrection(old, upgraded, 0.01));
  assert.equal(acceptMotion(guest, upgraded, 0), true);
  advanceMotion(guest, 0.016, 0.016);
  assert.equal(guest.pose.crown, true);
  assert.equal(acceptMotion(guest, { ...old, crown: 2 }, 0), false);
  assert.ok(acceptMotion(guest, old, 0.02));
  advanceMotion(guest, 0.04, 0.016);
  assert.equal(guest.pose.crown, false);
});
