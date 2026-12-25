// Rules without network. The important promise: the same start and the same commands give the same bits on every machine.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { Battle } from '../src/sim/battle.js';
import { keyframe, pack, restore } from '../src/sim/codec.js';
import { loadMap } from '../src/sim/maps.js';
import { demoConfig } from '../src/net/demo.js';

test('no inexact or random functions in the simulation', () => {
  const bad = /Math\.(hypot|sin|cos|tan|atan2?|asin|acos|exp|log|log2|log10|pow|cbrt|random|fround|sinh|cosh|tanh)\b|\*\*|Date\b|performance\b|toLocale|localeCompare|Intl\b/;
  for (const dir of ['sim', 'bots'])
    for (const file of readdirSync(new URL('../src/' + dir, import.meta.url))) {
      const text = readFileSync(new URL('../src/' + dir + '/' + file, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
      const hit = bad.exec(text);
      assert.ok(!hit, dir + '/' + file + ' uses ' + hit?.[0]);
    }
});
test('every map loads for every number of players', () => {
  for (let map = 0; map < 6; map++) for (const n of [1, 2, 3, 4]) {
    const f = loadMap({ mode: 'feud', map, sizes: [n, n] });
    assert.equal(f.roads.length, f.gates.length * (f.roads.length / 2));
    assert.ok(f.sites.length >= 20);
  }
  for (let map = 0; map < 48; map += 7) assert.ok(loadMap({ mode: 'campaign', map, sizes: [2] }).sites.length >= 12);
});
for (const [name, options, seconds] of [['Feud 2 v 2', { map: 0, side: 2, seed: 3 }, 100], ['Feud 4 v 4 on two roads', { map: 3, side: 4, seed: 8 }, 75], ['Campaign with three', { mode: 'campaign', map: 11, side: 3, seed: 4 }, 90]])
  test(name + ': a battle restored from a keyframe stays identical', () => {
    const cfg = demoConfig(options), a = new Battle(cfg);
    let b = null, longest = 0;
    for (let t = 1; t <= seconds * 60 && !a.over; t++) {
      a.step();
      b?.step();
      if (t % 600) continue;
      const text = keyframe(a);
      longest = Math.max(longest, text.length);
      if (b) assert.equal(keyframe(b), text, 'same state after ' + t / 60 + ' s');
      b = restore(cfg, text);
      assert.equal(pack(b), text, 'packing twice gives the same text');
    }
    assert.ok(longest < 5200, 'keyframe has ' + longest + ' characters');
  });
