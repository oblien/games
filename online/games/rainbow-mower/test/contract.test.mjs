// Frozen contracts: codecs, arenas, lawn rules. If one of these breaks, every package is affected.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOVERS, EVENTS, encodeSnapshot, decodeSnapshot, packEvent, unpackEvent, packPose, readPose, encodeLoose, decodeLoose, cleanLook } from '../src/protocol.js';
import { ARENAS, GARDENS, buildArena, homesFor, sizeFor, collide, distAt, setProp, WHAT } from '../src/sim/arenas.js';
import { Lawn, encodeCells, decodeCells, encodeLawn, decodeLawn, paintHomes } from '../src/sim/lawn.js';
import { LOOP } from '../src/tune.js';

test('a full snapshot stays far below the limit and survives the trip', () => {
  const mowers = Array.from({ length: 8 }, (_, slot) => ({ slot, x: slot * 7 - 30.02, z: 40 - slot * 9, y: 1.2, yaw: slot - 3, v: 7.6, width: 4.6, bales: 30, clip: 15, combo: 63, cool: 31, charges: 2, item: 9, offerA: 5, offerB: 4, offerT: 8, rope: 9, epoch: 15, flags: 262143, coins: 2400 }));
  const movers = Array.from({ length: 24 }, (_, id) => ({ id, kind: id % MOVERS.length, x: id - 12, z: 12 - id, y: 3, yaw: 1, state: id % 8, by: id % 9 }));
  const text = encodeSnapshot({ mowers, movers, world: 5, n: 65535 });
  assert.ok(text.length < 900, 'snapshot has ' + text.length + ' characters');
  const back = decodeSnapshot(text);
  assert.equal(back.mowers.length, 8);
  assert.equal(back.movers.length, 24);
  back.mowers.forEach((m, i) => {
    assert.ok(Math.abs(m.x - mowers[i].x) < 0.011 && Math.abs(m.z - mowers[i].z) < 0.011);
    for (const k of ['slot', 'bales', 'item', 'offerA', 'offerT', 'epoch', 'flags', 'coins', 'charges']) assert.equal(m[k], mowers[i][k], k);
  });
  assert.equal(decodeSnapshot('nonsense!'), null);
});

test('every event survives packing', () => {
  for (const [type, fields] of Object.entries(EVENTS)) {
    const e = { type };
    fields.forEach((k, i) => (e[k] = k === 'cells' || k === 'name' ? 'text' : k === 'coins' && type === 'rent' ? [1, 2] : i + 1));
    assert.deepEqual(unpackEvent(JSON.parse(JSON.stringify(packEvent(e)))), e);
  }
  assert.equal(unpackEvent([999]), null);
});

test('poses are validated', () => {
  const p = readPose(packPose({ x: 1.234, z: -5.5, yaw: 1, v: 7.6, epoch: 3, stick: { x: 1, z: 0 } }, 120));
  assert.ok(Math.abs(p.x - 1.23) < 0.01 && p.epoch === 3 && Math.abs(p.sx - 1) < 0.01 && p.lag === 0.12);
  for (const bad of [null, {}, [1, 2], [1, 2, 3, 4, 5, 6, 'x'], [1e99, 0, 0, 0, 0, 0, 0], [NaN, 0, 0, 0, 0, 0, 0]]) assert.equal(readPose(bad), undefined);
  assert.deepEqual(cleanLook([99, 1, -1, 'x']), [0, 1, 0, 0, 0, 0, 0]);
  const bales = [{ id: 1, x: 3.5, z: -2, value: 8, from: 2 }];
  assert.equal(decodeLoose(encodeLoose(bales))[0].value, 8);
});

test('all arenas are playable at every size', () => {
  for (const id of Object.keys(ARENAS))
    for (const n of [2, 5, 6, 8]) {
      const a = buildArena(id, sizeFor('rumble', n)), homes = homesFor(a, Array.from({ length: n }, () => ({ team: 0 })));
      assert.ok(a.mowable > 3500 && a.spots.length >= 3 && a.golds.length >= 2, a.key);
      for (const h of homes) assert.ok(distAt(a, h.x, h.z) > 2, a.key + ' porch');
      for (let i = 0; i < homes.length; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(homes[i].x - homes[j].x, homes[i].z - homes[j].z) > 10);
      for (const s of a.stalls) assert.ok(distAt(a, s.x, s.z) > 1.4, a.key + ' stall');
      reach(a, homes[0], [...homes, ...a.stalls, ...a.spots, ...a.golds]);
    }
  for (const id of Object.keys(GARDENS)) for (const n of [1, 2, 4, 6, 8]) assert.ok(buildArena(id, sizeFor('garden', n)).mowable > 5000);
});
/** Everything important can be reached by a mower from the first porch. */
function reach(a, from, goals) {
  const seen = new Uint8Array(a.N), cell = (p) => Math.floor((p.z + a.h / 2) * 2) * a.W + Math.floor((p.x + a.w / 2) * 2), queue = [cell(from)];
  seen[queue[0]] = 1;
  for (let k = 0; k < queue.length; k++)
    for (const d of [-1, 1, -a.W, a.W]) {
      const j = queue[k] + d;
      if (j >= 0 && j < a.N && !seen[j] && a.dist[j] > 0.6) (seen[j] = 1), queue.push(j);
    }
  for (const g of goals) assert.ok(seen[cell(g)], a.key + ' can not reach ' + g.x + ', ' + g.z);
}

test('gates open and walls push', () => {
  const a = buildArena('prism', 'g2'), k = a.props.findIndex((p) => p.kind === 'gate' && p.bed === 2), g = a.props[k];
  assert.ok(distAt(a, g.x, g.z) < 0);
  const p = { x: g.x + 0.2, z: g.z };
  assert.ok(collide(a, p, 0.7) > 0 && distAt(a, p.x, p.z) > 0.6);
  assert.ok(setProp(a, k, false) && distAt(a, g.x, g.z) > 1);
  assert.ok(setProp(a, k, true) && distAt(a, g.x, g.z) < 0);
  assert.equal(a.what[a.what.indexOf(WHAT.gate)], WHAT.gate);
});

test('a ring claims its inside, an open ring does not', () => {
  const a = buildArena('acre', 's'), lawn = new Lawn(a);
  const paint = (x0, z0, x1, z1) => {
    for (let i = 0; i < lawn.N; i++) if (lawn.x(i) >= x0 && lawn.x(i) <= x1 && lawn.z(i) >= z0 && lawn.z(i) <= z1) lawn.set(i, 2, 10);
  };
  paint(-20, -6, -10, -5);
  paint(-20, 5, -10, 6);
  paint(-20, -6, -19, 6);
  assert.equal(lawn.enclosed(2, -10, 0, 11, LOOP).length, 0);
  paint(-11, -6, -10, 6);
  const inside = lawn.enclosed(2, -10, 0, 11, LOOP);
  assert.ok(inside.length > 200 && inside.every((i) => lawn.x(i) > -19 && lawn.x(i) < -11));
  assert.equal(lawn.enclosed(2, -10, 0, 40, LOOP).length, 0, 'an old ring is worth nothing');
});

test('deltas and full lawns rebuild the same lawn', () => {
  const a = buildArena('moat', 'xl'), lawn = new Lawn(a), copy = new Lawn(a);
  paintHomes(lawn, [{ x: 30, z: 0, value: 3 }], 3);
  for (let k = 0; k < 900; k++) lawn.under(((k * 37) % 70) - 35, ((k * 53) % 50) - 25, k, 3, 1, (i) => lawn.set(i, 1 + (k % 8), k));
  const text = encodeCells(lawn, lawn.take());
  assert.ok(decodeCells(text, copy.N, (i, v) => copy.set(i, v, 0)));
  assert.deepEqual(copy.own, lawn.own);
  const again = new Lawn(a);
  assert.ok(decodeLawn(again, encodeLawn(lawn, { limit: 1e9 })));
  assert.deepEqual(again.own, lawn.own);
  assert.ok(encodeLawn(lawn, { limit: 6800 }).length <= 6800);
  assert.equal(decodeCells('nonsense', copy.N, () => {}), false);
});
