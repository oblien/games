// The contract between the packages. Must always pass: node --test test/contract.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, MAP_IDS } from '../src/data/maps.js';
import { GOODS, THING, isGood } from '../src/data/goods.js';
import { AWARDS, STATS } from '../src/data/awards.js';
import { UPGRADES } from '../src/data/upgrades.js';
import { LINES } from '../src/data/lines.js';
import { DAYS } from '../src/data/shift.js';
import { crewSize } from '../src/data/lobby.js';
import { APRONS, CLERK_COLORS } from '../src/data/people.js';
import { FACTS, decodeFrame, encodeFrame } from '../src/protocol.js';
import { getLayout, gridPath, slotSpot } from '../src/sim/layout.js';
import { createSim, loadMap, loadSim, makeClerk, saveSim } from '../src/sim/state.js';
import { walk } from '../src/sim/body.js';
import { solidsNow } from '../src/sim/layout.js';
import { fact } from '../src/sim/emit.js';
import { createDemo } from '../src/dev/demo.js';

test('every store is complete and every place can be reached', () => {
  for (const id of MAP_IDS) {
    const L = getLayout(id), from = L.spawns[0];
    assert.ok(L.spawns.length >= 4, id);
    if (id === 'break-room') continue;
    assert.ok(L.racks.length >= 6 && L.racks.length <= 16 && L.tills.length && L.doors.length === L.teams, id);
    for (const r of L.racks) assert.ok(r.stands.some((s) => gridPath(L, from, s)), `${id} rack ${r.i}`);
    for (const t of L.tills) {
      assert.ok(gridPath(L, from, t.clerk), `${id} till ${t.i}`);
      assert.ok(t.queue.length >= 4 && gridPath(L, from, t.queue[0]), `${id} queue ${t.i}`);
    }
    for (const s of [...L.doors, ...L.mops, ...L.carts, ...L.delivery, ...L.office]) assert.ok(gridPath(L, from, s), id + JSON.stringify(s));
  }
});

test('the biggest legal frame fits into a snapshot', () => {
  const S = createSim(3), r = (a, b) => S.rng.range(a, b), n = (k) => S.rng.int(0, k);
  for (let i = 0; i < 8; i++) S.clerks.push(Object.assign(makeClerk(i, 's' + i), { hold: { k: THING.BOX, a: 9 }, x: r(0, 30), z: r(0, 18), fx: n(1023) }));
  loadMap(S, 'big-box');
  S.clerks.forEach((c) => (c.hold = { k: THING.BOX, a: 9 }));
  S.npcs = Array.from({ length: 25 }, (_, id) => ({ id, kind: n(11), x: r(0, 30), z: r(0, 18), y: 0, yaw: 1, st: n(15), mood: n(7), want: n(9), ask: true, bag: n(7) }));
  S.items = Array.from({ length: 48 }, (_, id) => ({ id, t: id % 3 ? n(10) : THING.BOX, a: n(10), x: r(0, 30), z: r(0, 18), y: r(0, 3), r: 1, fly: true }));
  S.carts.forEach((c) => (c.load = [1, 2, 3, 20, 21, 22]));
  S.spills = Array.from({ length: 14 }, (_, id) => ({ id, k: n(6), x: r(0, 30), z: r(0, 18), r: 0.6 }));
  S.point = { who: 1, x: 3, z: 3, p: 0.5 };
  const text = encodeFrame(S, 1);
  assert.ok(text.length < 1250, 'frame ' + text.length); // net.js allows 1700 for everything
  const f = decodeFrame(text);
  assert.equal(f.clerks.length, 8);
  for (const [i, c] of f.clerks.entries()) {
    assert.ok(Math.abs(c.x - S.clerks[i].x) < 0.011 && Math.abs(c.z - S.clerks[i].z) < 0.011);
    assert.deepEqual(c.hold, S.clerks[i].hold);
  }
  assert.deepEqual(f.racks.map((k) => k.slots), S.racks.map((k) => k.slots));
  assert.equal(decodeFrame('%%%broken'), null);
});

test('a saved world comes back, damaged ones become a fresh Break Room', () => {
  for (const id of MAP_IDS) {
    const S = createSim(9);
    for (let i = 0; i < 8; i++) S.clerks.push(makeClerk(i, 'seat-000000000' + i));
    loadMap(S, id);
    const text = JSON.stringify(saveSim(S)), T = loadSim(JSON.parse(text));
    assert.ok(text.length < 4000, `${id} ${text.length}`);
    assert.equal(T.layout.id, id);
    assert.deepEqual(T.racks.map((r) => r.slots), S.racks.map((r) => r.slots));
  }
  for (const bad of [null, {}, { v: 1 }, { v: 1, clerks: 'x' }]) assert.equal(loadSim(bad).layout.id, 'break-room');
});

test('nobody walks through walls or shelves', () => {
  for (const id of MAP_IDS) {
    const S = createSim(4);
    loadMap(S, id);
    const solids = solidsNow(S.layout, S), b = { ...S.layout.spawns[0], vx: 0, vz: 0, yaw: 0 };
    for (let k = 0; k < 3000; k++) {
      const a = Math.floor(k / 40) * 2.4;
      walk(b, Math.sin(a), Math.cos(a), 1 / 30, { solids });
      for (const s of solids) assert.ok(!(b.x > s.x0 + 0.02 && b.x < s.x1 - 0.02 && b.z > s.z0 + 0.02 && b.z < s.z1 - 0.02), `${id} inside ${s.kind}`);
    }
  }
});

test('tables agree with each other', () => {
  assert.equal(GOODS.length, 11);
  assert.ok(isGood(0) && !isGood(THING.BOX));
  for (const m of Object.values(MAPS)) for (const g of m.goods) assert.ok(GOODS.some((x) => (x.id ?? x) === g), g);
  for (const a of AWARDS) assert.ok(STATS.includes(a.stat), a.id);
  for (const d of DAYS) assert.ok(MAPS[d.map], d.map);
  assert.equal(new Set(UPGRADES.map((u) => u.id)).size, UPGRADES.length);
  assert.ok(Object.values(LINES).every((l) => l.pri > 0 && l.text.length));
  assert.equal(APRONS.length, 8);
  assert.equal(CLERK_COLORS.length, 8);
  for (let n = 1; n <= 8; n++) for (const mode of ['team', 'rival', 'month']) for (const helpers of ['auto', 'none', '1', '2', '3']) assert.ok(crewSize({ mode, helpers }, n) >= n || mode === 'rival', `${mode} ${helpers} ${n}`);
  for (const r of getLayout('corner-shop').racks) for (let k = 0; k < 10; k++) assert.ok(Number.isFinite(slotSpot(r, k).x));
  assert.throws(() => fact(createSim(1), 'nonsense'));
  assert.ok(Object.keys(FACTS).length > 50);
});

test('the puppet show runs on every map and only uses known facts', () => {
  for (const map of MAP_IDS) {
    const demo = createDemo({ map, clerks: 8 });
    demo.model.on('*', (data, late, name) => assert.ok(name in FACTS, name));
    for (let i = 0; i < 240; i++) demo.update(1 / 20);
    assert.equal(demo.model.clerks.size, 8);
    assert.equal(demo.model.racks.length, getLayout(map).racks.length);
  }
});

test('skeleton: a clerk restocks a shelf and a till sells', async () => {
  const { press, stepWorld } = await import('../src/sim/world.js');
  const { startScan } = await import('../src/sim/api.js');
  const { TARGET, PHASE } = await import('../src/protocol.js');
  const { lobby } = await import('../src/data/lobby.js');
  const { startLife } = await import('../src/life/index.js');
  const S = createSim(2), ctx = { time: 0, seats: [], isHost: true, broadcast() {}, seat: () => null };
  S.lobby = lobby.init(ctx);
  startLife(S, ctx);
  S.clerks.push(makeClerk(0, 'a'));
  loadMap(S, 'corner-shop', { stock: 2 });
  S.round.phase = PHASE.OPEN;
  const c = S.clerks[0], step = (n) => { for (let i = 0; i < n; i++) stepWorld(S, 1 / 30, { ...ctx, time: (S.t += 33) }); };
  Object.assign(c, { x: S.layout.pallets[0].x, z: S.layout.pallets[0].z + 0.9 }); // hands reach 1.15 m
  assert.ok(press(S, c, 'grab', [c.x, c.z, 0, TARGET.PALLET, 0], ctx));
  const good = c.hold.a, rack = S.layout.racks.findIndex((r) => r.good === good);
  Object.assign(c, S.layout.racks[rack].stands[0]);
  assert.ok(press(S, c, 'place', [c.x, c.z, 0, TARGET.SLOT, rack], ctx));
  assert.equal(S.racks[rack].slots.filter((s) => s === good + 1).length, 7);
  const shopper = { id: 5, kind: 0, x: 4, y: 0, z: 7, yaw: 0, vx: 0, vz: 0, st: 0, stT: 0, mood: 5, want: 0, ask: false, bag: 2 };
  S.npcs.push(shopper);
  startScan(S, S.tills[0], shopper, [1, 2]);
  Object.assign(c, { ...S.layout.tills[0].clerk, hold: null });
  step(100);
  assert.equal(S.tills[0].npc, -1);
  assert.equal(S.out.filter(([n]) => n === 'scan').length, 2);
});
