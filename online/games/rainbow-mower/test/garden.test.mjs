// Big Garden: tough grass, beds and gates, till and workshop, rope, pests, Old Bramble, whole tries with bots. OWNER: modes.
// The pacing table for all crews and difficulties: node test/garden.table.mjs 1,2,3,4,5,6,7,8 picnic,proper,jungle 2
import test from 'node:test';
import assert from 'node:assert/strict';
import { stepWorld, live, addMower, addMover, packSize, call, boost, honk } from '../src/sim/world.js';
import { garden } from '../src/sim/rules/garden.js';
import { chew, damage, toughness } from '../src/sim/garden/grass.js';
import { share, isOpen, openBed } from '../src/sim/garden/beds.js';
import { ropes } from '../src/sim/garden/rope.js';
import { buildArena, distAt, setProp } from '../src/sim/arenas.js';
import { Lawn, MOWN, WILD } from '../src/sim/lawn.js';
import { traits, driveStep } from '../src/sim/drive.js';
import { SHOP, GRASS, GARDEN } from '../src/content-garden.js';
import { BALE_GRASS, MOWERS } from '../src/content.js';
import { F, packEvent, unpackEvent, MAX_MOVERS } from '../src/protocol.js';
import { snapshotOf } from '../src/net/rules.js';
import { openGarden, crewOf, playGarden } from './garden.table.mjs';
import { play } from './kit.mjs';

const DT = 1 / 30;
/** People who stand still until a test moves them. */
function crew(n, more = {}) {
  const w = openGarden(n, { slots: crewOf(n).map((q, i) => q && { ...q, seat: 'p' + i, bot: '' }), ...more });
  run(w, 0.2);
  return w;
}
function run(w, seconds, each) {
  const seen = [];
  for (let k = 0; k < Math.round(seconds * 30) && !w.over; k++) {
    each?.(w);
    stepWorld(w, DT);
    seen.push(...w.out);
    w.out = [];
  }
  return seen;
}
const put = (m, x, z, yaw = 0) => Object.assign(m, { x, z, yaw, last: { x, z, yaw }, goal: null, held: 0, air: 0, stun: 0, dash: 0, trail: [] });
const has = (seen, type, fields = {}) => seen.some((e) => e.type === type && Object.entries(fields).every(([k, v]) => e[k] === v));
const mowBed = (w, bed, part) => {
  const cells = [];
  for (let i = 0; i < w.lawn.N; i++) if (w.arena.grass[i] && w.arena.bed[i] === bed && w.lawn.own[i] !== MOWN) cells.push(i);
  for (const i of cells.slice(0, Math.ceil(w.m.beds.total[bed] * part) - w.m.beds.mown[bed])) w.lawn.set(i, MOWN, w.t), w.m.beds.mown[bed]++, (w.m.beds.last[bed] = i);
};
/** Middle of a bed as a place without obstacles */
const spot = (w, bed, room = 2) => {
  let best = null, most = 0;
  for (let i = 0; i < w.lawn.N; i++) {
    const p = { x: w.lawn.x(i), z: w.lawn.z(i) }, d = w.arena.bed[i] === bed && w.arena.grass[i] ? distAt(w.arena, p.x, p.z) : 0;
    if (d > most) (most = d), (best = p);
  }
  assert.ok(most > room, 'a free place in bed ' + bed);
  return best;
};
/** First tuft of a bed */
const tuft = (a, bed) => a.bed.findIndex((b, i) => b === bed && a.grass[i]);

test('tough grass: one hit every 0.1 s, however often the sweep comes by', () => {
  const a = buildArena('prism', 'g1'), lawn = new Lawn(a), i = tuft(a, 2), hits = toughness(a, i, 1);
  assert.equal(hits, 3);
  assert.deepEqual([chew(lawn, i, 1, 1, hits), chew(lawn, i, 1, 1, hits), chew(lawn, i, 1.05, 1, hits)], [2, 2, 2]);
  assert.ok(Math.abs(lawn.hp[i] - 2 / 3) < 1e-6);
  assert.deepEqual([chew(lawn, i, 1.1, 1, hits), chew(lawn, i, 1.2, 1, hits)], [2, 1]);
  lawn.set(i, MOWN, 1.2);
  assert.equal(chew(lawn, i, 2, 1, hits), 0);
  lawn.set(i, WILD, 3);
  assert.equal(lawn.hp[i], 1, 'grown back at full height');
  // Hits per bed at every power level: always 1 when the saw is strong enough, never less.
  for (const g of GRASS) for (let level = 0; level <= 10; level++) assert.ok(Math.ceil(g.hits / damage(level)) >= 1);
  assert.equal(chew(new Lawn(a), i, 5, damage(3), hits), 1);
});

test('the saw slows down just enough to mow in one pass', () => {
  const lane = (bed, level) => {
    const w = crew(1), [m] = w.mowers, p = spot(w, bed, 4);
    w.m.beds.open.fill(true, 1);
    w.m.crew.level[0] = level;
    w.m.rusty && (w.m.pests.moleAt = 1e9);
    put(m, p.x, p.z + 5.5, Math.PI);
    let low = 99, top = 0;
    for (let k = 0; k < 60 && m.z > p.z - 1.5; k++) {
      stepWorld(w, DT);
      // Straight ahead with the stick fully pushed, like a page would report it.
      const t = traits(m);
      driveStep(m, { x: 0, z: -1 }, DT, t, w.arena, m.ground);
      if (m.z < p.z + 3) (low = Math.min(low, m.v)), (top = Math.max(top, m.v));
    }
    let left = 0, all = 0;
    for (let x = -0.9; x <= 0.9; x += 0.5) for (let z = -1; z < 2; z += 0.5) (all++), (left += w.lawn.own[w.lawn.index(p.x + x, p.z + z)] !== MOWN);
    return { low, top, left: left / all };
  };
  const soft = lane(2, 3), three = lane(2, 0), hopeless = lane(4, 0);
  assert.ok(soft.left === 0 && soft.low > 6, 'one hit: full speed ' + JSON.stringify(soft));
  assert.ok(three.left < 0.05 && three.top < 6.5 && three.low > 2.4, 'three hits: slower, but everything falls ' + JSON.stringify(three));
  assert.ok(hopeless.left > 0.75 && hopeless.top < 3.2, 'twelve hits: hardly moves ' + JSON.stringify(hopeless));
});

test('bales remember their grass, a full pack stops the saw, NEEDS POWER is said once', () => {
  const w = crew(1), [m] = w.mowers, p = spot(w, 4);
  w.m.beds.open.fill(true, 1);
  put(m, p.x, p.z);
  let seen = run(w, 3);
  assert.equal(seen.filter((e) => e.type === 'tough').length, 1);
  assert.equal(seen.find((e) => e.type === 'tough').bed, 4);
  w.m.crew.level[0] = 8;
  seen = run(w, 3, () => put(m, p.x + Math.sin(w.t * 2) * 5, p.z + Math.cos(w.t * 2) * 5, w.t * 2 + Math.PI / 2));
  assert.ok(m.pack.length > 1 && m.pack.every((v) => v === BALE_GRASS + 3) && has(seen, 'bale', { value: BALE_GRASS + 3 }));
  assert.equal(garden.price(BALE_GRASS + 3), 70);
  m.pack = Array(packSize(w, m)).fill(BALE_GRASS);
  const mown = w.lawn.count[MOWN];
  run(w, 1, () => put(m, p.x - 5 + w.t % 1, p.z - 4));
  assert.equal(w.lawn.count[MOWN], mown);
  // The pages decide the same way.
  const lawn = new Lawn(w.arena), i = tuft(w.arena, 1), at = { lawn, value: MOWN, t: 1, mode: w.m.garden, m: { flags: F.FULL, x: 0, z: 0, yaw: 0 } };
  assert.equal(garden.predict(at, i), 0);
  assert.equal(garden.predict({ ...at, m: { flags: 0, x: 0, z: 0, yaw: 0 } }, i), 1);
  assert.equal(garden.predict({ ...at, mode: null, m: { flags: 0, x: 0, z: 0, yaw: 0 } }, tuft(w.arena, 2)), 2);
  garden.ground({ fell: 0, tough: 1, own: 0, seen: 1 });
});

test('gates open at 85%, add time, and the last tufts fall by themselves', () => {
  const w = crew(1), len = w.len, gate = w.arena.props.findIndex((p) => p.bed === 2);
  mowBed(w, 1, 0.8);
  assert.ok(!has(run(w, 0.2), 'gate') && w.arena.props[gate].solid);
  mowBed(w, 1, 0.86);
  let seen = run(w, 0.1);
  assert.ok(has(seen, 'gate', { bed: 2 }) && has(seen, 'prop', { index: gate, solid: 0 }) && has(seen, 'clock', { seconds: 16 }));
  assert.ok(!w.arena.props[gate].solid && w.len === len + 16 && isOpen(w, 2) && !isOpen(w, 3));
  assert.equal(w.m.garden.open & 3, 3);
  assert.equal(w.m.garden.until, Math.round(w.t0 + w.len * 1000));
  mowBed(w, 1, GARDEN.popAt + 0.001);
  seen = run(w, 4);
  assert.ok(share(w, 1) === 1 && w.m.garden.done[0] === 100 && has(seen, 'gate', { bed: 0 }));
  for (let bed = 3; bed <= 7; bed++) openBed(w, bed);
  assert.equal(w.len, len + 6 * 16);
});

test('one till: everybody pays in, anybody buys, everybody gets it', () => {
  const w = crew(2), [a, b] = w.mowers, { shop, stalls } = w.arena, buy = (m, id) => call(w, 'action', m, 'buy', { id });
  put(a, stalls[0].x, stalls[0].z);
  a.pack = Array(12).fill(BALE_GRASS + 1);
  put(b, shop.x, shop.z);
  run(w, 2.2);
  assert.equal(Math.floor(w.m.crew.till), 240);
  assert.equal(w.m.garden.till, 240);
  assert.deepEqual(w.m.garden.price.slice(0, 5), SHOP.map((s) => s.price[0] * 2));
  assert.throws(() => buy(a, 'power'), /mat/);
  assert.throws(() => buy(b, 'width'), /Not enough/);
  assert.throws(() => buy(b, 'rocket'), /Unknown/);
  assert.throws(() => call(w, 'action', b, 'buy', null), /Unknown/);
  assert.deepEqual(buy(b, 'power'), { id: 'power', level: 1, till: 20 });
  assert.ok(has(w.out, 'buy', { slot: b.slot, id: 0, level: 1 }) && b.stat.bought === 1);
  w.m.crew.till = 1e5;
  for (const id of ['width', 'pack', 'strength', 'speed']) buy(b, id);
  run(w, 0.1);
  for (const m of [a, b]) assert.ok(m.width === 3.1 && packSize(w, m) === 17 && Math.abs(m.base - 8.3) < 1e-9 && m.level.join() === '1,1,1,1,1');
  // Somebody comes in later and drives the same mower as everybody else.
  addMower(w, 5, { name: 'Late', color: 5, look: [0, 0, 0, 0, 0, 0, 0], seat: 'late' }, { x: 0, z: 12, yaw: 0 });
  run(w, 0.7);
  assert.ok(w.mowers[5].width === 3.1 && packSize(w, w.mowers[5]) === 17);
  assert.equal(w.m.garden.price[0], 180 * 3, 'prices follow the crew');
  for (let k = 0; k < 9; k++) buy(b, 'power');
  assert.throws(() => buy(b, 'power'), /Sold out/);
  assert.equal(w.m.garden.price[0], 0);
  assert.equal(traits(a).speed > traits({ ...a, base: 7.6 }).speed, true);
});
test('mates do not rob each other', () => {
  const w = crew(2), [a, b] = w.mowers;
  b.pack = Array(10).fill(BALE_GRASS);
  put(b, 0, 8);
  put(a, 0, 6.2);
  a.dash = 0.4;
  const seen = run(w, 0.3);
  assert.ok(b.pack.length === 10 && !b.stun && !has(seen, 'ram'));
});

test('the rope joins, cuts, lets go and twangs', () => {
  const w = crew(2), [a, b] = w.mowers, p = spot(w, 1);
  put(a, p.x - 4, p.z);
  put(b, p.x + 4, p.z);
  let seen = run(w, 0.5);
  assert.ok(has(seen, 'rope', { state: 0 }) && a.rope === b.slot + 1 && b.rope === a.slot + 1);
  const mown = w.lawn.count[MOWN];
  run(w, 1, () => [a, b].forEach((m) => put(m, m.x, m.z - 0.15)));
  assert.ok(a.stat.rope > 20 && b.stat.rope > 20, a.stat.rope + ' ' + b.stat.rope);
  assert.ok(w.lawn.count[MOWN] - mown > 60);
  put(b, b.x + 4, b.z);
  seen = run(w, 0.1);
  assert.ok(has(seen, 'rope', { state: 1 }) && !a.rope);
  // A hedge between them: both are pulled together.
  const gate = w.arena.props.find((q) => q.bed === 2);
  put(a, gate.x + 3, gate.z - 5);
  put(b, gate.x + 3, gate.z + 2);
  a.ropeRest = b.ropeRest = 0;
  run(w, 1.6);
  assert.ok(a.rope);
  a.v = 7;
  put(a, gate.x - 3, gate.z - 5);
  seen = run(w, 0.5, () => (a.v = 7));
  assert.ok(has(seen, 'rope', { state: 2 }) && a.stun > 0 && b.stun > 0, JSON.stringify(seen.filter((e) => e.type === 'rope')));
  run(w, 1);
  assert.ok(!a.stun && !a.rope, 'a short rest');
});
test('alone, Rusty holds the other end and chooses the better side', () => {
  const w = crew(1), [m] = w.mowers, p = spot(w, 1);
  put(m, p.x, p.z);
  run(w, 1);
  const rusty = w.movers.find((o) => o.kind === 'rusty');
  assert.ok(m.rope === 9 && rusty.by === 0 && Math.abs(Math.hypot(rusty.x - m.x, rusty.z - m.z) - 5) < 0.8);
  const side = w.m.rusty.side;
  // Nothing left on his side.
  for (let i = 0; i < w.lawn.N; i++) if (w.arena.grass[i] && (w.lawn.x(i) - m.x) * (rusty.x - m.x) > 0) w.lawn.set(i, MOWN, w.t);
  run(w, 4);
  assert.equal(w.m.rusty.side, -side);
  for (let k = 0; k < 90; k++) put(m, -5 + k * 0.1, p.z, Math.PI / 2), stepWorld(w, DT), assert.ok(distAt(w.arena, rusty.x, rusty.z) > 0.2);
  // The horn sends him to the other side at once, even if there is less grass.
  const now = w.m.rusty.side;
  honk(w, m);
  run(w, 0.1);
  assert.equal(w.m.rusty.side, -now);
  run(w, 3, () => put(m, p.x, p.z));
  assert.equal(w.m.rusty.side, -now, 'and there he stays for a while');
  addMower(w, 3, { name: 'Friend', color: 3, look: [0, 0, 0, 0, 0, 0, 0], seat: 'f' }, { x: 0, z: 14, yaw: 0 });
  run(w, 0.5);
  assert.ok(!w.movers.includes(rusty) && !w.m.rusty && ropes(w).length <= 1);
});

test('moles rob heavy packs and drop the loot when somebody catches them', () => {
  const w = crew(2, { seed: 4 }), [a, b] = w.mowers, p = spot(w, 3);
  w.m.beds.open.fill(true, 1, 4);
  put(a, p.x, p.z);
  put(b, 0, 14);
  a.pack = Array(10).fill(BALE_GRASS + 2);
  let mole = null, seen = run(w, 0.2);
  mole = w.movers.find((o) => o.kind === 'mole');
  assert.ok(mole && has(seen, 'mole', { state: 0 }) && mole.state === 0);
  put(a, mole.x + 0.5, mole.z);
  seen = run(w, 1);
  assert.ok(has(seen, 'mole', { state: 1, slot: 0 }) && a.pack.length === 8 && mole.state === 1 && mole.loot.length === 2);
  const till = w.m.crew.till;
  put(b, mole.x + 0.4, mole.z);
  seen = run(w, 0.2);
  assert.ok(has(seen, 'mole', { state: 2, slot: 1 }) && b.pack.length === 2 && w.m.crew.till > till + 19);
  run(w, 2);
  assert.ok(!w.movers.includes(mole));
  // The next one gets away.
  w.m.pests.moleAt = 0;
  a.robbedAt = -99;
  put(a, p.x, p.z);
  run(w, 0.2);
  mole = w.movers.find((o) => o.kind === 'mole');
  put(a, mole.x, mole.z + 0.6);
  run(w, 1);
  put(a, -mole.x, 14);
  assert.ok(has(run(w, 9), 'mole', { state: 3 }) && !w.movers.includes(mole));
});
test('weed hearts let the grass grow back until they are popped', () => {
  const w = crew(2), [m, mate] = w.mowers; // two: Rusty's rope would help
  put(mate, -3, 15);
  w.m.pests.moleAt = 1e9;
  w.m.beds.open.fill(true, 1, 5);
  mowBed(w, 4, 0.7);
  let seen = run(w, 1);
  const weed = w.movers.find((o) => o.kind === 'weed');
  assert.ok(weed && weed.state === 3 && has(seen, 'weed', { state: 0 }));
  const before = w.m.beds.mown[4];
  seen = run(w, 13);
  assert.ok(w.m.beds.mown[4] < before && has(seen, 'weed', { state: 1 }));
  assert.equal(w.m.beds.mown[4], [...w.lawn.own].filter((v, i) => v === MOWN && w.arena.bed[i] === 4).length, 'the count stays right');
  for (let hit = 1; hit <= 3; hit++) {
    put(m, weed.x, weed.z + 0.8, Math.PI);
    m.dash = 0.2;
    m.lastDash = w.t + hit;
    seen = run(w, 0.4);
    if (hit < 3) assert.ok(has(seen, 'weed', { state: 2 }) && weed.state === 3 - hit);
    put(m, 3, 15);
  }
  assert.ok(has(seen, 'weed', { state: 3 }) && !w.movers.includes(weed));
  run(w, 1.5);
  const i = w.lawn.index(weed.x + 1, weed.z);
  assert.equal(w.lawn.own[i], MOWN);
});
test('Old Bramble wakes, bounces, sneezes twice and pops with all the Prism grass', () => {
  const w = crew(2), [a, b] = w.mowers, boss = w.movers.find((o) => o.kind === 'bramble'), hp = () => w.m.garden.bramble;
  w.m.pests.moleAt = 1e9;
  put(b, 0, 14);
  assert.ok(boss.state === 0 && hp() === -1);
  const hit = (dash) => {
    put(a, boss.x + 1.5, boss.z);
    a.dash = dash ? 0.3 : 0;
    a.lastDash = w.t;
    return run(w, 0.05);
  };
  hit(true);
  assert.ok(boss.state === 0 && a.air > 0, 'asleep behind a closed gate, but still a bumper');
  run(w, 1);
  w.m.beds.open.fill(true, 1, 7);
  let seen = hit(true);
  assert.ok(boss.state === 1 && has(seen, 'bramble', { state: 0 }) && isOpen(w, 7));
  assert.ok(has(seen, 'clock', { seconds: 16 }), 'waking him early costs no time');
  mowBed(w, 7, 0.5);
  const mown = w.m.beds.mown[7];
  let sneezes = 0, popped = 0;
  for (let k = 0; k < 90 && !popped; k++) {
    seen = [...hit(true), ...run(w, 0.95)];
    sneezes += seen.filter((e) => e.type === 'bramble' && e.state === 2).length;
    if (sneezes === 1 && seen.some((e) => e.state === 2 && e.type === 'bramble')) assert.ok(w.m.beds.mown[7] < mown && Math.hypot(a.x - boss.x, a.z - boss.z) > 4);
    popped = seen.filter((e) => e.type === 'bramble' && e.state === 3).length;
  }
  assert.ok(popped === 1 && sneezes === 2, sneezes + ' ' + popped);
  run(w, 3);
  assert.ok(share(w, 7) === 1 && hp() === 0 && !w.movers.includes(boss));
  // The rope around the stem hurts him as well.
  const v = crew(2), old = v.movers.find((o) => o.kind === 'bramble');
  v.m.beds.open.fill(true, 1);
  put(v.mowers[0], old.x - 3.5, old.z);
  put(v.mowers[1], old.x + 3.5, old.z);
  run(v, 3);
  assert.ok(old.hp < old.max - 8 && old.hp > old.max - 25, old.hp + ' of ' + old.max);
});

test('BOOST of all six mowers hits weeds, moles and Old Bramble and breaks hay, once per BOOST', () => {
  MOWERS.forEach((type, k) => {
    const w = openGarden(2, { arena: 'orchard', slots: crewOf(2).map((q, i) => q && { ...q, seat: 'p' + i, bot: '', look: [0, i ? 0 : k, 0, 0, 0, 0, 0] }) }), [m, mate] = w.mowers;
    run(w, 0.2);
    put(mate, -3, 15);
    w.m.pests.moleAt = 1e9;
    w.m.beds.open.fill(true, 1, 7);
    for (let bed = 2; bed <= 6; bed++) setProp(w.arena, w.arena.props.findIndex((p) => p.bed === bed), false);
    const boss = w.m.pests.bramble, free = spot(w, 4, 3);
    const weed = addMover(w, { kind: 'weed', ...free, state: 3, bed: 4, r: 0, next: 1e9, wear: 0 });
    /** From `far` metres straight at a target, then BOOST. */
    const charge = (o, far) => {
      m.charges = 1;
      m.safe = 0;
      put(m, o.x + far, o.z, -Math.PI / 2);
      m.auto = true;
      m.brain = {};
      w.rules = { ...garden, think: () => ({ x: -1, z: 0 }) };
      boost(w, m);
      assert.ok(m.dash > 0 || m.throwing > 0);
      return run(w, 1.1);
    };
    const reach = { hop: 7, double: 4, dash: 5, bulldoze: 5, headbutt: 4, throw: 6 }[type.boost.kind];
    let seen = charge(weed, reach);
    assert.ok(seen.some((e) => e.type === 'weed' && e.state === 2) && weed.state <= 2 && weed.state >= 1, type.id + ' weed ' + weed.state);
    seen = charge(boss, Math.min(reach + 1.6, 7));
    const max = boss.max;
    assert.ok(boss.state >= 1 && max - boss.hp >= GARDEN.bramble.boost && max - boss.hp < GARDEN.bramble.boost + 4, type.id + ' bramble lost ' + (max - boss.hp));
    const mole = addMover(w, { kind: 'mole', ...free, age: 0, loot: [], hole: null });
    weed.x = weed.z = 0;
    seen = charge(mole, reach);
    assert.ok(has(seen, 'mole', { state: 2, slot: 0 }), type.id + ' mole');
    const index = w.arena.props.findIndex((p) => p.kind === 'hay'), hay = w.arena.props[index];
    seen = charge({ x: hay.x + hay.rx, z: hay.z }, type.boost.kind === 'hop' ? 7.2 : 3);
    assert.ok(!hay.solid && has(seen, 'prop', { index, solid: 0, by: 0 }) && (w.loose.length === 3 || m.pack.length), type.id + ' hay');
  });
});

test('all mown while the last wave still falls: the clock does not matter any more', () => {
  const w = crew(2);
  w.m.beds.open.fill(true, 1);
  for (let bed = 1; bed <= 5; bed++) mowBed(w, bed, 1);
  Object.assign(w.m.pests.bramble, { hp: 0 });
  mowBed(w, 7, 1);
  run(w, 0.2);
  assert.ok(!w.m.wonAt);
  w.t = w.len - 0.3;
  mowBed(w, 6, GARDEN.popAt + 0.001);
  const seen = run(w, 8);
  assert.ok(w.over.winners.length === 2 && w.over.stars === 1 && has(seen, 'star', { count: 1 }) && !w.m.beds.waves.length, JSON.stringify(w.over));
  assert.equal(w.lawn.count[MOWN], w.arena.mowable);
});

test('a crew with bots wins, a crew that buys nothing loses and gets help for the next try', () => {
  const opts = {}, lost = playGarden(1, { buy: false, opts, hard: 'jungle' });
  assert.ok(lost.w.over.winners.length === 0 && lost.w.over.stars === 0 && lost.w.over.subtitle.includes('one free upgrade') && lost.bought === 0);
  let w = openGarden(1, { opts, hard: 'picnic' });
  assert.deepEqual([w.m.crew.level.join(''), w.m.garden.try], ['10000', 2]);
  let most = 0, longest = 0, changes = 0, last = null;
  const won = playGarden(1, {
    opts, hard: 'picnic',
    each(q) {
      most = Math.max(most, q.movers.length);
      longest = Math.max(longest, snapshotOf(q).length);
      if (q.m.garden !== last) (changes++), (last = q.m.garden);
    },
  });
  assert.ok(won.left > 0 && won.w.over.stars >= 1 && won.w.over.winners.length === 1 && won.w.over.title.length > 5, JSON.stringify(won.w.over));
  assert.ok(won.w.m.garden.done.every((n) => n === 100) && won.count.gate >= 12 && won.count.bramble > 3 && won.count.star === 1);
  assert.ok(most <= MAX_MOVERS && longest < 900 && changes / won.w.t < 2.6 && JSON.stringify(won.w.m.garden).length < 400);
  assert.equal(openGarden(1, { opts }).m.garden.try, 1, 'a win starts from the beginning');
  // Three free upgrades at most.
  const poor = {};
  for (let k = 0; k < 5; k++) {
    w = openGarden(2, { opts: poor });
    w.t = w.len;
    stepWorld(w, DT);
  }
  assert.equal(openGarden(2, { opts: poor }).m.crew.level.join(''), '11100');
});
test('a crew of three on Proper is done in time', () => {
  const { w, left, bought } = playGarden(3);
  assert.ok(left > 0, w.over.subtitle);
  assert.ok(bought >= 14 && bought <= 26, 'bought ' + bought);
  for (const m of live(w)) assert.ok(m.stat.cut > w.arena.mowable / 9, m.name + ' mowed ' + m.stat.cut);
});

test('a checkpoint in the middle keeps money, upgrades, gates and Old Bramble', () => {
  const w = openGarden(2, { seed: 3 });
  run(w, 60);
  w.m.crew.till = 333;
  Object.assign(w.m.pests.bramble, { hp: 80, max: 180, sneezes: 1, state: 1 });
  const data = JSON.parse(JSON.stringify(garden.save(w))), copy = openGarden(2, { seed: 3 });
  assert.ok(JSON.stringify(data).length < 400);
  copy.lawn.own.set(w.lawn.own);
  live(copy).forEach((m, k) => (m.coins = live(w)[k].coins));
  garden.load(copy, data);
  run(copy, 0.1);
  assert.equal(Math.floor(copy.m.crew.till), 333, 'the coins on the mowers are not paid in twice');
  assert.deepEqual(copy.m.beds.mown.slice(1).map((n, k) => Math.abs(n - w.m.beds.mown[k + 1]) < 40), Array(7).fill(true));
  assert.equal(copy.m.garden.bramble, 45);
});

test('in a real room: a lost try gives the next one a free upgrade, also under a new host, and Old Bramble stays', async () => {
  const g = await play({ seats: 2, latency: 30 });
  await g.start({ mode: 'garden', bots: 4 });
  await g.run(4500);
  const info = () => g.clients[1].frame(0).shared.mode, phase = () => g.host().net.shared.lobby.phase, boss = (c) => c.frame(0).movers.some((o) => o.kind === 'bramble');
  const lose = async () => {
    g.world().t = g.world().len - 0.1;
    await g.run(1200);
    assert.equal(phase(), 'results');
    assert.match(g.host().net.shared.lobby.results.subtitle, /Next try: (one|two) free/);
  };
  const again = async () => {
    await Promise.all([...g.clients.map((c) => c.act('rematch')), g.room.advance(500)]);
    await g.run(5000);
    assert.equal(phase(), 'play');
  };
  assert.deepEqual([info().try, info().level.join('')], [1, '00000']);
  // A new host in the middle of the garden: everything is still there.
  assert.ok(boss(g.clients[0]) && boss(g.clients[1]));
  g.room.transfer(1);
  await g.run(5500);
  assert.equal(g.host(), g.clients[1]);
  assert.ok(boss(g.clients[0]) && boss(g.clients[1]) && g.world().movers.includes(g.world().m.pests.bramble), 'Old Bramble is still there');
  await lose();
  await again();
  assert.deepEqual([info().try, info().level.join('')], [2, '10000']);
  await lose();
  // This time somebody else becomes the host on the results screen.
  g.room.transfer(0);
  await g.run(2500);
  assert.equal(phase(), 'results');
  await again();
  assert.deepEqual([info().try, info().level.join('')], [3, '11000']);
  assert.deepEqual(g.room.errors, []);
  g.close();
});

test('two friends through the real netcode: buy, late friend, same lawn', async () => {
  const g = await play({ seats: 2, latency: 50, jitter: 15 });
  await g.start({ mode: 'garden', bots: 4 });
  g.drive.fill(null);
  await g.run(6000);
  const w = g.world(), info = (k) => g.clients[k].frame(0).shared.mode, mine = w.mowers.find((m) => m?.seat === g.clients[1].net.me.id);
  assert.equal(w.mode, 'garden');
  let refused = '';
  await Promise.all([g.clients[1].act('buy', { id: 'power' }).catch((e) => (refused = e.message)), g.run(500)]);
  assert.ok(refused.includes('mat'), refused);
  w.m.crew.till = 5000;
  mine.auto = true; // the host parks the mower on the mat
  Object.assign(mine, { x: w.arena.shop.x, z: w.arena.shop.z });
  const [reply] = await Promise.all([g.clients[1].act('buy', { id: 'width' }), g.run(500)]);
  assert.equal(reply.level, 1);
  assert.ok(info(0).level[1] === 1 && info(1).level[1] === 1 && g.clients[0].frame(0).mowers.every((m) => !m || m.width > 3));
  mowBed(w, 1, 0.9);
  await g.run(600);
  const late = await g.join('Late'), f = late.frame(0), gate = f.arena.props.findIndex((p) => p.bed === 2);
  assert.ok(!f.arena.props[gate].solid && f.shared.mode.open & 2 && f.shared.world.len > GARDEN.length);
  w.frozen = true;
  await g.run(2000);
  for (const c of g.clients) assert.deepEqual(c.debug().mirror.lawn.own, w.lawn.own);
  assert.deepEqual(g.room.errors, []);
  for (const e of g.seen[0]) assert.ok(unpackEvent(packEvent(e)));
  g.close();
});
