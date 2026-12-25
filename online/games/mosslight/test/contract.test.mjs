// The contracts everybody builds on: sizes on the wire, stamps, the packed island, looks. Fast, no room needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { encode, decode, Motion, Snapshot, KIND, KINDS, FORMS, MODES, CARRY, NOBODY, LIMIT, NET, stamp, unstamp } from '../src/core/protocol.js';
import { packWorld, readWorld, shareWorld, createWorldReader } from '../src/core/worldpack.js';
import { newStatus } from '../src/sim/master.js';
import { empty } from '../src/rules/island.js';
import { COSMETICS, SLOTS, LOCALS, PRANKS, SPLASHERS, EVENTS, DECK, readLook, writeLook } from '../src/core/content.js';
import { SITES } from '../src/core/sites.js';

const motion = (patch) => ({ t: 1, ack: 0, mode: 'walk', x: -53.21, y: 1.2, z: 31.44, yaw: 1, aim: -2, pitch: 0.2, vx: 7.6, vy: 0, vz: -3.1, grounded: true, fire: true, armed: true, boost: false, cast: false, busy: false, grab: 1, prank: 2, emote: 0, car: null, dragon: null, ...patch });

test('frames fit the room', () => {
  const m = encode(Motion, motion()), car = encode(Motion, motion({ mode: 'car', car: { id: 7, steer: -0.5, slip: 0.3, brake: true, throttle: 1 } }));
  assert.ok(m.length <= 26 && car.length <= 30, `${m.length} ${car.length}`);
  const warp = { n: 3, x: 1, y: 2, z: 3, yaw: 0 }, push = { n: 2, x: 3, y: 4, z: 5 };
  const seats = Array.from({ length: LIMIT.seats }, (_, i) => ({ i, m: motion({ mode: 'car', car: { id: i, steer: 1, slip: 0, brake: false, throttle: 0 } }), s: { ...newStatus(), score: 300, warp, push } }));
  const ents = Array.from({ length: LIMIT.ents }, (_, id) => ({ id, kind: 1 + (id % 26), x: 1, y: 2, z: 3, yaw: 0, state: 1, value: 200, owner: NOBODY }));
  const all = encode(Snapshot, { seats, ents, nums: Array(LIMIT.nums).fill(2000) });
  assert.ok(all.length < 1700, 'worst case snapshot ' + all.length);
  assert.equal(decode(Snapshot, all).ents.length, LIMIT.ents);
  assert.equal(decode(Snapshot, all).seats[7].s.warp.n, 3);
});
test('positions keep a centimetre on the whole map', () => {
  for (const [x, y, z] of [[-200, 0, 200], [51, 19, -7], [0.01, 76, -379]]) {
    const d = decode(Motion, encode(Motion, motion({ x, y, z })));
    assert.ok(Math.abs(d.x - x) <= 0.0051 && Math.abs(d.y - y) <= 0.0101 && Math.abs(d.z - z) <= 0.0051);
  }
});
test('stamps survive the wrap', () => {
  for (const at of [0, 1000, 273000, 273066, 9e6, 86400000]) for (const age of [0, 40, 400, 3000]) assert.ok(Math.abs(unstamp(stamp(at - age), at) - (at - age)) <= 9, at + ' ' + age);
});
test('enums fit their bits', () => {
  assert.ok(KINDS.length <= 64 && Object.keys(KIND).length === KINDS.length && FORMS.length <= 16 && MODES.length <= 16 && CARRY.length <= 8 && PRANKS.length <= 16 && SPLASHERS.length <= 4);
});
test('every event has a site, every Local a face, every look survives the trip', () => {
  for (const id of Object.keys(EVENTS)) assert.ok(SITES[EVENTS[id].site], id);
  assert.ok(DECK.length === 9);
  for (const l of LOCALS) assert.equal(writeLook(readLook(l.look).at), l.look, l.name);
  for (const junk of [undefined, null, '', 'zzzzzzz', 42, '\u0000', {}]) assert.equal(writeLook(readLook(junk).at).length, 7);
  SLOTS.forEach((slot) => assert.ok(COSMETICS[slot].length <= 36));
});
test('a full island packs, reads back and keeps its identity', () => {
  const w = { ...empty(), blocks: Array.from({ length: 330 }, (_, i) => [60 + (i % 22), 20 + Math.floor(i / 22), 0, i % 4]) };
  const back = readWorld(JSON.parse(JSON.stringify(packWorld(w))));
  assert.equal(back.blocks.length, readWorld(w).blocks.length);
  const size = JSON.stringify(packWorld(w)).length;
  assert.ok(size < 5200, 'world ' + size);
  const read = createWorldReader(), shared = JSON.parse(JSON.stringify(shareWorld(w))), a = read(shared);
  assert.equal(read(shared), a, 'no rebuild without a change');
  assert.ok(NET.festivalBytes + 4200 < 8192);
});
