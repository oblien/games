import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activity,
  apply,
  empty,
  footing,
  spawn,
  step,
  valid,
  validPose,
  landmarks,
} from '../../src/rules/island.js';
import {
  isles,
  rings,
  balloons,
  flowers,
  notes,
  songs,
  ceiling,
  gateAt,
  boxAt,
  takeOff,
  fold,
  dash,
  through,
  ringStart,
} from '../../src/rules/sky.js';

const at = ([x, y, z]) => ({ ...spawn(), x, y, z });
const frame = (p, x = 0, z = 0, vertical = 0) => step(p, x, z, 1 / 60, false, false, empty(), vertical);
function run(p, n, ...args) {
  for (let i = 0; i < n; i++) frame(p, ...args);
}
test('Flight from the meadow, burst and cooldown, steering, altitude limits and landing', () => {
  const p = spawn();
  assert.equal(dash(p), false);
  takeOff(p);
  run(p, 180);
  assert.ok(p.flying && !p.grounded && Math.abs(p.y - 11.8) < 0.01);
  assert.ok(dash(p));
  assert.equal(dash(p), false);
  run(p, 20, 1, 0);
  assert.ok(p.bank < 0 && p.x > 5);
  run(p, 260, 0, 0, 1);
  assert.ok(validPose(p));
  assert.ok(p.y <= ceiling && p.y > ceiling - 0.01);
  assert.ok(dash(p));
  run(p, 380, 0, 0, -1);
  assert.ok(p.grounded && !p.flying);
  assert.equal(p.y, Math.max(-0.36, footing(empty(), p.x, p.z, p.y)));
});

test('All nine fast-travel starts cross their ring, reject duplicates and allow a new lap', () => {
  let data = empty();
  assert.equal(apply(data, { kind: 'restartRings' }, spawn()), undefined);
  for (const [id, ring] of rings.entries()) {
    const p = { ...spawn(), ...ringStart(id), grounded: false, flying: true };
    p.flightHeight = p.y;
    dash(p);
    for (let i = 0; i < 34; i++) {
      const prev = { ...p };
      frame(p, Math.sin(p.yaw), -Math.cos(p.yaw));
      if (!through(p, prev, ring)) continue;
      const cmd = { kind: 'ring', prev, id };
      assert.equal(apply(data, cmd, { ...p, flying: false }), undefined);
      assert.equal(apply(data, { ...cmd, prev: spawn() }, p), undefined);
      assert.equal(through({ ...p, y: p.y + 5 }, { ...prev, y: p.y + 5 }, ring), false);
      data = apply(data, cmd, p);
      assert.equal(apply(data, cmd, p), undefined);
      break;
    }
    assert.equal(data.rings?.length, id + 1, 'Unreachable ring ' + id);
  }
  assert.deepEqual(apply(data, { kind: 'restartRings' }, spawn()).rings, []);
});

test('Sky landings, portals and chests respect location and prevent double awards', () => {
  let data = empty();
  for (const island of isles) {
    const p = at(boxAt(island));
    p.y += 6;
    p.grounded = false;
    fold(p);
    run(p, 80);
    assert.equal(p.y, island.y);
    assert.ok(p.grounded);
    const cmd = activity(data, p);
    assert.equal(cmd.kind, 'chest');
    assert.equal(apply(data, cmd, spawn()), undefined);
    data = apply(data, cmd, p);
    assert.equal(apply(data, cmd, p), undefined);
    assert.equal(activity(data, at(gateAt(island))).kind, 'portal');
  }
  assert.deepEqual(data.chests, [0, 1, 2]);
});

test('Taking off under floating rocks or dropping inside a landmark cannot trap the player', () => {
  const i = isles[2];
  const p = at([i.x, -0.36, i.z]);
  takeOff(p);
  run(p, 150, 0, 0, 1);
  assert.ok(p.y < i.y - 6);
  run(p, 65, 1, 0);
  assert.ok(p.x > i.x + i.r);
  run(p, 90, 0, 0, 1);
  assert.ok(p.y > i.y);
  const [x, z, r] = landmarks[0];
  const q = at([x, 21, z]);
  q.grounded = false;
  run(q, 130);
  run(q, 45, 1, 0);
  assert.ok(q.x > x + r);
});

test('Chime Garden progresses only on the correct pad, in the current song and beat', () => {
  const i = isles[0];
  let data = empty();
  for (const [song, sequence] of songs.entries()) {
    for (const [beat, id] of sequence.entries()) {
      const [x, z] = notes[id],
        p = at([i.x + x, i.y, i.z + z]);
      const cmd = { kind: 'note', songs: song, beat, id };
      assert.equal(apply(data, cmd, spawn()), undefined);
      assert.equal(apply(data, { ...cmd, id: (id + 1) % 4 }, p), undefined);
      data = apply(data, cmd, p);
      assert.equal(apply(data, cmd, p), undefined);
    }
    assert.equal(data.songs, song + 1);
    assert.equal(data.beat, 0);
  }
});

test('Balloon Bluff has seven reachable targets, a range limit and replay after clearing', () => {
  const i = isles[2],
    p = at([i.x, i.y, i.z + 2.17]);
  let data = empty();
  assert.equal(apply(data, { kind: 'refill' }, p), undefined);
  for (const id of balloons.keys()) {
    const cmd = { kind: 'pop', id };
    assert.equal(apply(data, cmd, spawn()), undefined);
    data = apply(data, cmd, p);
    assert.ok(data?.popped.includes(id));
    assert.equal(apply(data, cmd, p), undefined);
  }
  assert.equal(activity(data, p).kind, 'refill');
  assert.deepEqual(apply(data, { kind: 'refill' }, p).popped, []);
});

test('Spring flowers launch the traveler and malformed sky progress is rejected', () => {
  for (const [x, z] of flowers) {
    const y = footing(empty(), x, z, 0);
    const p = at([x, y, z]);
    run(p, 45);
    assert.ok(!p.grounded && p.y > y + 8);
  }
  assert.ok(valid(empty()));
  for (const bad of [
    { rings: [1, 1] },
    { chests: [3] },
    { night: 'yes' },
    { beat: 5 },
    { songs: -1 },
    { popped: [-1] },
    { bolt: [0, Infinity, 0] },
  ]) {
    assert.ok(!valid({ ...empty(), ...bad }));
  }
  assert.ok(!validPose({ ...spawn(), bank: 2 }));
});
