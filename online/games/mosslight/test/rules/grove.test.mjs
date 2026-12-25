import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, empty, valid, forest, blocked } from '../../src/rules/island.js';
import { dragons } from '../../src/rules/dragon-lands.js';
import { saddle, flap, rush, dragonStep } from '../../src/rules/dragon-flight.js';
import { damage, health, restTime } from '../../src/rules/dragon-battle.js';
import { targetsFor, chooseTarget, sight } from '../../src/play/dragon-aim.js';
import { stableAction, castAt, parked, canRide } from '../../src/rules/dragon-world.js';
import { burnAge, contactFires } from '../../src/rules/groves.js';
const a = 'a'.repeat(20),
  b = 'b'.repeat(20),
  c = 'c'.repeat(20);
const start = 1_800_000_000_000;
function rider(i) {
  const p = { ...spawn(), x: dragons[i].x, y: 11, z: -249 };
  assert.ok(saddle(p));
  p.y = 21;
  return p;
}
function target(data, type, now) {
  const p = rider(type);
  const t = chooseTarget(targetsFor(data, p, [], now));
  assert.ok(t);
  const { angle, tilt } = sight(p, t.x, t.y, t.z);
  const { hit, next } = castAt(data, p, angle, tilt, a, [a], [a], () => p, now);
  assert.equal(hit.prop === null ? null : 'tree' + hit.prop, t.key);
  assert.ok(hit.changed.length);
  assert.ok(valid(next));
  return next;
}
test('Fire fells real trees, frost restores live fire and stumps, storm smashes crates', () => {
  const data = target(empty(), 0, start);
  const id = data.burns[0][0],
    tree = forest[id];
  assert.ok(tree.post);
  assert.equal(burnAge(data, id, start + 16000), 16);
  assert.ok(blocked(tree.x, tree.z, tree.y + 1, 0, null, data, start + 1000));
  assert.ok(!blocked(tree.x, tree.z, tree.y + 1, 0, null, data, start + 16000));
  for (const time of [start + 2000, start + 18000]) {
    const snow = target(data, 1, time);
    assert.deepEqual(snow.burns, []);
    assert.ok(blocked(tree.x, tree.z, tree.y + 1, 0, null, snow, time));
  }
  assert.equal(burnAge(data, id, start + 120000), -1);
  const lightning = target(empty(), 2, start);
  assert.ok(
    lightning.burns.every(([k]) => forest[k].kind === 'crate' && burnAge(lightning, k, start) >= 10),
  );
});
test('Tether and park are owner-only, grounded, saved, and recoverable. Occupied trees are protected.', () => {
  const p = rider(0);
  assert.equal(stableAction(empty(), 'hitch', p, a, [a], start), undefined);
  Object.assign(p, { flying: false, grounded: true, y: 11 });
  for (const kind of ['hitch', 'settle']) {
    const data = stableAction(empty(), kind, p, a, [a, b], start);
    assert.ok(valid(data));
    const q = parked(JSON.parse(JSON.stringify(data)), a);
    assert.equal(q.dragon, 0);
    assert.equal(q.post >= 0, kind === 'hitch');
    const walker = { ...p, dragon: -1, x: p.x + 4 };
    assert.ok(canRide(walker, q));
    assert.equal(stableAction(data, 'mount', walker, b, [a, b], start), undefined);
    assert.equal(stableAction(data, 'mount', spawn(), a, [a, b], start), undefined);
    assert.equal(
      castAt(data, p, 0, 0.2, a, [a, b], [a, b], () => null, start),
      undefined,
    );
    if (kind === 'hitch') {
      assert.equal(stableAction(data, 'hitch', p, b, [a, b], start), undefined);
      const other = rider(0),
        tree = forest[q.post];
      const { angle, tilt } = sight(other, tree.x, tree.y + 5, tree.z);
      const result = castAt(data, other, angle, tilt, b, [a, b], [a, b], () => null, start);
      assert.ok(!result.next?.burns?.some(([id]) => id === q.post));
    }
    const after = stableAction(data, 'mount', walker, a, [a, b], start);
    assert.deepEqual(after.parked, []);
    assert.ok(saddle(walker, q));
  }
});
test('Dragon damage stays with the mount, never hits walkers and forces a safe descent', () => {
  const p = rider(0),
    other = rider(1);
  const players = [a, b];
  const attack = (data, now) =>
    castAt(data, p, Math.PI / 2, 0.037, a, players, players, (k) => (k === a ? p : other), now);
  let data = empty();
  for (let i = 1; i <= 5; i++) {
    const { hit, next } = attack(data, start + i * 1200);
    assert.equal(hit.victim, b);
    data = next;
    assert.ok(valid(data));
    assert.equal(health(data, b, 1, start + i * 1200), 100 - 20 * i);
    assert.equal(health(data, b, 0, start + i * 1200), 100);
  }
  assert.equal(restTime(data, b, 1, start + 6000), 15);
  assert.equal(attack(data, start + 7000).hit.victim, null);
  assert.equal(
    castAt(data, other, 0, 0, b, players, players, () => p, start + 7000),
    undefined,
  );
  assert.equal(health(data, b, 1, start + 21000), 100);
  other.downed = true;
  other.y = 75;
  for (let i = 0; i < 500; i++) {
    flap(other);
    assert.equal(rush(other), false);
    dragonStep(other, 1, 1, 1 / 60, 1, data);
  }
  assert.equal(other.y, 11);
  assert.ok(other.grounded && !other.flying);
  other.dragon = -1;
  assert.equal(attack(data, start + 24000).hit.victim, null);
  const wounded = damage(empty(), a, 0, players, start);
  assert.equal(health(wounded, a, 0, start + 7000), 85);
  assert.equal(health(wounded, a, 0, start + 10000), 100);
});
test('Lightning chains once per nearby mounted player. Cover blocks direct hits.', () => {
  const p = rider(2);
  const q = { ...rider(1), x: 12 },
    r = { ...rider(0), x: 3, z: -241 };
  const players = [a, b, c];
  const attack = () =>
    castAt(empty(), p, -Math.PI / 2, 0.05, a, players, players, (k) => (k === b ? q : r), start);
  const chain = attack();
  assert.equal(chain.hit.victim, b);
  assert.equal(chain.hit.arcs.length, 1);
  assert.equal(health(chain.next, b, 1, start), 80);
  assert.equal(health(chain.next, c, 0, start), 80);
  assert.equal(health(chain.next, a, 2, start), 100);
  Object.assign(p, { x: 26, y: 14, z: -300 });
  Object.assign(q, { x: 6, y: 14, z: -300 });
  assert.equal(attack().hit.victim, null);
});
test('Malformed burns, positions and health are rejected', () => {
  for (const state of [
    { wounds: [[a, [102, start], null, null]] },
    { burns: [[50000, start]] },
    { parked: [[a, 1, 0, 0, 0, 0, 400]] },
    { parked: [null] },
    { burns: [null] },
    { wounds: [false] },
  ]) {
    assert.equal(valid({ ...empty(), ...state }), false);
  }
});

test('Ground contact leaves a flame, hits refresh it and frost extinguishes it', () => {
  const p = rider(0),
    players = [a];
  const aim = (tilt) => castAt(empty(), p, Math.PI, tilt, a, players, players, () => p, start).hit;
  const ground = aim(1.16);
  assert.ok(ground.impact);
  const patches = contactFires([], ground, 1);
  assert.equal(patches.length, 1);
  assert.equal(contactFires(patches, ground, 3).length, 1);
  assert.equal(contactFires(patches, { ...ground, type: 1 }, 2).length, 0);
  assert.equal(contactFires([], aim(-0.3), 2).length, 0);
});
