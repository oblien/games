// The baked light: a wall blocks a lamp, an open door lets it through, the sky does not shine into rooms.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bakeField, sampleField } from '../../src/view/field.js';
import { createSpace } from '../../src/core/space.js';

/** A 16 x 16 m roof with a 5.6 m room in the middle. openings = doors and windows of its south wall */
const roof = (openings) => ({
  id: 'test', bounds: [-8, -8, 8, 8], killY: -3, zones: [{ id: 'z', name: 'Z', rect: [-8, -8, 8, 8], y: 0 }], floors: [{ rect: [-8, -8, 8, 8], y: 0, surface: 'stone' }],
  rooms: [{ id: 'r', name: 'Room', zone: 0, x: 0, z: 0, y: 0, w: 5.6, d: 5.6, h: 2.6, openings }], solids: [], places: [], singles: [], lanes: [], shutters: [], warm: [], bells: [], gates: { patrol: [], hiders: [] }, yard: { x: 0, y: 0, z: 0, r: 5 }, paths: [],
  lamps: [{ x: 0, y: 1.9, z: 0, color: '#ffb060', power: 1.4, range: 7 }],
});
const bake = (layout, space) => {
  const work = bakeField(layout, space, { sun: [0.3, 0.9, 0.2] });
  for (;;) {
    const s = work.next();
    if (s.done) return s.value;
    assert.ok(s.value >= 0 && s.value <= 1);
  }
};
const sum = (c) => c[0] + c[1] + c[2];
const DOOR = [{ side: 's', at: 0, w: 1.8, kind: 'door' }], at = (openings, x, y, z) => {
  const layout = roof(openings);
  return sampleField(bake(layout, createSpace(layout, [true])), x, y, z);
};

test('a wall blocks the lamp, a door lets it out', () => {
  const inside = at([], 1, 1, 1), shut = at([], 0, 0.9, 4.6), open = at(DOOR, 0, 0.9, 4.6);
  assert.ok(sum(inside.lamp) > 0.8, 'room is lit: ' + inside.lamp);
  assert.ok(sum(shut.lamp) < sum(inside.lamp) * 0.05, 'closed wall is dark behind: ' + shut.lamp);
  assert.ok(sum(open.lamp) > sum(shut.lamp) * 4 && sum(open.lamp) > 0.08, 'light falls out of the door: ' + open.lamp);
});
test('warm lamps stay warm, the sky stays outside', () => {
  const inside = at([], 1, 1, 1), outside = at([], 6, 1, 6);
  assert.ok(inside.lamp[0] > inside.lamp[2] * 1.5);
  assert.ok(inside.sky < 0.25, 'sky inside ' + inside.sky);
  assert.ok(outside.sky > 0.8, 'sky outside ' + outside.sky);
});
test('the mean direction points to the lamp', () => {
  const p = at([], 1.8, 1, 0), d = p.dir;
  assert.ok(d[0] < -0.2 && d[1] > 0, 'direction ' + d);
});
