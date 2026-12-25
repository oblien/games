// The rules of Turf Rumble, one by one, straight on the simulation. No room, no netcode. OWNER: core.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, stepWorld, boost, addBale, choose, report, ram, hold, packSize, chargesMax, honk, live } from '../src/sim/world.js';
import { RULES } from '../src/sim/rules/index.js';
import { MOWERS, ITEMS, PICKS, AWARDS, BOTS, SKILLS, BALE_GOLD, BALE_GRASS, indexOf } from '../src/content.js';
import { useItem, molehill, third, items } from '../src/sim/items.js';
import { wakeGoose, theGoose } from '../src/sim/goose.js';
import { plantGold } from '../src/sim/gold.js';
import { awardsFor, results } from '../src/sim/awards.js';
import { skillOf, fair } from '../src/sim/bots.js';
import { distAt } from '../src/sim/arenas.js';
import { hopHeight } from '../src/sim/drive.js';
import { GOLDEN, WILD } from '../src/sim/lawn.js';
import { BOOST, COMBO, GOOSE, LOOP, PACK, PICK_AT, RAM, RUMBLE, TURF } from '../src/tune.js';
import { F } from '../src/protocol.js';

const DT = 1 / 30, kind = (id) => indexOf(MOWERS, id), item = (id) => indexOf(ITEMS, id) + 1;
/** A world where every mower stands still until the test moves it. types: ids in MOWERS */
function world(types = ['faithful', 'faithful'], { arena = 'acre', size = 's', mode = 'rumble', len = 180, t = 0, seed = 3, seats = true } = {}) {
  const slots = types.map((type, i) => ({ seat: seats ? 'p' + i : null, name: 'P' + i, color: i, team: 0, look: [0, kind(type), 0, 0, 0, 0, 0], bot: seats ? '' : BOTS[i].id, revenge: -1 }));
  const w = createWorld({ id: 1, mode, rules: RULES[mode], arena, size, seed, slots, opts: {}, len, t });
  w.bubbles.fill(0);
  if (w.m.bubbleAt) w.m.bubbleAt.fill(1e9);
  w.seen = [];
  return w;
}
function run(w, seconds, each) {
  for (let k = 0; k < Math.round(seconds / DT); k++) {
    each?.(w);
    stepWorld(w, DT);
    w.seen.push(...w.out);
    w.out = [];
  }
}
const put = (m, x, z, yaw = 0) => Object.assign(m, { x, z, yaw, trail: [], last: { x, z, yaw }, goal: null, v: 0 });
const hay = (m, n, value = BALE_GRASS) => (m.pack = Array(n).fill(value));
const events = (w, type) => w.seen.filter((e) => e.type === type);
/** Drives like the page of a player: a pose per step, straight ahead. */
const straight = (m, speed = 7) => (w) => report(w, m, { x: m.x + Math.sin(m.yaw) * speed * 0.075, z: m.z + Math.cos(m.yaw) * speed * 0.075, yaw: m.yaw, v: speed, epoch: m.epoch, lag: 0, sx: Math.sin(m.yaw), sz: Math.cos(m.yaw) });

test('a dash robs the mower in front: share, spin, safety and cooldown', () => {
  const w = world(), [a, b] = w.mowers;
  put(a, -6, -5, Math.PI / 2), put(b, -3.5, -5, 0);
  hay(b, 12);
  w.t = 5;
  boost(w, a);
  run(w, 0.4, straight(a, 13));
  const [e] = events(w, 'ram');
  assert.deepEqual([e.by, e.to, e.how, e.lost], [0, 1, 0, Math.ceil(12 * RAM.share[0])]);
  assert.ok(b.stun > 0 && b.safe > 3 && b.flags & F.HELD && a.stat.rams === 1 && a.stat.stolen === e.lost);
  assert.equal(w.loose.length + a.pack.length + b.pack.length, 12, 'no bale is lost or made');
  assert.equal(a.charges, 0);
  // Protected: the next one only bounces.
  run(w, 0.7);
  a.charges = 1;
  put(a, b.x - 2.4, b.z, Math.PI / 2);
  boost(w, a);
  run(w, 0.3, straight(a, 13));
  assert.equal(events(w, 'ram').length, 1);
  assert.equal(events(w, 'blocked').length, 1);
  run(w, RAM.cool[0]);
  assert.equal(a.charges, 1);
});

test('one bale more from behind, CLANG head-on, three for revenge', () => {
  const hit = (yaw, more = () => {}) => {
    const w = world(), [a, b] = w.mowers;
    put(a, -6, -5, Math.PI / 2), put(b, -3.6, -5, yaw);
    hay(b, 10), hay(a, 5);
    w.t = 5;
    more(w, a, b);
    boost(w, a);
    run(w, 0.3, straight(a, 13));
    return { w, a, b };
  };
  const side = hit(0).w.seen.find((e) => e.type === 'ram'), rear = hit(Math.PI / 2).w.seen.find((e) => e.type === 'ram');
  assert.ok(rear.rear && rear.lost === side.lost + RAM.rear);
  const { w, a, b } = hit(-Math.PI / 2, (w, a, b) => boost(w, b));
  assert.equal(events(w, 'clang').length, 1);
  assert.equal(events(w, 'ram').length, 0);
  assert.ok(a.pack.length === 4 && b.pack.length === 9);
  const r = hit(0, (w, a) => (a.revenge = 1));
  const e = events(r.w, 'ram')[0];
  assert.ok(e.revenge && e.lost === side.lost + RAM.revenge && r.a.revenge === -1);
});

test('every mower has its own BOOST', () => {
  // Old Faithful and Goat Cart: same way, more hay for the goat
  const loot = (type) => {
    const w = world([type, 'faithful']), [a, b] = w.mowers;
    put(a, -6, -5, Math.PI / 2), put(b, -3.6, -5, 0), hay(b, 14);
    w.t = 5;
    boost(w, a);
    run(w, 0.3, straight(a, 13));
    return events(w, 'ram')[0];
  };
  assert.equal(loot('goat').lost, Math.ceil(14 * (RAM.share[0] + 0.1)));
  assert.equal(loot('faithful').lost, Math.ceil(14 * RAM.share[0]));
  // Scooter: two charges, one after the other
  {
    const w = world(['scooter', 'faithful']), [a] = w.mowers;
    w.t = 5;
    assert.equal(a.charges, 2);
    boost(w, a), run(w, 0.4), boost(w, a), run(w, 0.4), boost(w, a);
    assert.equal(events(w, 'boost').length + w.out.length, 2);
    run(w, RAM.cool[0] * 2);
    assert.equal(a.charges, 2);
  }
  // Tractor: three in one go, the others stop after the first
  const row = (type) => {
    const w = world([type, 'faithful', 'faithful', 'faithful', 'faithful'], { size: 'm' }), [a, ...all] = live(w);
    put(a, -8, -5, Math.PI / 2);
    all.forEach((m, i) => (put(m, -5.6 + i * 1.9, -5, 0), hay(m, 8)));
    w.t = 5;
    boost(w, a);
    run(w, 0.9, straight(a, 11));
    return events(w, 'ram');
  };
  assert.deepEqual([row('tractor').length, row('tractor')[0].how, row('faithful').length], [3, 6, 1]);
});

test('Lily Hover flies over a pond, lands on somebody and never ends in the water', () => {
  const w = world(['hover', 'faithful']), [a, b] = w.mowers, pond = w.arena.props.find((p) => p.kind === 'water');
  put(a, pond.x - pond.rx - 1.2, pond.z, Math.PI / 2);
  const reach = MOWERS[a.type].boost.speed * MOWERS[a.type].boost.time;
  put(b, a.x + reach + 0.8, pond.z, 0);
  hay(b, 12);
  a.auto = true;
  a.brain = {};
  w.rules = { ...w.rules, think: () => ({ x: 1, z: 0 }) };
  w.t = 5;
  boost(w, a);
  let top = 0, cut = a.stat.cut;
  run(w, 0.5, () => (top = Math.max(top, a.y)));
  assert.ok(top > 2.3 && top <= 2.61, 'arc of ' + top);
  assert.equal(a.stat.cut, cut, 'nothing is cut from the air');
  run(w, 0.3);
  const e = events(w, 'ram')[0];
  assert.deepEqual([e.how, e.lost], [3, Math.ceil(12 * 0.25)]);
  assert.ok(distAt(w.arena, a.x, a.z) > 0.6 && a.y === 0);
  // A lake is wider than one hop: it skips on like a stone and comes out at the other side.
  const v = world(['hover', 'faithful'], { arena: 'moat', size: 'l' }), [c] = v.mowers;
  v.rules = { ...v.rules, think: () => ({ x: 1, z: 0.2 }) };
  put(c, -v.arena.w * 0.21 - 1.4, -5, Math.PI / 2);
  c.auto = true;
  v.t = 5;
  boost(v, c);
  let wet = 0;
  run(v, 2.4, () => (wet += distAt(v.arena, c.x, c.z) < 0 && c.y === 0));
  assert.ok(wet <= 7 && distAt(v.arena, c.x, c.z) > 0.6, 'swam for ' + wet + ' steps');
  assert.ok(hopHeight({ dash: 0.3, arc: 0.6 }, MOWERS[a.type].boost) > 2.5);
});
test('nobody hops over the picket fence or out of an oval lawn', () => {
  for (const [arena, mode] of [['acre', 'feud'], ['moat', 'rumble']]) {
    const w = world(['hover', 'faithful'], { arena, mode, size: mode === 'feud' ? 'f1' : 's' }), [a] = w.mowers;
    w.rules = { ...w.rules, think: () => ({ x: 1, z: 0 }), step: undefined };
    put(a, mode === 'feud' ? -3 : w.arena.w * 0.4, mode === 'feud' ? 9 : 0, Math.PI / 2);
    a.auto = true;
    w.t = 1;
    boost(w, a);
    run(w, 1.2);
    if (mode === 'feud') assert.ok(a.x < 0, 'jumped to ' + a.x);
    assert.ok(distAt(w.arena, a.x, a.z) > 0.5);
  }
});

test('the thrown saw cuts a stripe, robs on the way and comes back', () => {
  const w = world(['slinger', 'faithful']), [a, b] = w.mowers;
  put(a, -14, -5, Math.PI / 2), put(b, -7, -5, 0), hay(b, 12);
  w.t = 5;
  boost(w, a);
  const before = a.stat.cut;
  let far = 0;
  run(w, 0.8, () => w.movers.forEach((o) => (far = Math.max(far, o.x - a.x))));
  assert.ok(far > 9 && far < 11, 'saw went ' + far);
  assert.ok(a.flags & F.THROW && a.stat.cut - before > 35, 'cut ' + (a.stat.cut - before));
  assert.deepEqual([events(w, 'ram')[0].how, events(w, 'ram')[0].lost], [4, 3]);
  run(w, 0.3);
  assert.ok(!w.movers.length && !(a.flags & F.THROW));
});

test('rocket start: close to MOW! it is free, earlier it does nothing', () => {
  const start = (presses) => {
    const w = world(['faithful', 'faithful'], { t: -1 }), [a] = w.mowers;
    run(w, 1.5, () => {
      for (const [at, claim] of presses) if (w.t < at && w.t + DT >= at) boost(w, a, claim);
    });
    return { e: events(w, 'boost').filter((e) => e.slot === 0), charges: a.charges };
  };
  assert.deepEqual(start([[-0.15]]), { e: [{ type: 'boost', slot: 0, rocket: 1 }], charges: 1 });
  assert.deepEqual(start([[0.1]]), { e: [{ type: 'boost', slot: 0, rocket: 1 }], charges: 1 });
  assert.deepEqual(start([[-0.6]]), { e: [], charges: 1 });
  // A guest sees MOW! later. Their own clock counts, but only within reason.
  assert.equal(start([[0.4, 0.1]]).e[0].rocket, 1);
  assert.equal(start([[0.4, -0.5]]).e.length, 0);
  assert.equal(start([[0.4, -99]]).e.length, 0);
});

test('all nine items', () => {
  const use = (id, setup, seconds = 0.1) => {
    const w = world(['faithful', 'faithful', 'faithful'], { size: 's' }), [a, b, c] = w.mowers;
    put(a, -14, 3, Math.PI / 2), put(b, -8, 3, 0), put(c, 14, -6, 0);
    w.t = 20;
    a.item = item(id);
    setup?.(w, a, b, c);
    assert.ok(useItem(w, a), id);
    assert.equal(a.item, 0);
    assert.deepEqual([w.out[0].type, w.out[0].item], ['use', item(id) - 1], 'the pages hear about the use first');
    run(w, seconds);
    return { w, a, b, c };
  };
  {
    const { w, a, b } = use('boom', (w, a, b) => hay(b, 9), 0.6);
    assert.equal(w.movers[0].kind, 'bomb');
    assert.equal(events(w, 'blast').length, 0);
    const before = w.lawn.count[a.value];
    run(w, 0.4);
    assert.deepEqual([events(w, 'ram')[0].how, b.pack.length, events(w, 'blast')[0].r], [2, 5, 5.2]);
    assert.ok(w.lawn.count[a.value] - before > 220);
    assert.equal(w.lawn.own[w.lawn.index(b.home.x, b.home.z)], b.value, 'porches stay');
  }
  assert.ok(use('turbo').a.flags & F.TURBO);
  {
    const { a } = use('mega');
    assert.ok(a.flags & F.MEGA && Math.abs(a.width - 2.6 * 1.8) < 0.01);
  }
  {
    // Only the next sale counts double.
    const s = (w) => w.arena.stalls[0], { w, a } = use('double', (w, a) => (hay(a, 3), put(a, s(w).x, s(w).z, 0)), 2);
    assert.deepEqual([events(w, 'sold')[0].coins, a.double, a.coins], [60, 0, 60]);
    hay(a, 2);
    run(w, 1);
    assert.equal(a.coins, 80);
  }
  {
    const { w, a } = use('cash', (w, a) => (hay(a, 5), a.pack.push(BALE_GOLD)));
    assert.deepEqual([a.coins, a.pack.length, events(w, 'sold')[0].count], [80, 0, 6]);
    a.item = item('cash');
    assert.ok(!useItem(w, a) && a.item, 'nothing to sell: keep it');
  }
  {
    const { w, a, b } = use('mole', (w, a, b) => hay(b, 6));
    const o = w.movers.find((q) => q.kind === 'molehill');
    assert.ok(o && Math.hypot(o.x - a.x, o.z - a.z) > 1.3);
    run(w, 0.3);
    assert.equal(o.state, 0, 'its owner may cross it');
    put(b, o.x, o.z, 0);
    run(w, 0.4);
    assert.ok(b.y > 0.5 && b.pack.length === 4 && events(w, 'drop')[0].count === 2 && o.state === 1);
    run(w, 1);
    assert.equal(w.movers.length, 0);
    // BOOST flattens it.
    const flat = molehill(w, a);
    put(b, flat.x, flat.z, 0), (b.safe = 0), (b.dash = 0.3), (b.stun = b.air = b.held = 0);
    const n = b.pack.length;
    run(w, 0.05);
    assert.ok(flat.state === 2 && b.pack.length === n);
  }
  {
    const { w, a, b } = use('magnet', (w, a, b) => {
      hay(b, 8), put(b, a.x + 3, a.z, 0);
      for (let i = 0; i < 4; i++) w.loose.push({ id: i, x: a.x - 5, z: a.z + i - 1, value: BALE_GRASS, from: 3, at: w.t - 1 });
    }, 2.2);
    assert.equal(w.loose.length, 0);
    assert.ok(a.pack.length >= 5 && b.pack.length <= 7 && a.pack.length + b.pack.length === 12);
    assert.ok(events(w, 'take').every((e) => e.count === 1));
  }
  {
    const { w } = use('overgrow', (w, a, b) => {
      for (let i = 0; i < w.lawn.N; i++) if (!w.lawn.home[i]) w.lawn.set(i, b.value, 1);
    });
    assert.ok(w.lawn.count[WILD] > 150 && w.lawn.count[WILD] < 260);
    assert.equal(events(w, 'overgrow')[0].r, 4);
  }
  {
    // The goose goes for the one just above in the ranking.
    const { w } = use('goose', (w, a, b, c) => {
      const give = (m, n) => { for (let i = 0, k = 0; i < w.lawn.N && k < n; i++) if (!w.lawn.own[i] && w.lawn.set(i, m.value, 1)) k++; };
      give(b, 900), give(c, 400), give(a, 200);
    });
    assert.equal(theGoose(w).by, 2);
    assert.equal(w.seen.find((e) => e.type === 'use').to, 2);
  }
});

test('bubbles: one item at a time, the spot comes back, weak players get the strong ones', () => {
  const w = world(['faithful', 'faithful']), [a] = w.mowers, s = w.arena.spots[0];
  w.t = 20;
  w.bubbles[0] = 3;
  put(a, s.x + 1, s.z, 0);
  run(w, 0.1);
  assert.deepEqual([a.item, w.bubbles[0], events(w, 'item')[0].item], [3, 0, 2]);
  run(w, RUMBLE.bubbleBack - 0.5);
  assert.equal(w.bubbles[0], 0);
  put(a, 0, 0, 0);
  run(w, 1);
  assert.ok(w.bubbles[0] > 0);
  put(a, s.x, s.z, 0);
  run(w, 0.1);
  assert.equal(a.item, 3, 'carries one already');
  // Fill many bubbles next to the leader and next to the last one.
  const count = (m) => {
    const n = {};
    for (const o of live(w)) put(o, o === m ? s.x : -s.x, o === m ? s.z : -s.z, 0), (o.item = 1);
    for (let k = 0; k < 300; k++) (w.bubbles[0] = 0), (w.m.bubbleAt[0] = 0), items.step(w, DT), (n[ITEMS[w.bubbles[0] - 1].id] = (n[ITEMS[w.bubbles[0] - 1].id] ?? 0) + 1);
    return n;
  };
  for (let i = 0; i < w.lawn.N; i++) if (w.lawn.x(i) < 0) w.lawn.set(i, a.value, 1);
  assert.deepEqual([third(w, a), third(w, w.mowers[1])], [0, 2]);
  const top = count(a), last = count(w.mowers[1]);
  assert.ok(!top.mega && !top.goose && last.mega > 40 && last.goose > 40);
});

test('the goose hisses, hunts, is passed on, bites and leaves', () => {
  const w = world(['faithful', 'faithful', 'faithful'], { size: 'm' }), [a, b, c] = w.mowers;
  put(a, 0, 8, 0), put(b, 10, 8, 0), put(c, -20, -10, 0);
  hay(a, 8), hay(b, 8);
  w.t = 20;
  const g = wakeGoose(w, { target: 0 });
  assert.ok(Math.hypot(g.x - a.x, g.z - a.z) > 8);
  run(w, 1);
  assert.deepEqual([g.state, a.flags & F.HUNTED ? 1 : 0], [0, 1]);
  run(w, 0.4);
  assert.equal(g.state, 1);
  // Bump b: now it is theirs, and it does not come straight back.
  put(b, a.x, a.z + 1.6, 0);
  run(w, 0.1);
  assert.deepEqual([g.by, events(w, 'goose').at(-1), a.stat.passed], [1, { type: 'goose', state: 1, to: 1, by: 0 }, 1]);
  run(w, 0.5);
  assert.equal(g.by, 1);
  put(b, 12, 8, 0);
  run(w, 4, () => g.state === 1 && put(b, 12, 8, 0));
  assert.deepEqual([b.stat.bites, b.pack.length], [1, 5]);
  assert.ok(events(w, 'goose').some((e) => e.state === 2 && e.to === 1) && events(w, 'goose').some((e) => e.state === 4));
  run(w, 5);
  assert.equal(theGoose(w), null);
});
test('a goose that catches nobody lays a golden egg', () => {
  const w = world(['faithful', 'faithful'], { size: 'm' }), [a, b] = w.mowers;
  w.t = 20;
  put(b, 20, 15, 0);
  const g = wakeGoose(w, { target: 0 });
  // Always on the other side of the lawn
  run(w, GOOSE.time + GOOSE.wake + 0.2, () => g.state < 2 && put(a, g.x > 0 ? -22 : 22, g.z > 0 ? -12 : 12, 0));
  assert.ok(events(w, 'goose').some((e) => e.state === 3) && a.stat.bites === 0);
  const egg = w.movers.find((o) => o.kind === 'egg');
  run(w, 1);
  put(a, egg.x, egg.z, 0);
  run(w, 0.2);
  assert.deepEqual([a.pack.filter((v) => v === BALE_GOLD).length, w.movers.some((o) => o.kind === 'egg')], [GOOSE.egg, false]);
});
test('the goose finds its way around every pond, hedge and hay wall', () => {
  for (const arena of ['acre', 'moat', 'ridge', 'glacier', 'lava', 'greens']) {
    const w = world(['faithful', 'faithful'], { arena, size: 'xl' }), [a] = w.mowers;
    w.t = 20;
    const p = w.arena.spots[0];
    put(a, p.x, p.z, 0);
    const g = wakeGoose(w, { target: 0 });
    Object.assign(g, { x: -p.x, z: -p.z, state: 1 });
    run(w, 12, () => a.stat.bites || put(a, p.x, p.z, 0));
    assert.equal(a.stat.bites, 1, arena + ': still at ' + g.x.toFixed(1) + ', ' + g.z.toFixed(1));
  }
});

test('combo: half a minute of cutting without a break starts the frenzy', () => {
  const w = world(['faithful', 'faithful'], { size: 'xl', arena: 'greens' }), [a, b] = w.mowers;
  w.t = 1;
  a.combo = 0.99;
  put(a, -20, 5, Math.PI / 2);
  run(w, 0.6, straight(a, 7));
  assert.ok(a.frenzy > 5 && a.flags & F.FRENZY && a.width > 3.4 && a.stat.frenzies === 1);
  put(b, a.x + 3, a.z, 0), hay(b, 10);
  run(w, 0.5, straight(a, 7));
  assert.equal(events(w, 'ram')[0].how, 1);
  ram(w, b, a, 0);
  assert.equal(w.out.at(-1).type, 'blocked');
  a.goal = null;
  run(w, COMBO.frenzy);
  assert.deepEqual([a.frenzy, a.flags & F.FRENZY, a.combo], [0, 0, 0]);
});

test('gold: announced, grown, mown into golden bales, gone', () => {
  const w = world(), [a] = w.mowers;
  w.t = 10;
  plantGold(w, w.arena.golds[0]);
  run(w, RUMBLE.goldWarn + 0.1);
  const { x, z, r } = w.gold, n = w.lawn.count[GOLDEN];
  assert.ok(n > 180);
  put(a, x - r - 2, z, Math.PI / 2);
  run(w, 1.4, straight(a, 7));
  assert.ok(a.pack.includes(BALE_GOLD) && a.stat.gold >= PACK.goldCells);
  for (let i = 0; i < w.lawn.N; i++) if (w.lawn.own[i] === GOLDEN) w.lawn.set(i, 1, w.t);
  run(w, 0.1);
  assert.equal(w.gold, null);
  assert.deepEqual(events(w, 'gold').map((e) => e.state), [0, 1, 2]);
});

test('offers: two different cards, nobody has to stop, everything has its limit', () => {
  const w = world(), [a] = w.mowers;
  w.t = 10;
  a.coins = PICK_AT[0];
  run(w, 0.1);
  assert.ok(a.offer && a.offer[0] !== a.offer[1]);
  const wanted = a.offer[1];
  choose(w, a, 1);
  assert.equal(a.level[wanted], 1);
  assert.throws(() => choose(w, a, 0), /No upgrade/);
  a.coins = 1e6;
  run(w, 70);
  assert.equal(a.taken, PICK_AT.length, 'the clock takes the left card');
  PICKS.forEach((p, i) => assert.ok(a.level[i] <= p.max));
  a.level[2] = 3;
  assert.equal(packSize(w, a), PACK.sizes[3]);
});

test('loops: at most a tenth of the lawn, thrown rivals, zoomies, tidy pockets', () => {
  const w = world(['faithful', 'faithful', 'faithful', 'faithful'], { size: 'xl' }), [a, b] = w.mowers, { lawn } = w;
  w.t = 30;
  const box = (x0, z0, x1, z1) => { for (let i = 0; i < lawn.N; i++) if (lawn.x(i) > x0 && lawn.x(i) < x1 && lawn.z(i) > z0 && lawn.z(i) < z1) lawn.set(i, a.value, w.t - 2); };
  box(-20, -18, 16, -17), box(-20, 17, 16, 18), box(-20, -18, -19, 18), box(15, -18, 16, 15);
  put(b, 0, 0, 0), hay(b, 10);
  put(a, 15.5, 13, 0);
  const before = lawn.count[a.value];
  run(w, 0.7, straight(a, 7));
  const e = events(w, 'loop').find((q) => q.count > 100);
  assert.ok(e && e.count <= Math.floor(w.arena.mowable * LOOP.cap) && lawn.count[a.value] > before + e.count - 5);
  assert.ok(a.zoom > 2 && a.stat.loops === 1 && Math.abs(a.stat.best - LOOP.cap) < 0.01);
  assert.ok(w.few === false);
});
test('a rival inside a closed ring goes up with half of their hay', () => {
  const w = world(['faithful', 'faithful', 'faithful', 'faithful'], { size: 'xl' }), [a, b] = w.mowers, { lawn } = w;
  w.t = 30;
  const box = (x0, z0, x1, z1) => { for (let i = 0; i < lawn.N; i++) if (lawn.x(i) > x0 && lawn.x(i) < x1 && lawn.z(i) > z0 && lawn.z(i) < z1) lawn.set(i, a.value, w.t - 2); };
  box(-8, -8, 8, -7), box(-8, 7, 8, 8), box(-8, -8, -7, 8), box(7, -8, 8, 3);
  put(b, 0, 1, 0), hay(b, 10);
  put(a, 7.5, 2, 0);
  run(w, 0.8, straight(a, 7));
  assert.deepEqual([b.pack.length, events(w, 'looped')[0]], [5, { type: 'looped', slot: 1, by: 0, lost: 5 }]);
  assert.ok(b.safe > 0);
});

test('awards: exactly one each, and every versus award can be won', () => {
  const w = world(Array(8).fill('faithful'), { size: 'xl' }), m = w.mowers;
  w.t = 179;
  w.rush = true;
  const set = (i, stat) => Object.assign(m[i].stat, { hit: 1, rams: 1, cut: 5 }, stat);
  m.forEach((_, i) => set(i, {}));
  set(0, { best: 0.063, stolen: 30 }), set(1, { stolen: 12 }), set(2, { worst: 11, lost: 20 }), set(3, { lost: 16 }), set(4, { hit: 0 }), set(5, { rams: 0 }), set(6, { cut: 900 });
  hay(m[7], 13);
  const out = awardsFor(w);
  assert.deepEqual(m.map((q) => out.get(q).id), ['lasso', 'bandit', 'greed', 'pinata', 'clean', 'kind', 'fan', 'hoarder']);
  assert.deepEqual([out.get(m[0]).n, out.get(m[6]).n, out.get(m[7]).n], [6.3, 900, 13]);
  const wins = { dealer: { passed: 3 }, magnet: { bites: 2 }, rainbow: { frenzy: 9 }, gold: { gold: 80 }, duck: { ducks: 1 }, sheep: { sheep: 3 }, air: { air: 4 }, fence: { fence: 9 }, rope: { rope: 400 }, spender: { bought: 3 } };
  for (const [id, stat] of Object.entries(wins)) {
    m.forEach((q, i) => (Object.assign(q.stat, { best: 0, stolen: 0, worst: 0, lost: 0, hit: 1, rams: 1 }), hay(q, 0), i === 2 && Object.assign(q.stat, stat)));
    assert.equal(awardsFor(w).get(m[2]).id, id);
    Object.keys(stat).forEach((k) => (m[2].stat[k] = 0));
  }
  m[2].stat.late = 0.001;
  for (let i = 0; i < w.lawn.N; i++) if (w.lawn.x(i) > 30) w.lawn.set(i, m[2].value, 1);
  assert.equal(awardsFor(w).get(m[2]).id, 'larry');
  const r = results(w, { title: 'x', winners: [2] });
  assert.ok(r.rows.length === 8 && r.rows.every((q) => AWARDS.some((a) => a.id === q.award) && Number.isFinite(q.n)) && r.rows[0].slot === 2);
});

test('bots: every habit is real', () => {
  const w = world(Array(7).fill('faithful'), { size: 'xl', seats: false }), by = (id) => w.mowers.find((m) => m?.bot === id);
  w.t = 40;
  const nigel = by('nigel'), dot = by('dot');
  run(w, 1);
  put(by('gus'), nigel.x + 3, nigel.z);
  honk(w, by('gus'));
  const p = { x: nigel.x, z: nigel.z };
  run(w, 0.8);
  assert.ok(Math.hypot(nigel.x - p.x, nigel.z - p.z) < 1.4, 'Neat Nigel freezes');
  let still = 0;
  run(w, 18, () => (still += dot.v === 0 && dot.stun <= 0 && dot.air <= 0));
  assert.ok(still > 45, 'Dozy Dot naps');
  // Nobody hunts a person in their first half minute, later one bot at a time.
  const [a, b, c] = w.mowers;
  Object.assign(c, { seat: 'x', auto: false, since: w.t });
  assert.equal(fair(w, a, c), false);
  c.since = w.t - 31;
  for (const m of live(w)) m.brain.goal = null;
  assert.ok(fair(w, a, c));
  b.brain.goal = { kind: 'hunt', victim: c.slot };
  assert.equal(fair(w, a, c), false);
  assert.ok(fair(w, b, c));
  // Auto skill lies between the named ones.
  assert.equal(skillOf({ opts: { skill: 'pro' } }), SKILLS.pro);
  const mid = skillOf({ opts: { skill: 0.5 } });
  assert.ok(mid.aim < SKILLS.sprout.aim && mid.aim > SKILLS.gardener.aim);
});

test('hold() takes the wheel and old poses are ignored', () => {
  const w = world(), [a] = w.mowers;
  w.t = 10;
  const old = { x: a.x + 3, z: a.z, yaw: 0, v: 7, epoch: a.epoch, lag: 0, sx: 1, sz: 0 };
  hold(a, 0.5);
  report(w, a, old);
  assert.equal(a.goal, null);
  run(w, 0.6);
  report(w, a, old);
  assert.equal(a.goal, null, 'a pose from before the stun');
  report(w, a, { ...old, epoch: a.epoch });
  assert.ok(a.goal);
  // Faster than any mower: the host only follows at a legal speed.
  const x = a.x;
  report(w, a, { ...old, x: a.x - 20, epoch: a.epoch });
  run(w, 0.2);
  assert.ok(Math.abs(a.x - x) < 7.6 * DRIVE_MAX * 0.2 + 5);
});
const DRIVE_MAX = 1.3;
void [chargesMax, addBale, TURF, BOOST];
