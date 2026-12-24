// Run this fixture against a disposable loopback ONVO room lab.
import { createClient } from 'onvo';
import { testGrant } from '../../../test-target.mjs';
import { strict as assert } from 'node:assert';
import { setTimeout as sleep } from 'node:timers/promises';
import { spawn, empty } from '../mosslight/island.js';
import { dragonStep } from '../mosslight/dragon-flight.js';
import { movement, needsCorrection } from '../mosslight/multiplayer.js';
const endpoint = process.env.ONVO_TEST_ENDPOINT;
assert.match(endpoint || '', /^http:\/\/127\.0\.0\.1:\d+\/v3$/);
const seconds = 8;
let sample;
globalThis.WebSocket = class extends WebSocket {
  send(data) {
    super.send(data);
    if (sample && (typeof data !== 'string' || JSON.parse(data).type === 'signal')) {
      sample.packets++;
      sample.sentBytes += Buffer.byteLength(data);
    }
  }
  constructor(...args) {
    super(...args);
    this.addEventListener('message', ({ data }) => {
      if (!sample || (typeof data === 'string' && !['signal', 'signals'].includes(JSON.parse(data).type)))
        return;
      sample.receivedBytes += Buffer.byteLength(data);
    });
  }
};
const runs = [];
for (const mode of ['json', 'binary', 'predicted']) {
  const grant = await testGrant(endpoint, 'mosslight');
  const rooms = (getToken) =>
    createClient({ gameId: 'mosslight', endpoint, getToken, motion: mode === 'json' ? 'json' : 'auto' })
      .rooms;
  const h = await rooms(grant ? () => grant : undefined).create({ capacity: 8 });
  const peers = await Promise.all(Array.from({ length: 7 }, () => rooms().join(h.id)));
  try {
    const state = empty(),
      dt = 1 / 60;
    const p = {
      ...spawn(),
      x: 0,
      y: 40,
      z: 80,
      dragon: 0,
      wingSpeed: 20,
      grounded: false,
      flying: true,
      flightHeight: 40,
    };
    const row = { mode, seconds, players: 8, packets: 0, sentBytes: 0, receivedBytes: 0, received: 0 };
    for (const peer of peers) peer.onSignal(() => row.received++);
    await sleep(200);
    sample = row;
    const start = performance.now();
    let last, at;
    for (let f = 1; f <= seconds * 60; f++) {
      const { x, y, z } = p;
      dragonStep(p, 0, -1, dt, 0, state);
      if (f % 4) continue; // Evaluate all three variants at the same 15 Hz.
      await sleep(Math.max(0, start + (f * 1000) / 60 - performance.now()));
      const pose = movement(p, x, y, z, dt, false, false);
      if (mode === 'predicted') {
        if (!needsCorrection(last, pose, (f - at) * dt)) continue;
        assert.ok(h.sync('sync.move', pose));
        last = pose;
        at = f;
      } else {
        const { vx, vy, vz, ...fields } = pose;
        const old = { ...fields, walk: p.walk, wingSpeed: p.wingSpeed, bank: p.bank };
        if (mode === 'json') assert.ok(h.signal('play', { kind: 'move', pose: old }));
        else assert.ok(h.sync('sync.move', old));
      }
    }
    await sleep(200);
    sample = null;
    assert.ok(Math.abs(p.z + 80) < 0.01);
    assert.equal(row.received, row.packets * 7);
    runs.push(row);
    console.log(JSON.stringify(row));
    if (mode === 'predicted') {
      const rest = { packets: 0, sentBytes: 0, receivedBytes: 0 };
      const still = movement(p, p.x, p.y, p.z, dt, false, false);
      assert.ok(needsCorrection(last, still, 0));
      h.sync('sync.move', still);
      await sleep(260);
      h.sync('sync.move', still);
      await sleep(220);
      sample = rest;
      for (let i = 1; i <= 30; i++) {
        await sleep(1000 / 15);
        if (needsCorrection(still, still, i / 15)) h.sync('sync.move', still);
      }
      sample = null;
      assert.equal(rest.packets + rest.receivedBytes, 0);
      console.log(JSON.stringify({ mode: 'idle', seconds: 2, ...rest }));
    }
  } finally {
    sample = null;
    await h.end();
  }
}
assert.ok(runs[2].packets < runs[1].packets / 2);
assert.ok(runs[2].receivedBytes < runs[0].receivedBytes / 10);
