// The walking skeleton, end to end in memory: arrive, ring the bell, fly, play Hot Duck, come home.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openParty, pilot } from './harness.mjs';
import { setTempo } from '../src/core/tempo.js';

test('three people and Locals play one event from the bell to the podium', async () => {
  const party = openParty({ people: 3 });
  await party.run(2);
  for (const p of party.players) {
    assert.equal(p.session.net.phase, 'live');
    assert.equal(p.frame.actors.length, 3, 'everybody sees three travellers');
    assert.ok(p.frame.me?.seen);
  }
  party.players.forEach((p) => (p.drive = pilot));
  party.players[1].act('ring', { event: 'hotduck' });
  assert.ok(await party.until(() => party.host.frame.fest?.phase === 'call', 3), 'the bell calls the event');
  await party.run(1);
  assert.equal(party.host.frame.actors.length, 6, 'Locals fill up to six');
  assert.ok(await party.until(() => party.host.frame.fest.phase === 'play', 20), 'the event starts');
  const places = party.players.map((p) => p.frame.actors.map((a) => [a.i, Math.round(a.x), Math.round(a.z)].join()).sort().join(' '));
  for (const p of party.players) assert.ok(Math.hypot(p.frame.me.x + 53, p.frame.me.z - 31) < 11, 'landed on the Lily Stage: ' + places[p.k]);
  assert.ok(await party.until(() => party.host.frame.fest.phase === 'home', 130), 'the event ends');
  const { rows } = party.host.frame.fest.last;
  assert.equal(rows.length, 6);
  assert.deepEqual([...rows].map((r) => r.i).sort(), [0, 1, 2, 3, 4, 5]);
  assert.ok(await party.until(() => party.host.frame.fest.phase === 'free', 12), 'back on the island');
  party.clean();
  party.close();
});

test('a whole short day reaches the results, with a late joiner and somebody who leaves', async () => {
  setTempo(0.2);
  try {
    const party = openParty({ people: 3, seed: 5 });
    await party.run(1.5);
    party.players.forEach((p) => (p.drive = pilot));
    // Virtual time: an answer only arrives while the room runs, so never await an action before party.run().
    party.players[1].act('start', {});
    await party.run(1);
    assert.match(party.players[1].refused ?? '', /host/i, 'only the host starts the day');
    party.host.act('start', {});
    const seen = new Set();
    let left = false;
    const done = await party.until(() => {
      const f = party.host.frame.fest;
      seen.add(f.phase);
      if (!left && f.phase === 'play' && f.no === 1) {
        left = true;
        const p = party.players[2];
        p.gone = true;
        party.room.leave(p.game);
      }
      return f.phase === 'results';
    }, 200);
    assert.ok(done, 'reached the results, saw ' + [...seen]);
    assert.ok(left);
    const f = party.host.frame.fest;
    assert.equal(f.no, 3);
    const people = party.host.frame.actors.filter((a) => !a.local);
    assert.equal(people.length, 2);
    assert.ok(people.every((a) => a.glow > 0), 'everybody has glow');
    party.clean();
    party.close();
  } finally {
    setTempo(1);
  }
});
