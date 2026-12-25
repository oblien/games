import test from 'node:test';
import assert from 'node:assert/strict';
import { conductor } from '../src/rules.js';
import { encode, unpack } from '../src/frames.js';
test('The motion stream reconstructs each private view, including loss of sight and reconnect', () => {
  const sim = conductor({ random: () => 0, stamp: () => 'round' });
  sim.update({ host: 'a', players: [...'abcdefgh'] });
  sim.command('a', ['round', 'begin']);
  for (let i = 0; i < 60; i++) sim.tick(0.05);
  sim.command('a', ['round', 'go', 359, 58, 1]);
  let prior,
    view,
    bytes = 0,
    raw = 0,
    omitted = false;
  for (let i = 0; i < 172; i++) {
    sim.tick(0.05);
    const state = structuredClone(sim.snapshot('a'));
    if (i === 71) {
      prior = null;
      view = null;
    }
    const frame = encode(state, prior, i * 50);
    if (frame) {
      raw += JSON.stringify(state).length;
      bytes += JSON.stringify(frame.packet).length;
      view = unpack(view, structuredClone(frame.packet));
      prior = frame;
      if (!view.players[1].x) omitted = true;
    }
    assert.deepEqual(view, state);
  }
  console.log('Eight seats, single private stream', {
    raw,
    bytes,
    percentSaved: Math.round((1 - bytes / raw) * 100),
  });
  assert.ok(omitted);
  assert.ok(bytes < raw * 0.6);
  assert.equal(unpack(view, { base: 'old', motion: [] }), null);
});
test('A ghost keeps seeing the killer in a tunnel through the motion stream', () => {
  const row = (low) => ({
    i: 1,
    alias: 'B',
    dead: false,
    gone: false,
    away: false,
    x: 5,
    y: 6,
    vx: 0,
    vy: 0,
    move: false,
    face: 1,
    transition: 2,
    ...(low ? { low } : {}),
  });
  const me = (x) => ({ ...row(), i: 0, alias: 'A', dead: true, x, busy: false });
  const at = (x, low) => ({ token: 't', time: x, ack: 0, players: [me(x), row(low)] });
  let prior = null,
    view = null;
  for (const state of [at(1), at(2, true), at(3, true), at(4)]) {
    const frame = encode(state, prior, 0);
    view = unpack(view, structuredClone(frame.packet));
    prior = frame;
    assert.deepEqual(view, state);
  }
});
