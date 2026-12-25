// Hands: picking up, putting down, throwing, catching, breaking, handing over.
import test from 'node:test';
import assert from 'node:assert/strict';
import { npc, store } from './core-kit.mjs';
import { CS, HOLD, PHASE, TARGET, TWO_BOXES } from '../src/protocol.js';
import { GOOD, THING } from '../src/data/goods.js';
import { addItem } from '../src/sim/api.js';
import { bestTarget } from '../src/sim/target.js';
import { modOf } from '../src/sim/state.js';

const rackOf = (S, good) => S.layout.racks.find((r) => r.good === good);

test('walk to a pallet, take a box, put it on its shelf', () => {
  const w = store({ stock: 3 }), { S } = w, c = S.clerks[0], p = S.layout.pallets[0];
  w.put(c, p.x, p.z + 1, p);
  let t = bestTarget(S, c, S.layout);
  assert.deepEqual([t.kind, t.k], ['take', TARGET.PALLET]);
  assert.ok(w.press(c, 'grab', t.k, t.i));
  assert.equal(c.hold.k, THING.BOX);
  const good = c.hold.a, spot = rackOf(S, good);
  // Its own shelf is far away: a tap would put the box back on the pallet, it never teleports.
  t = bestTarget(S, c, S.layout);
  assert.deepEqual([t.kind, t.k], ['place', TARGET.PALLET]);
  w.put(c, spot.stands[0].x, spot.stands[0].z, spot);
  t = bestTarget(S, c, S.layout);
  assert.deepEqual([t.kind, t.k, t.i], ['place', TARGET.SLOT, spot.i]);
  assert.ok(w.press(c, 'place', t.k, t.i));
  assert.equal(S.racks[spot.i].slots.filter((s) => s === good + 1).length, 8);
  assert.equal(c.hold, null);
  assert.equal(w.seen('place')[0].ok, 1);
  assert.equal(w.seen('place')[0].n, 5);
});

test('a box that does not fit stays in the hands with the rest', () => {
  const w = store({ stock: 8 }), { S } = w, c = S.clerks[0], spot = S.layout.racks[0];
  w.put(c, spot.stands[0].x, spot.stands[0].z, spot);
  c.hold = { k: THING.BOX, a: spot.good, n: 5 };
  assert.ok(w.press(c, 'place', TARGET.SLOT, spot.i));
  assert.deepEqual(c.hold, { k: THING.BOX, a: spot.good, n: 3 });
  // Full shelf: a second tap puts the box on the floor.
  assert.ok(w.press(c, 'place', TARGET.SLOT, spot.i));
  assert.equal(c.hold, null);
  w.run(1);
  assert.equal(S.items.find((i) => i.t === THING.BOX).n, 3);
});

test('the wrong shelf asks first', () => {
  const w = store({ stock: 3 }), { S } = w, c = S.clerks[0], spot = S.layout.racks[0], other = (spot.good + 1) % 8;
  w.put(c, spot.stands[0].x, spot.stands[0].z, spot);
  c.hold = { k: other, a: 0 };
  assert.equal(bestTarget(S, c, S.layout).kind, 'wrong');
  c.yaw += Math.PI; // looking away: just put it down
  assert.equal(bestTarget(S, c, S.layout).kind, 'drop');
  c.yaw += Math.PI;
  assert.ok(w.press(c, 'place', TARGET.SLOT, spot.i));
  assert.equal(w.seen('place')[0].ok, 0);
  // And out again: the wrong one is taken first.
  assert.ok(w.press(c, 'grab', TARGET.SLOT, spot.i));
  assert.equal(c.hold.k, other);
});

test('stocker: a second box on top, one leaves at a time', () => {
  const w = store({ aprons: ['stocker'], stock: 0 }), { S } = w, c = S.clerks[0], p = S.layout.pallets[0];
  w.put(c, p.x, p.z + 1, p);
  S.pallets[0].stack = [2, 2, 2];
  assert.ok(w.press(c, 'grab', TARGET.PALLET, 0));
  assert.ok(w.press(c, 'grab', TARGET.PALLET, 0));
  assert.equal(c.hold.a, 2 | TWO_BOXES);
  assert.equal(c.hold.n, 10);
  assert.equal(w.press(c, 'grab', TARGET.PALLET, 0), false);
  w.put(c, 8, 8);
  c.yaw = Math.PI;
  assert.ok(w.press(c, 'throw', 0.5));
  assert.deepEqual(c.hold, { k: THING.BOX, a: 2, n: 5 });
  w.run(2);
  assert.equal(w.units(2), 5 + 5 + 5 - w.seen('break').length);
});

test('a box thrown at its own shelf goes in: SLAM DUNK', () => {
  const w = store({ stock: 2 }), { S } = w, c = S.clerks[0];
  for (const spot of S.layout.racks.filter((r) => r.kind === 'shelf')) {
    w.clear();
    S.items.length = 0;
    S.racks[spot.i].slots.fill(0);
    const z = spot.z + spot.d / 2 + 0.9, x = spot.x + 3.2;
    w.put(c, x, z, { x: spot.x + 0.8, z: spot.z });
    c.hold = { k: THING.BOX, a: spot.good, n: 5 };
    c.st = CS.WALK;
    assert.ok(w.press(c, 'throw', 0.25));
    w.run(1.5);
    assert.equal(S.racks[spot.i].slots.filter(Boolean).length, 5, `shelf ${spot.i}: ${JSON.stringify(w.facts)}`);
    assert.equal(w.seen('swish')[0].n, 5);
    assert.equal(w.seen('burst').length, 0);
  }
});

test('goods thrown over a shelf land on their own shelf behind it', () => {
  const w = store({ stock: 0 }), { S } = w, c = S.clerks[0], spot = S.layout.racks[2];
  let ok = 0;
  for (let k = 0; k < 12; k++) {
    S.racks[spot.i].slots.fill(0);
    S.items.length = 0;
    w.put(c, spot.x - 1.5 + k * 0.25, spot.z + 5, spot);
    c.hold = { k: spot.good, a: 0 };
    w.press(c, 'throw', 0.35);
    w.run(1.4);
    ok += S.racks[spot.i].slots.filter(Boolean).length;
  }
  assert.ok(ok >= 11, `${ok} of 12`);
});

test('a box that misses bursts into five loose goods, nothing is lost', () => {
  const w = store({ stock: 0, clerks: 1 }), { S } = w, c = S.clerks[0];
  for (const good of [GOOD.cereal, GOOD.milk]) {
    S.items.length = 0;
    w.clear();
    w.put(c, 11, 8);
    c.yaw = -Math.PI / 2;
    const before = w.units(good);
    c.hold = { k: THING.BOX, a: good, n: 5 };
    w.press(c, 'throw', 1);
    w.run(4);
    assert.equal(w.seen('burst').length, 1);
    const broken = w.seen('break').length;
    assert.equal(w.units(good) - before, 5 - broken);
    if (good === GOOD.cereal) assert.equal(broken, 0);
    assert.ok(S.items.every((i) => !i.fly), 'everything comes to rest');
  }
});

test('breakables break on the floor, survive a catch, and passes count', () => {
  const w = store({ stock: 0, clerks: 3 }), { S } = w, [a, b, d] = S.clerks;
  w.put(a, 6, 8.5, { x: 12, z: 8.5 });
  w.put(b, 12, 8.5, a);
  w.put(d, 6, 8.5 + 3, a);
  w.put(d, 16, 1.5);
  a.hold = { k: GOOD.eggs, a: 0 };
  w.press(a, 'throw', 0.5);
  w.run(1.2);
  assert.deepEqual([b.hold?.k, a.hold], [GOOD.eggs, null], JSON.stringify(w.facts));
  w.press(b, 'throw', 0.5);
  w.run(1.2);
  assert.equal(a.hold?.k, GOOD.eggs);
  assert.deepEqual(w.seen('catch').map((f) => f.n), [1, 2]);
  w.put(b, 16, 9.5);
  a.yaw = Math.PI / 2;
  w.press(a, 'throw', 0.6);
  w.run(2);
  assert.equal(w.seen('break').length, 1);
  assert.equal(S.spills.length, 1);
  assert.equal(S.spills[0].by, 0);
});

test('a thrown box is caught, or knocks over whoever is not ready for it', () => {
  const w = store({ stock: 0, clerks: 2 }), { S } = w, [a, b] = S.clerks;
  w.put(a, 6, 8.5, { x: 11, z: 8.5 });
  w.put(b, 10.5, 8.5, a);
  a.hold = { k: THING.BOX, a: 1, n: 5 };
  w.press(a, 'throw', 0.5);
  w.run(1);
  assert.equal(b.hold?.k, THING.BOX);
  assert.equal(b.hold.n, 5);
  a.hold = { k: THING.BOX, a: 1, n: 5 };
  w.press(a, 'throw', 0.6);
  w.run(0.9);
  assert.ok(w.seen('hit').some((h) => h.who === 1 && h.down === 1), JSON.stringify(w.seen('hit')));
  assert.equal(b.hold, null, 'and drops the first one');
});

test('handing over: tap in front of a colleague with empty hands', () => {
  const w = store({ clerks: 2 }), { S } = w, [a, b] = S.clerks;
  w.put(a, 8, 9, { x: 9, z: 9 });
  w.put(b, 9, 9, a);
  a.hold = { k: GOOD.cheese, a: 0 };
  const t = bestTarget(S, a, S.layout);
  assert.deepEqual([t.kind, t.k, t.i], ['give', TARGET.CLERK, 1]);
  assert.ok(w.press(a, 'place', t.k, t.i));
  assert.deepEqual([a.hold, b.hold.k], [null, GOOD.cheese]);
});

test('fish jumps out after three seconds, cheese rolls, soda goes mad, melons bowl', () => {
  const w = store({ clerks: 2, stock: 0 }), { S } = w, [a, b] = S.clerks;
  w.put(a, 8, 9);
  addItem(S, { t: GOOD.fish, x: 8.4, z: 9 });
  assert.ok(w.press(a, 'grab', TARGET.ITEM, S.items.at(-1).id));
  w.run(2.8);
  assert.equal(a.hold?.k, GOOD.fish);
  w.run(0.5);
  assert.equal(a.hold, null);
  w.run(2);
  S.items.length = 0;
  const throwAway = (good, wind) => {
    w.put(a, 12.5, 8.6);
    a.yaw = -Math.PI / 2;
    a.hold = { k: good, a: 0 };
    w.press(a, 'throw', wind);
    w.run(5);
    const it = S.items.find((i) => i.t === good);
    return it ? 12.5 - it.x : null;
  };
  w.put(b, 16.5, 2);
  const chips = throwAway(GOOD.chips, 0.2), cheese = throwAway(GOOD.cheese, 0.2);
  assert.ok(cheese > chips + 1.2, `cheese ${cheese} chips ${chips}`);
  w.clear();
  w.put(a, 15, 6.5);
  a.yaw = -Math.PI / 2;
  a.hold = { k: GOOD.soda, a: 0 };
  w.press(a, 'throw', 0.6);
  w.run(4);
  assert.ok(w.seen('thud').some((t) => t.rocket), 'soda takes off');
  // A melon knocks down two people in a row.
  w.clear();
  S.items.length = 0;
  w.put(a, 12.5, 8.6);
  a.yaw = -Math.PI / 2;
  w.put(b, 7.4, 8.6);
  b.hold = { k: THING.MOP, a: 0 };
  a.hold = { k: GOOD.melon, a: 0 };
  w.press(a, 'throw', 0.35);
  w.run(2);
  assert.ok(w.seen('hit').some((h) => h.who === 1 && h.down === 1), JSON.stringify(w.facts));
});

test('nobody moves and nothing is pressed while the shift card is up', () => {
  const w = store({ phase: PHASE.CARD, clerks: 1 }), { S } = w, c = S.clerks[0], x = c.x;
  w.walk(c, 1, 0);
  w.run(1);
  assert.equal(c.x, x);
  assert.equal(w.press(c, 'shove'), false);
  S.round.phase = PHASE.OPEN;
  w.run(1);
  assert.ok(c.x > x + 2);
});

test('jumbo boxes hold seven, a pitcher throws farther', () => {
  const w = store({ clerks: 1, stock: 0 }), { S } = w, c = S.clerks[0], p = S.layout.pallets[0];
  S.round.upgrades[0] = ['jumbo'];
  w.put(c, p.x, p.z + 1, p);
  w.press(c, 'grab', TARGET.PALLET, 0);
  assert.equal(c.hold.n, 7);
  assert.equal(modOf(S, c).scan, 1.1);
});

test('people: a shopper gets what the bubble shows only from giveNpc of life', () => {
  const w = store({ clerks: 1 }), { S } = w, c = S.clerks[0], n = npc(S, 0, 9.6, 9, { want: GOOD.milk + 1, ask: true });
  w.put(c, 8.6, 9, n);
  c.hold = { k: GOOD.milk, a: 0 };
  const t = bestTarget(S, c, S.layout);
  assert.deepEqual([t.kind, t.k, t.i], ['give', TARGET.NPC, n.id]);
  assert.equal(HOLD.NPC, 25);
});
