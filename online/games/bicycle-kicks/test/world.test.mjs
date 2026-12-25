import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addKid, ballNow, createWorld, launch, press, setKeeper, take } from '../src/sim/world.js';
import { street } from '../src/sim/modes/street.js';
import { think } from '../src/sim/bots.js';

/** A match of bots without any network. */
export function match({ perSide = 2, length = 60, seed = 1, level = 'normal' } = {}) {
  const W = createWorld({ size: perSide <= 2 ? 'S' : perSide === 3 ? 'M' : 'L', seed }), memory = {}, count = {};
  for (let i = 0; i < perSide * 2; i++) addKid(W, { i, id: 'b' + i, side: i % 2, kid: i, human: false });
  setKeeper(W, 0, 'kevin'); setKeeper(W, 1, 'kevin2');
  street.start(W, { length });
  for (let n = 0; n < 60 * 60 * 10 && !street.over(W); n++) {
    for (const k of W.kids) if (k) think(W, k, level, (memory[k.i] ??= {}));
    street.step(W, 1 / 60);
    for (const [name, d] of W.out) { count[name] = (count[name] ?? 0) + 1; if (name === 'ball') count['ball:' + d.l.kind] = (count['ball:' + d.l.kind] ?? 0) + 1; if (name === 'goal') count['goal:' + d.k] = (count['goal:' + d.k] ?? 0) + 1; }
    W.out.length = 0;
    const b = ballNow(W);
    assert.ok(Number.isFinite(b.x + b.y + b.z), 'ball is somewhere');
    for (const k of W.kids) if (k) assert.ok(Number.isFinite(k.x + k.z + k.yaw) && Math.abs(k.x) < 21, 'kids stay on the pitch');
  }
  return { W, count, results: street.over(W) };
}
test('bots play a whole match', () => {
  const { count, results } = match({ length: 120, seed: 3 });
  console.log(JSON.stringify(count), JSON.stringify(results.score), results.title);
  assert.ok(results.rows.length === 4);
  assert.ok((count.own ?? 0) > 10, 'the ball changes feet');
});
test('a perfect press after a flick is a bicycle kick at the goal', () => {
  const W = createWorld({ seed: 5 }), k = addKid(W, { i: 0, id: 'a', side: 0, kid: 0, human: true });
  W.phase = 'live'; W.time = 1000; k.x = 6; k.z = 0; W.mode = { score: [0, 0], until: 0 };
  take(W, 0); press(W, k, 'flick');
  const marks = [];
  while (W.time < 6000) { if (Math.abs(W.time - (1000 + 775)) < 9 && k.st === 'move') press(W, k, 'kick', { t: 1775 }); W.clock = 99; street.step(W, 1 / 60); }
  const kinds = W.out.map((e) => e[0] + ':' + (e[1].l?.kind ?? e[1].k ?? ''));
  assert.ok(kinds.includes('strike:bicycle'), kinds.join(' '));
  assert.ok(kinds.includes('ball:bicycle'), kinds.join(' '));
  assert.ok(kinds.includes('goal:bicycle'), kinds.join(' '));
});
