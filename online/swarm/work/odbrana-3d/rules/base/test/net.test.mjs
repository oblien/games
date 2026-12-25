// The whole room without a browser: two to four people, latency, packet loss, late join, host reload. Virtual time, runs in seconds.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fakeRoom } from '../../../testkit/fake-room.mjs';
import { createMatch } from '../src/net/match.js';
import { pack } from '../src/sim/codec.js';

async function open({ seats = 2, options = {}, ...room } = {}) {
  const r = fakeRoom({ seats, latency: 60, jitter: 20, capacity: 8, ...room });
  const matches = r.games.map((game) => {
    const m = createMatch(game);
    r.attach(game, m.handlers);
    return m;
  });
  await r.until(() => matches.every((m) => m.net.phase === 'live'));
  const run = async (ms) => {
    for (let t = 0; t < ms; t += 16) {
      await r.advance(16);
      for (const m of matches) m.frame();
    }
  };
  for (const [key, value] of Object.entries(options)) await Promise.all([matches[0].lobbyAct('option', { key, value }), run(300)]);
  return { r, matches, run };
}
test('two people play the same battle', async () => {
  const { r, matches, run } = await open({ options: { size: 1, map: 0 } });
  await Promise.all([matches[0].lobbyAct('start'), run(6000)]);
  assert.ok(matches[0].battle, 'host has a battle');
  assert.ok(matches[1].battle, 'guest has a battle');
  assert.notEqual(matches[0].side, matches[1].side);
  const pad = (m) => m.battle.field.sites.findIndex((s, i) => s.side === m.side && !m.battle.bases[i]);
  for (const m of matches) await Promise.all([m.act('build', pad(m), 0), run(500)]);
  await run(15000);
  const [a, b] = matches.map((m) => m.debug);
  assert.equal(a.key, b.key);
  assert.equal(a.sum, b.sum, 'same checksum at the last keyframe');
  assert.equal(matches[1].battle.bases.filter(Boolean).length, 2);
  assert.ok(a.tick - b.tick < 40, 'guest is at most 0.6 s behind, now ' + (a.tick - b.tick));
  assert.ok(pack(matches[0].battle).length < 5200);
  r.assertClean();
});
