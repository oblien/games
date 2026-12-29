import assert from 'node:assert/strict';
import test from 'node:test';
import { terrainIndices } from '../mosslight/terrain-detail.js';

// All seam vertices must be identical at every level. Count edge uses as
// well as area so a double triangle cannot hide a gap in the same patch.
test('Distance detail retains every shared edge, correct winding and complete coverage', () => {
  let original;
  for (const step of [1, 2, 4]) {
    const index = terrainIndices(step);
    const edges = new Map();
    const edge = (a, b) => {
      const key = Math.min(a, b) * 2401 + Math.max(a, b);
      edges.set(key, (edges.get(key) ?? 0) + 1);
    };
    let area = 0;
    for (let i = 0; i < index.length; i += 3) {
      const a = index[i],
        b = index[i + 1],
        c = index[i + 2];
      assert.ok(Math.max(a, b, c) < 2401);
      const x = a % 49,
        z = Math.floor(a / 49);
      const double = ((c % 49) - x) * (Math.floor(b / 49) - z) - ((b % 49) - x) * (Math.floor(c / 49) - z);
      assert.ok(double > 0);
      area += 0.5 * double;
      edge(a, b);
      edge(b, c);
      edge(c, a);
    }
    assert.equal(area, 48 * 48);
    const boundary = new Set();
    for (const [key, n] of edges) {
      assert.ok(n === 1 || n === 2);
      if (n === 1) boundary.add(key);
    }
    assert.equal(boundary.size, 192);
    if (step === 1) original = boundary;
    else {
      assert.deepEqual(boundary, original);
      assert.ok(index.length < 48 * 48 * 6 * 0.35);
    }
  }
});

import { resolution } from '../mosslight/resolution.js';
test('Adaptive resolution tolerates isolated stalls, drops quickly on sustained load and recovers gradually', () => {
  const scale = resolution();
  assert.equal(scale(0), 1);
  assert.equal(scale(0.2), 1);
  for (let n = 0; n < 21; n++) assert.equal(scale(0.016), 1);
  for (let n = 0; n < 2; n++) assert.equal(scale(0.099), 1);
  assert.equal(scale(0.099), 0.76);
  for (let n = 0; n < 5; n++) scale(0.099);
  assert.equal(scale(NaN), 0.56);
  for (let n = 0; n < 150; n++) scale(1 / 30);
  assert.equal(scale(1 / 30), 0.56);
  for (let n = 0; n < 44; n++) scale(1 / 60);
  assert.ok(scale(1 / 60) > 0.56 && scale(1 / 60) < 0.8);
  for (let n = 0; n < 300; n++) scale(0.016);
  assert.equal(scale(0.017), 1);
});
