// The Open Island through the new authority: breath and water of the splash button, outside of any event.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bare } from './harness.mjs';
import { shrines } from '../src/rules/dragon-lands.js';

test('the splash button breathes on a dragon: shrines wake, everybody gets the picture, never faster than once a second', () => {
  const b = bare({ people: 1 }), q = (b.run(0.5), b.seat(0)), s = shrines[0];
  Object.assign(q.body, { x: s.x + 14, z: s.z, y: s.y + 6, dragon: s.dragon, flying: true, grounded: false, fire: true, armed: true, aim: Math.atan2(-14, 0) });
  for (let a = 0; a < 26 && !b.state.world.sigils?.length; a++) {
    q.body.pitch = -0.9 + a * 0.06;
    b.run(1);
  }
  assert.deepEqual(b.state.world.sigils, [0]);
  const casts = b.fx.filter(([name]) => name === 'element');
  assert.ok(casts.length > 1 && casts.every(([, hit]) => hit.from === 0));
  assert.ok(casts.every(([, hit], i) => !i || hit.at - casts[i - 1][1].at >= 980));
});
test('water on the island: builders stay dry, two people with pistols can duck each other', () => {
  const b = bare({ people: 2 });
  b.run(0.5);
  const [a, c] = [b.seat(0), b.seat(1)];
  Object.assign(a.body, { x: -2, z: 16, aim: 0, pitch: 0, fire: true, armed: true });
  Object.assign(c.body, { x: -2, z: 11, armed: false });
  c.body.y = a.body.y = b.master.g.ground(-2, 16);
  b.run(2);
  assert.equal(c.st.form, 'traveller', 'no pistol, no duck');
  c.body.armed = true;
  assert.ok(b.run(4, () => c.st.form === 'duck'), 'with a pistol it counts');
});
