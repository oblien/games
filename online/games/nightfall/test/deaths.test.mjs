import test from 'node:test';
import assert from 'node:assert/strict';
import { deal, scenes } from '../src/deaths.js';

test('every scene is seen once before one comes again, and never twice in a row', () => {
  const all = Object.keys(scenes);
  assert.equal(all.length, 10);
  for (let run = 0; run < 200; run++) {
    let left, last;
    const seen = [];
    for (let n = 0; n < 40; n++) {
      const [pick, rest] = deal(left, last);
      assert.ok(scenes[pick]);
      assert.notEqual(pick, last);
      seen.push((last = pick));
      left = rest;
    }
    assert.equal(new Set(seen.slice(0, 10)).size, 10);
  }
});

test('a broken or old memory only means a fresh start', () => {
  for (const left of [null, undefined, 'gun', {}, [], ['no such scene'], [7]]) assert.ok(scenes[deal(left, 'x')[0]]);
  assert.deepEqual(deal(['gun', 'old'], ''), ['gun', []]);
});

test('titles come in time to be read, and sounds are in order', () => {
  for (const [name, s] of Object.entries(scenes)) {
    assert.ok(s.time <= 5 && s.time - s.mark >= 1.6, name);
    assert.ok(s.line('Sara').startsWith('Sara '), name);
    const at = s.cues.map(([t]) => t);
    assert.deepEqual(at, [...at].sort((a, b) => a - b), name);
    assert.ok(at.at(-1) < s.time, name);
  }
});
