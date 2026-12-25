// The presenter against a live fake room: the View of a guest is complete, smooth and has no duplicates.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fakeRoom } from '../../../testkit/fake-room.mjs';
import { createGameNet } from '../src/net/game.js';
import { createPresenter } from '../src/view/presenter.js';
import { idleIntent } from '../src/contract/intent.js';

globalThis.performance ??= { now: () => Date.now() };
test('the view of a guest at 120 ms', async () => {
  const room = fakeRoom({ seats: 2, latency: 60, jitter: 15 });
  const seats = room.games.map((game) => { const presenter = createPresenter(), net = createGameNet(game, presenter.callbacks); presenter.attach(net); room.attach(game, net.handlers); return { presenter, net }; });
  await room.advance(1500);
  const started = seats[0].net.act('start'); await room.advance(400); await started;
  const seen = {}, guest = seats[1]; let jumps = 0, rings = 0, last = null, press = 0;
  for (let n = 0; n < 60 * 25; n++) {
    const screen = guest.net.shared.lobby.phase === 'play' ? 'play' : 'lobby', V0 = guest.presenter.view, intent = idleIntent();
    if (V0.ring && screen === 'play' && V0.me) { const dx = V0.ring.x - V0.me.x, dz = V0.ring.z - V0.me.z, l = Math.hypot(dx, dz) || 1; if (l > 0.2) { intent.x = dx / l; intent.y = dz / l; } if (Math.abs(V0.ring.left) < 0.02 && l < 1.3) { intent.pressed.push({ name: 'kick', t: performance.now() }); press++; } }
    else if (V0.ball && V0.me) { const dx = V0.ball.x - V0.me.x, dz = V0.ball.z - V0.me.z, l = Math.hypot(dx, dz) || 1; intent.x = dx / l; intent.y = dz / l; if (V0.me.has && n % 40 === 0) intent.pressed.push({ name: 'flick', t: performance.now() }); }
    const V = guest.presenter.update(1 / 60, { screen, portrait: false, intent });
    seats[0].presenter.update(1 / 60, { screen, portrait: false, intent: idleIntent() });
    for (const e of V.events) seen[e.name] = (seen[e.name] ?? 0) + 1;
    if (V.ring) rings++;
    if (V.ball && last && screen === 'play' && Math.hypot(V.ball.x - last.x, V.ball.z - last.z) > 1.6) jumps++;
    last = V.ball && { ...V.ball };
    if (screen === 'play') { assert.equal(V.kids.length, 4); assert.ok(V.me, 'I am on the pitch'); for (const k of V.kids) assert.ok(Number.isFinite(k.x + k.z + k.yaw + k.t)); }
    await room.advance(1000 / 60);
  }
  console.log(JSON.stringify(seen), 'jumps', jumps, 'ring frames', rings, 'presses', press);
  assert.ok(seen.ball > 5 && seen.own > 2);
  assert.ok(rings > 60, 'the drop ring shows');
  assert.ok(seen.leap > 0, 'my own leap starts at once');
  assert.ok(jumps < 12, 'the ball does not teleport');
  room.assertClean();
});
