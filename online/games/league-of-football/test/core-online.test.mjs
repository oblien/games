// The real rules in the fake room: lobby, late join, leave, host reload. Owner: core.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeRoom } from '../../../testkit/fake-room.mjs';
import { createClient } from '../src/net/client.js';

async function open(seats, o = {}) {
  const room = fakeRoom({ seats, latency: 60, jitter: 20, ...o }), clients = [], seen = [];
  const add = (game) => { const c = createClient(game); room.attach(game, c.handlers); clients.push(c); const log = []; seen.push(log); c.on((name, data) => log.push([name, data])); return c; };
  room.games.forEach(add);
  await room.until(() => clients.every((c) => c.net.phase === 'live'));
  /** Virtual time with every client drawing 30 frames per second. */
  const play = async (ms, control = () => ({ x: 0, z: 0, sprint: false, load: false, aim: 0 })) => { for (let t = 0; t < ms; t += 33) { clients.forEach((c, i) => { if (!c.gone) c.view = c.frame(0.033, control(i, c.view)); }); await room.advance(33); } };
  return { room, clients, seen, play, add };
}

test('two people play from the lobby to a live match', async () => {
  const { room, clients: [a, b], play, seen } = await open(2);
  await play(500);
  assert.equal(a.view.phase, 'warmup');
  assert.notEqual(a.view.me, b.view.me);
  await Promise.all([a.act('option', { key: 'half', value: 60 }), room.advance(300)]);
  await Promise.all([a.act('start'), room.advance(500)]);
  await play(13000);
  assert.equal(a.net.shared.lobby.phase, 'play');
  assert.equal(b.view.phase, 'play');
  assert.equal(b.view.bodies.filter(Boolean).length, 6, 'two heroes a side and two Wardens');
  const before = { x: b.view.bodies[b.me].x, z: b.view.bodies[b.me].z };
  await play(1200, (i) => ({ x: i ? 1 : 0, z: 0, sprint: false, load: false, aim: 0 }));
  assert.ok(b.view.bodies[b.me].x > before.x + 2, 'the guest runs');
  const host = a.view.bodies[b.me], guest = b.view.bodies[b.me];
  assert.ok(Math.hypot(host.x - guest.x, host.z - guest.z) < 3.2, 'both screens agree about the guest');
  assert.ok(seen[1].some(([n]) => n === 'kick'), 'events arrive');
  assert.ok(a.net.stats.snapshotBytes === undefined || a.net.stats.snapshotBytes < 700);
  room.assertClean();
});
