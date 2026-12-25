// The furniture: shelves that fall, tills, carts, big objects, mops, pallets.
import test from 'node:test';
import assert from 'node:assert/strict';
import { npc, store } from './core-kit.mjs';
import { CS, HOLD, NS, PHASE, TARGET, isFree } from '../src/protocol.js';
import { GOOD, THING, WET } from '../src/data/goods.js';
import { TUNE } from '../src/data/tune.js';
import { addBig, addItem, addSpill, isDown, pushRack, startScan } from '../src/sim/api.js';
import { bestTarget, throwSpot } from '../src/sim/target.js';
import { MAP_IDS } from '../src/data/maps.js';
import { getLayout } from '../src/sim/layout.js';

const until = (w, s, fn) => { let t = 0; w.run(s, () => ((t += 1 / 30), fn())); return t; };

test('one shove leans on a shelf, a second one at a run fells it, away from the push', () => {
  const w = store({ clerks: 2 }), { S } = w, [a, b] = S.clerks, spot = S.layout.racks[0];
  w.put(a, spot.x, spot.z + 1.6, spot);
  w.put(b, 15, 8);
  w.press(a, 'shove');
  w.run(0.25);
  assert.ok(S.racks[0].push > 20 && S.racks[0].push < 40, `meter ${S.racks[0].push}`);
  assert.ok(Math.abs(S.racks[0].tilt) > 1, 'you can see it lean');
  w.run(2);
  assert.equal(S.racks[0].tilt, 0, 'and it settles again');
  w.put(a, 15, 6.5);
  for (let k = 0; k < 3; k++) pushRack(S, 0, 40, -1, 0);
  w.run(0.3);
  assert.equal(w.seen('creak').length, 1);
  assert.ok(!isDown(S, 0), 'creaks first');
  w.run(1);
  assert.ok(isDown(S, 0));
  assert.equal(S.racks[0].tilt, -90, 'away from the push');
  const fell = w.seen('timber')[0];
  assert.deepEqual([fell.rack, fell.by, fell.n], [0, 0, 1]);
  assert.ok(S.items.filter((i) => i.t < 11).length + w.seen('break').length >= 5, 'goods all over the floor');
});

test('a single shove never fells a shelf, not even from a run, on any map', () => {
  for (const map of MAP_IDS) {
    const w = store({ clerks: 1, map }), { S } = w, c = S.clerks[0];
    for (const spot of S.layout.racks.filter((r) => r.kind === 'shelf')) {
      const s = spot.stands[0];
      w.put(c, s.x, s.z, spot);
      c.vx = Math.sin(c.yaw) * 5, c.vz = Math.cos(c.yaw) * 5;
      w.press(c, 'shove');
      w.run(0.9);
    }
    assert.equal(w.seen('timber').length, 0, map);
  }
});

test('dominoes: a cart at a run takes three shelves in a row, whoever stands in front is flat', () => {
  // The big store has four shelves next to each other, axis z.
  const w = store({ clerks: 2, map: 'big-box' }), { S } = w, [a, b] = S.clerks, row = S.layout.racks.filter((r) => r.kind === 'shelf' && r.axis === 'z').slice(0, 4);
  assert.ok(row.length === 4 && row[1].x - row[0].x < 4, JSON.stringify(row.map((r) => [r.x, r.z])));
  w.put(b, row[0].x + 1.4, row[0].z);
  pushRack(S, row[0].i, 160, 1, 0);
  w.run(4);
  const fell = w.seen('timber');
  assert.ok(fell.length >= 2 && fell.length <= 4, `${fell.length} fell`);
  assert.deepEqual(fell.map((f) => f.n), fell.map((_, k) => k + 1));
  assert.ok(w.seen('hit').some((h) => h.how === 'shelf' && h.who === 1 && h.down === 1));
  w.put(a, 2, 14);
});

test('chain energy: 160 fells three, 100 to 124 fells one', () => {
  const chain = (push) => {
    const w = store({ clerks: 1, map: 'corner-shop', stock: 0 }), { S } = w;
    const L = S.layout, a = L.racks[2], b = L.racks[0]; // 3333 below 1111, gap 2 m
    assert.ok(a.z > b.z);
    pushRack(S, a.i, push, -1, 0);
    w.run(4);
    return w.seen('timber').length;
  };
  assert.equal(chain(110), 1);
  assert.equal(chain(160), 2);
});

test('heave: 3.0 s alone, 1.2 s with two, 0.7 s with three, faster for the handy one', () => {
  for (const [n, apron, want] of [[1, 'cashier', 3], [2, 'cashier', 1.2], [3, 'cashier', 0.7], [1, 'handy', 1.2]]) {
    const w = store({ clerks: 3, aprons: [apron, apron, apron], stock: 0 }), { S } = w, spot = S.layout.racks[0];
    pushRack(S, 0, 120, 1, -1);
    w.run(1.5);
    assert.ok(isDown(S, 0));
    S.clerks.forEach((c, k) => (k < n ? w.put(c, spot.x - 1 + k, spot.z + 2.75, spot) : w.put(c, 15, 11.5)));
    assert.equal(bestTarget(S, S.clerks[0], S.layout).kind, 'heave');
    const t = until(w, 5, () => S.racks[0].rise > 0);
    assert.ok(Math.abs(t - want) < 0.2, `${n} ${apron}: ${t}`);
    w.run(0.5);
    assert.equal(S.racks[0].tilt, 0);
    assert.equal(w.seen('heaved')[0].by.length, n);
  }
});

test('the till: 1.5 s per item alone, 0.75 s with a tap on the line, never under 0.5 s', () => {
  const w = store({ clerks: 1, aprons: ['stocker'] }), { S } = w, c = S.clerks[0], t = S.tills[0], spot = S.layout.tills[0], n = npc(S, 0, spot.head.x, spot.head.z, { st: NS.PAY });
  w.put(c, spot.clerk.x, spot.clerk.z);
  startScan(S, t, n, [1, 2, 3]);
  let time = until(w, 9, () => t.left === 2);
  assert.ok(Math.abs(time - 1.5) < 0.1, `${time}`);
  assert.equal(bestTarget(S, c, S.layout).kind, 'scan');
  time = until(w, 9, () => t.p >= 0.5 && w.press(c, 'scan', 0, t.n, 2));
  assert.ok(Math.abs(time - 0.75) < 0.1, `${time}`);
  assert.equal(w.seen('scan').at(-1).q, 2);
  assert.equal(w.press(c, 'scan', 0, t.n, 2), false, 'too soon');
  w.run(0.35);
  assert.equal(w.press(c, 'scan', 0, t.n, 2), false, 'still too soon');
  assert.equal(t.left, 1);
  assert.equal(w.press(c, 'scan', 0, (t.n + 3) & 7, 2), false, 'some other item');
});

test('forgot something: the belt waits, a thrown one goes straight onto it', () => {
  const w = store({ clerks: 2, stock: 0 }), { S } = w, [c, d] = S.clerks, t = S.tills[1], spot = S.layout.tills[1], n = npc(S, 0, spot.head.x, spot.head.z, { st: NS.PAY });
  w.put(c, spot.clerk.x, spot.clerk.z);
  startScan(S, t, n, [1], GOOD.cheese);
  w.run(2);
  assert.equal(t.need, GOOD.cheese + 1);
  assert.equal(w.seen('forgot').length, 1);
  w.put(d, spot.clerk.x + 6, spot.clerk.z, spot.clerk);
  d.hold = { k: GOOD.cheese, a: 0 };
  const s = throwSpot(S, d, S.layout, d.yaw, 0.5);
  assert.ok(s.ok, 'the ring snaps to the till or the cashier');
  w.press(d, 'throw', 0.5);
  w.run(1.2);
  assert.equal(t.need, 0, JSON.stringify(w.facts));
  assert.equal(t.left, 1);
  assert.equal(w.seen('give').at(-1).by, 1);
});

test('mop: 2.2 s, faster when moving, five seconds of wet floor', () => {
  const w = store({ clerks: 1 }), { S } = w, c = S.clerks[0];
  addSpill(S, 0, 8, 6.5, -1);
  S.spills[0].r = 0.7;
  w.put(c, 7.4, 6.5, { x: 9, z: 6.5 });
  c.hold = { k: THING.MOP, a: 0 };
  let k = 0;
  const t = until(w, 6, () => (w.walk(c, Math.sin(k++ / 5) * 0.7, 0), w.seen('mopped').length));
  assert.ok(t > 0.9 && t < 2.6, `${t}`);
  assert.deepEqual(S.spills.map((s) => s.k), [WET]);
  w.run(5.2);
  assert.equal(S.spills.length, 0);
});

test('pallets fill up again with whatever is short, only while the store is open or on a break', () => {
  const w = store({ clerks: 1, stock: 8 }), { S } = w, short = S.layout.racks[2];
  S.racks[2].slots.fill(0);
  for (const p of S.pallets) p.stack = [];
  w.run(11 / (S.pallets.length / 4));
  assert.ok(S.pallets.some((p) => p.stack.includes(short.good)));
  for (const p of S.pallets) p.stack = [];
  S.round.phase = PHASE.CLOSING;
  w.run(12);
  assert.ok(S.pallets.every((p) => !p.stack.length));
  S.round.phase = PHASE.OPEN;
  w.run(200);
  assert.ok(S.pallets.every((p) => p.stack.length === TUNE.pallet.stack));
});

test('a cart: push, load, ride, launch into a shelf', () => {
  const w = store({ clerks: 2 }), { S } = w, [a, b] = S.clerks, k = S.carts[0];
  w.put(a, k.x, k.z + 0.85, k);
  k.yaw = Math.PI;
  let t = bestTarget(S, a, S.layout);
  assert.deepEqual([t.kind, t.k, t.i], ['cart', TARGET.CART, k.id], JSON.stringify(t));
  assert.ok(w.press(a, 'grab', t.k, t.i));
  assert.equal(a.hold.k, HOLD.CART);
  w.put(b, 15, 8.5);
  w.walk(a, -1, 0);
  w.run(1.5);
  assert.ok(Math.hypot(k.x - a.x, k.z - a.z) > 0.8 && Math.hypot(k.x - a.x, k.z - a.z) < 1.1);
  assert.ok(a.x < 13, `${a.x}`);
  w.walk(a, 0, 0);
  w.run(0.5);
  // Load a box, hop in, get out again.
  w.put(b, k.x, k.z - 1, k);
  b.hold = { k: THING.BOX, a: 2, n: 5 };
  t = bestTarget(S, b, S.layout);
  assert.equal(t.k, TARGET.CARTLOAD);
  assert.ok(w.press(b, 'place', t.k, t.i));
  assert.deepEqual(k.load, [18]);
  assert.ok(w.press(b, 'grab', TARGET.CARTLOAD, k.id));
  assert.equal(b.hold.n, 5);
  b.hold = null;
  assert.ok(w.press(b, 'grab', TARGET.CART, -1 - k.id));
  assert.equal(b.st, CS.RIDE);
  assert.equal(k.rider, 1);
  // Launch
  k.load = [1, 1, 18], k.units = [1, 1, 5];
  const spot = S.layout.racks[4];
  w.put(a, spot.x, spot.z + 3.2, spot);
  w.run(0.1);
  assert.ok(w.press(a, 'shove'));
  assert.equal(k.by, -1);
  w.run(2.5);
  assert.equal(w.seen('crash').length, 1, JSON.stringify(w.facts.map((f) => f[0])));
  assert.equal(k.load.length, 0);
  assert.ok(w.seen('timber').length >= 1, 'the shelf goes over');
  assert.ok(isFree(b.st) || b.st === CS.DOWN);
  assert.equal(k.rider, -1);
});

test('big objects: two carry at 3.4 m/s, one drags, two bumps and it is down', () => {
  const w = store({ clerks: 2 }), { S } = w, [a, b] = S.clerks, big = addBig(S, 0, 5, 7, { x: 12, z: 7 });
  const speed = () => { const x = big.x; w.run(1); return big.x - x; };
  w.put(a, 4, 7, big);
  let t = bestTarget(S, a, S.layout);
  assert.deepEqual([t.kind, t.k], ['big', TARGET.BIG]);
  assert.ok(w.press(a, 'grab', t.k, t.i));
  assert.equal(a.st, CS.BIG);
  w.walk(a, 1, 0);
  w.run(0.5);
  assert.ok(Math.abs(speed() - TUNE.big.one) < 0.2);
  w.put(b, big.x + 1.1, big.z, big);
  assert.ok(w.press(b, 'grab', TARGET.BIG, big.id));
  w.walk(b, 1, 0);
  w.run(0.5);
  const v = speed();
  assert.ok(Math.abs(v - TUNE.big.two) < 0.3, `${v}`);
  w.run(4);
  assert.ok(w.seen('lean').length >= 1);
  assert.ok(w.press(a, 'place'));
  assert.equal(a.st, CS.WALK);
  assert.equal(a.hold, null);
});

test('nothing is made or lost in 2000 random presses', () => {
  const w = store({ clerks: 6, phase: PHASE.CLOSING, aprons: ['stocker', 'pitcher', 'runner', 'bouncer', 'handy', 'janitor'] }), { S } = w;
  const names = ['grab', 'grab', 'place', 'throw', 'shove', 'slap', 'lift', 'drop', 'mash', 'grab'];
  let presses = 0, before = w.units(), broken = 0, burnt = 0;
  while (presses < 2000) {
    for (const c of S.clerks) {
      if (S.rng.chance(0.3)) w.walk(c, S.rng.range(-1, 1), S.rng.range(-1, 1), S.rng.int(0, 3));
      if (S.rng.chance(0.25)) {
        const t = bestTarget(S, c, S.layout), wild = S.rng.chance(0.2);
        w.press(c, S.rng.pick(names), wild ? S.rng.int(-1, 13) : t.k, wild ? S.rng.int(-1, 20) : t.i);
        presses++;
      }
    }
    if (S.items.length > 40) {
      const k = S.items.findIndex((i) => i.t < 11 && !i.fly);
      if (k >= 0) S.items.splice(k, 1), burnt++;
    }
    w.run(1 / 30);
    for (const c of S.clerks) assert.ok(c.x > 0 && c.x < S.layout.w && c.z > 0 && c.z < S.layout.d && Number.isFinite(c.y), `clerk ${c.id} at ${c.x} ${c.z}`);
  }
  broken = w.seen('break').length;
  assert.equal(w.units(), before - broken - burnt, `broken ${broken}, taken out ${burnt}`);
  const n = (f) => w.seen(f).length;
  assert.ok(n('place') > 10 && n('throw') > 40 && n('take') > 90, `${n('place')} ${n('throw')} ${n('take')} ${n('yeet')} ${n('hit')} ${n('timber')}`);
});

test('damaged and hostile presses do nothing bad', () => {
  const w = store({ clerks: 2 }), { S } = w, c = S.clerks[0];
  const junk = [NaN, Infinity, -1, 1e9, null, undefined, 'x', {}, [], 4.5];
  for (const name of ['grab', 'place', 'throw', 'lift', 'shove', 'slap', 'drop', 'scan', 'mash', 'call', 'emote', 'nonsense'])
    for (const a of junk) for (const b of junk) {
      w.press(c, name, a, b, a);
      S.inputs[0] = { m: [0, 0], y: 0, b: 3 };
      w.run(1 / 30);
    }
  assert.ok(Number.isFinite(c.x) && Number.isFinite(c.z) && Number.isFinite(c.yaw));
  assert.ok(S.items.every((i) => Number.isFinite(i.x + i.y + i.z)), JSON.stringify(S.items));
});

test('gate, ice and waves', () => {
  const g = store({ clerks: 1, map: 'main-street' }), gate = getLayout('main-street').gates[0];
  if (gate) {
    const c = g.S.clerks[0], x = (gate.x0 + gate.x1) / 2, z = (gate.z0 + gate.z1) / 2;
    g.S.env.gate = false;
    g.put(c, x, z + 1.5);
    g.walk(c, 0, -1);
    g.run(1.5);
    assert.ok(c.z > z + 0.5, 'closed');
  }
  for (const map of MAP_IDS) {
    const L = getLayout(map);
    if (L.twist !== 'waves') continue;
    const w = store({ clerks: 2, map }), { S } = w, [a, b] = S.clerks;
    S.env.deck = 0.9;
    const x = a.x;
    addItem(S, { t: GOOD.cereal, x: 10, z: S.layout.spawns[0].z });
    w.walk(b, 0, 0, 1);
    w.run(1);
    assert.ok(a.x > x + 0.8, `slides: ${a.x - x}`);
    assert.ok(S.items.some((i) => i.fly), 'goods slide');
  }
});
