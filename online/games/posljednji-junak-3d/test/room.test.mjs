// Four browsers without a browser: real net.js, virtual time, latency, jitter and loss.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeRoom } from '../../../testkit/fake-room.mjs';
import { createNet } from '../../../shared/net.js';
import { createAuthority } from '../src/net/authority.js';
import { createClient } from '../src/net/client.js';
import { flow } from '../src/modes/index.js';
import { think } from '../src/bots/index.js';
import { fillSlot, placeHero } from '../src/sim/index.js';
import { packWorld } from '../src/net/snapshot.js';
import { CAMP } from '../src/data/places.js';

export const idle = { x: 0, y: 0, look: null, held: { guard: false, rally: false, weapon: false }, presses: [], active: true };
/** Joins a player: net plus client, driven by room.advance through drive() */
export function player(room, game) {
  let client = null;
  const events = [];
  const net = createNet(game, { ...createAuthority({ flow, think }), onSnapshot: (d, i) => client?.snapshot(d, i), onShared: (s, c) => client?.shared(s, c), onEvent: (name, data) => events.push([name, data]) });
  client = createClient({ net });
  room.attach(game, net.handlers);
  return { net, client, events, intent: { ...idle }, game };
}
/** Advance the room in frames of 20 ms and let everybody play a frame */
export async function drive(room, players, ms) {
  for (let t = 0; t < ms; t += 20) {
    await room.advance(20);
    for (const p of players) { p.client.frame(0.02, p.intent); p.intent = { ...p.intent, presses: [] }; p.client.done(); }
  }
}
test('four players meet in camp, walk, start and fight', async () => {
  const room = fakeRoom({ seats: 4, latency: 60, jitter: 20, loss: 0.02 });
  const players = room.games.map((g) => player(room, g));
  await room.until(() => players.every((p) => p.net.phase === 'live'));
  await drive(room, players, 1000);
  assert.deepEqual(players[2].client.state.crew.map((c) => !!c.seat), [true, true, true, true]);
  players[1].intent = { ...idle, x: 1 };
  const before = players[3].client.state.heroes[1].x;
  await drive(room, players, 1000);
  players[1].intent = { ...idle };
  await drive(room, players, 600);
  const seen = players[3].client.state.heroes[1].x, own = players[1].client.state.heroes[1].x;
  assert.ok(seen - before > 120, 'others see the walk: ' + (seen - before));
  assert.ok(Math.abs(seen - own) < 3, 'same place on both screens: ' + seen + ' ' + own);
  await Promise.all([players[0].net.act('start'), room.advance(500)]);
  await drive(room, players, 9000);
  assert.match(players[3].client.state.run.place, /^map:/);
  assert.ok(players[3].client.state.foes.filter((f) => f.on).length > 3, 'soldiers are visible to a guest');
  players[2].intent = { ...idle, presses: [{ name: 'strike', a: 0 }] };
  await drive(room, players, 60);
  assert.equal(players[2].client.state.heroes[2].act, 'strike1', 'own strike starts at once');
  await drive(room, players, 400);
  room.assertClean();
});
test('a client that was its own host before starts on its own spot in the room', () => {
  // Position numbers (q) count per slot. Solo slot 0 and room slot 1 can carry the same number by chance.
  const net = { me: { id: 'a' }, delay: 0, time: () => 5000, hostTime: () => 5000, press() {}, sendInput() {} };
  const client = createClient({ net }), world = flow.fresh({ time: 5000 });
  ['a', 'b'].forEach((seat, slot) => fillSlot(world, slot, { seat, name: seat }));
  const show = (id, reset) => {
    net.me = { id };
    client.shared({ run: world.run, crew: world.heroes });
    client.snapshot(packWorld(world, []), { time: 5000, reset });
    const h = client.frame(0.016, idle).heroes[client.state.me];
    return [Math.round(h.x), Math.round(h.y)];
  };
  const spots = CAMP.spots.map((p) => [p.x, p.y]);
  assert.deepEqual(show('a', true), spots[0]);
  assert.deepEqual(show('b', false), spots[1], 'another slot');
  placeHero(world, world.heroes[1], 200, 200);
  world.heroes[1].q = 1; // same number, but a new host
  assert.deepEqual(show('b', true), [200, 200], 'another host');
});
