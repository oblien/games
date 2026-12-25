// client/model.js without a browser: my own walk, the others, and the cues of a whole round. Owner: core.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeRoom } from '../../../../testkit/fake-room.mjs';
import { createSession } from '../../src/net/session.js';
import { createModel } from '../../src/client/model.js';
import { living } from '../../src/sim/state.js';

function screen(room, game) {
  const model = createModel(), session = createSession(game, model.on), cues = [];
  model.attach(session);
  room.attach(game, session.handlers);
  const me = { model, session, cues, intent: { x: 0, y: 0, hold: false }, frame: null };
  me.draw = (dt) => {
    me.frame = model.update(dt, me.intent);
    if (me.frame) cues.push(...me.frame.cues.map((c) => ({ ...c })));
  };
  return me;
}
async function run(room, list, ms, until) {
  for (let t = 0; t < ms && !until?.(); t += 50) {
    await room.advance(50);
    for (const p of list) p.draw(0.05);
  }
}
test('a guest walks at once, the host agrees, the others see it', async () => {
  const room = fakeRoom({ seats: 3, seed: 6, latency: 50, jitter: 20 }), list = room.games.map((g) => screen(room, g)), [host, guest, other] = list;
  await run(room, list, 6000, () => list.every((p) => p.frame && p.session.phase === 'live'));
  guest.session.act('ready', { ready: true }), other.session.act('ready', { ready: true });
  host.session.act('start');
  await run(room, list, 30000, () => list.every((p) => p.frame.phase === 'tide'));
  const spot = guest.frame.deck.rooms[guest.frame.deck.roomIndex.control], from = { x: guest.frame.me.x, y: guest.frame.me.y };
  guest.model.walkTo(spot.x + 2, spot.y + spot.h - 2);
  await run(room, list, 4000);
  const me = guest.frame.me, truth = host.session.debug.state.actors[guest.session.mine.i];
  assert.ok(Math.hypot(me.x - from.x, me.y - from.y) > 2.5, 'walked');
  assert.ok(Math.hypot(me.x - truth.x, me.y - truth.y) < 0.3, 'host agrees');
  const seen = other.frame.actors.find((a) => a.i === me.i);
  assert.ok(!seen || Math.hypot(seen.x - me.x, seen.y - me.y) < 0.5, 'the other guest sees the same place');
  assert.equal(room.errors.length, 0);
});
test('a whole solo round gives a picture every time and the important cues', async () => {
  const room = fakeRoom({ seats: 1, solo: true, seed: 8 }), me = screen(room, room.games[0]);
  await run(room, [me], 1000);
  assert.equal(me.frame.screen, 'title');
  me.model.enter(true);
  me.session.act('start');
  await run(room, [me], 20000, () => me.frame.phase === 'tide');
  const s = me.session.debug.state;
  s.round.until = s.now + 100;
  await run(room, [me], 30000, () => me.frame.phase === 'floor');
  for (const a of living(s)) if (a.seat) me.session.act('vote', { t: -1 });
  await run(room, [me], 60000, () => me.frame.phase === 'tide');
  s.work.units = s.work.goal;
  await run(room, [me], 90000, () => me.frame.screen === 'results');
  const got = new Set(me.cues.map((c) => c.k));
  for (const k of ['count', 'phase', 'dealt', 'flood', 'meet', 'alibis', 'voted', 'reveal', 'exit', 'tide', 'masks', 'win', 'results']) assert.ok(got.has(k), 'no cue ' + k + ' in ' + [...got]);
  assert.equal(room.errors.length, 0);
});
