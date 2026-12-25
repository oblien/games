import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeSnapshot, decodeSnapshot, encodePose, decodePose } from '../src/protocol.js';
import { HEROES, ARROW_KINDS } from '../src/data/heroes.js';
import { HATS } from '../src/data/hats.js';
import { MAP_IDS, getMap } from '../src/data/maps.js';
import { inside, pushOut, sight } from '../src/sim/collide.js';

const archer = (i, hats) => ({ i, x: 12.34 + i, y: 4, z: 30.5, yaw: 2.1, pitch: -0.3, hp: 78, draw: 0.6, act: 1, actTime: 0.2, fl: 1 | 4 | 4096, ep: 5, ult: 63, cool: 7.5, hats: Array.from({ length: hats }, (_, k) => ({ k: k % 25, o: k % 8 })) });

test('snapshot survives the trip and fits even in the worst case', () => {
  const full = {
    map: 1, n: 17,
    archers: Array.from({ length: 8 }, (_, i) => archer(i, 12)),
    loose: Array.from({ length: 48 }, (_, i) => ({ id: i * 7, k: i % 25, o: i % 8, x: i, y: 0, z: 40 - i, f: i % 8, s: 1 })),
    movers: Array.from({ length: 28 }, (_, i) => ({ id: i, k: i % 12, by: 3, x: i, y: 2, z: 3, yaw: 1, hp: 9, n: 3 })),
  };
  const text = encodeSnapshot(full), back = decodeSnapshot(text);
  assert.ok(JSON.stringify(text).length < 1550, 'worst case is ' + JSON.stringify(text).length);
  assert.equal(back.archers.length, 8);
  assert.ok(Math.abs(back.archers[2].x - 14.34) < 0.02);
  assert.deepEqual(back.archers[1].hats[3], { k: 3, o: 3 });
  assert.equal(back.archers[0].fl, 1 | 4 | 4096);
  assert.equal(back.loose[5].id, 35);
  const normal = encodeSnapshot({ ...full, archers: Array.from({ length: 8 }, (_, i) => archer(i, 3)), loose: full.loose.slice(0, 10), movers: [] });
  assert.ok(normal.length < 480, 'a normal fight is ' + normal.length);
  assert.equal(decodeSnapshot('damaged§'), null);
});
test('pose keeps position, aim and an unwrapped time', () => {
  for (const now of [1000, 262143, 262200, 9e6]) {
    const p = decodePose(encodePose({ ep: 3, t: now - 80, x: -23.5, y: 5.4, z: 4.5, vx: -6.6, vy: 3, vz: 0.4, yaw: -2, pitch: 0.21, draw: 1, act: 3, idle: 0 }), now);
    assert.ok(Math.abs(p.t - (now - 80)) <= 1, 'time ' + p.t + ' at ' + now);
    assert.ok(Math.abs(p.x + 23.5) < 0.011 && Math.abs(p.yaw + 2) < 0.002 && Math.abs(p.pitch - 0.21) < 0.003);
  }
  assert.equal(decodePose({}, 0), null);
  assert.equal(decodePose('zz', 0), null);
});
test('tables fit the wire', () => {
  assert.ok(HATS.length <= 32 && ARROW_KINDS.length <= 32 && MAP_IDS.length <= 4);
  for (const h of HEROES) assert.ok(ARROW_KINDS.includes(h.special.id) && ARROW_KINDS.includes(h.ult.id) && HATS.some((x) => x.id === h.hat), h.id);
});
test('maps: spawns, stands and pads are free, no spawn sees a rival spawn', () => {
  for (const id of MAP_IDS) {
    const m = getMap(id), points = [...m.spawns.flat(), ...m.stands, ...m.pies, ...m.crates, ...m.pads];
    for (const p of points) {
      const q = { x: p.x, y: 0, z: p.z };
      assert.equal(pushOut(m, 0, q), null, id + ' ' + p.x + ',' + p.z);
      assert.ok(inside(m, 0, p.x, p.z, 0.4), id + ' outside ' + p.x + ',' + p.z);
    }
    for (const a of m.spawns[0]) for (const b of m.spawns[1]) assert.ok(!sight(m, 0, a.x, 1.5, a.z, b.x, 1.5, b.z), id + ' spawn sees spawn ' + JSON.stringify([a, b]));
  }
});
