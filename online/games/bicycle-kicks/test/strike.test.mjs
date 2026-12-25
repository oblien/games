import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fieldFor, FLICK, TIMING } from '../src/data.js';
import { plan } from '../src/sim/flight.js';
import { chances, judge, windows, wantsHeader } from '../src/sim/strike.js';
import { createSpace, turnTo } from '../src/view/space.js';

const flick = plan({ id: 1, t0: 5000, p: [2, FLICK.from, 1], v: [0, FLICK.still, 0], kind: 'flick', by: 0, q: 0 }, fieldFor('S', 'park'));
test('bicycle first, then volley, header only on request', () => {
  assert.deepEqual(chances(flick, 5000).map((c) => c.kind), ['bicycle', 'volley']);
  assert.deepEqual(chances(flick, 5000, { header: true }).map((c) => c.kind), ['header', 'volley']);
  assert.equal(wantsHeader({ x: 1, z: 0 }, 1), true);
  assert.equal(wantsHeader({ x: 1, z: 0 }, -1), false);
  assert.equal(wantsHeader({ x: 0.1, z: 0 }, 1), false);
});
test('timing classes', () => {
  const list = chances(flick, 5000), [b] = list, w = windows(), here = { x: 2.3, z: 1 };
  const q = (ms) => judge(list, b.press + ms, w, here);
  assert.equal(q(0).q, 'perfect'); assert.equal(q(50).kind, 'bicycle');
  assert.equal(q(-100).q, 'good'); assert.equal(q(-200).q, 'scuff');
  assert.equal(q(-600).q, 'early');
  assert.equal(q(240).kind, 'volley', 'a late bicycle press becomes a volley');
  assert.equal(judge(list, b.press, w, { x: 4, z: 1 }), null, 'too far away to be meant');
  assert.equal(judge(list, b.press, w, { x: 3.6, z: 1 }).q, 'whiff');
});
test('windows grow with help and shrink with juggling, never past the caps', () => {
  assert.ok(windows({ lob: 1.25 }).perfect > TIMING.perfect);
  assert.ok(windows({ touches: 3 }).good < TIMING.good);
  assert.ok(windows({ wheels: true, lob: 1.4, perfect: 0.08 }).perfect <= TIMING.capPerfect);
});
test('views turn and never mirror', () => {
  for (const side of [0, 1]) for (const portrait of [false, true]) {
    const s = createSpace({ side, portrait }), a = s.toWorld({ x: 3, z: 2 }), b = s.toSim(a);
    assert.ok(Math.hypot(b.x - 3, b.z - 2) < 1e-9);
    const attack = s.toWorld({ x: side ? -1 : 1, z: 0 });
    assert.deepEqual([Math.round(attack.x) + 0, Math.round(attack.z) + 0], portrait ? [0, -1] : [1, 0], 'I attack right or up');
    const right = s.toWorld({ x: 0, z: 1 }), front = s.toWorld({ x: 1, z: 0 });
    assert.ok(front.x * right.z - front.z * right.x > 0.99, 'same handedness');
    const yaw = 0.7, d = s.toWorld({ x: Math.cos(yaw), z: Math.sin(yaw) });
    assert.ok(Math.abs(turnTo(Math.atan2(d.z, d.x), s.yaw(yaw))) < 1e-9);
  }
});
