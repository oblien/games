// The contract itself: tables, wire sizes, the map and the way back from a checkpoint.
import test from 'node:test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { ANIMALS, HOUSES, ITEM_KINDS, LOADS, LOAD_KINDS, MAX_BODIES, MAX_ITEMS } from '../src/data/rules.js';
import { crowdedMatch } from './helpers.mjs';
import { VILLAGERS, HATS, BIG } from '../src/data/villagers.js';
import { BLUEPRINTS, EFFECTS, cardsFor } from '../src/data/blueprints.js';
import { SEASONS, elements, seasonMs, timetable } from '../src/data/seasons.js';
import { CELLS, MAP_IDS } from '../src/data/maps.js';
import { MODES, OPTIONS, houseCount, houseSize } from '../src/data/modes.js';
import { ANIMAL_MODES, BODY_MODES, BUDGET, packInput, packSnapshot, readInput, readSnapshot, SHARED_KEYS } from '../src/protocol.js';
import { loadMax, loadSpeed, reviveMatch, saveMatch, share } from '../src/sim/state.js';
import { createGround, WHO } from '../src/sim/ground.js';

test('tables agree with each other', () => {
  assert.equal(HOUSES.length, 3);
  assert.equal(VILLAGERS.length, 6);
  for (const v of VILLAGERS) assert.ok(BIG[v.big.id], v.id + ' has numbers for its big move');
  for (const b of BLUEPRINTS) assert.ok(EFFECTS[b.id], b.id + ' has an effect');
  for (const s of [1, 2, 3]) assert.equal(cardsFor(s).length, 3);
  assert.ok(HATS.every((h, i) => !i || h.at > HATS[i - 1].at));
  assert.ok(LOAD_KINDS.length <= 16 && ITEM_KINDS.length <= 16 && BODY_MODES.length <= 32 && ANIMAL_MODES.length <= 16);
  for (const k of Object.keys(ANIMALS)) assert.ok(k === 'bato' || LOADS[k]?.alive, k + ' can be carried');
  for (const o of OPTIONS) assert.ok(o.values.some((v) => v.value === o.default), o.key);
});

test('auto houses give everybody a cousin or a friend', () => {
  for (const mode of MODES) for (let people = 1; people <= 6; people++) {
    const opts = { mode: mode.id, houses: 'auto' }, houses = houseCount(opts, people), size = houseSize(opts, people, houses);
    assert.ok(houses * size >= people, mode.id + ' ' + people);
    assert.ok(houses * size <= 9);
  }
  assert.equal(houseCount({ mode: 'rivals', houses: 'auto' }, 2), 2);
  assert.equal(houseCount({ mode: 'rivals', houses: 'auto' }, 6), 3);
});

test('timetables end with the bell and elements stay in range', () => {
  for (let s = 0; s < 4; s++) for (const mods of [[], ['earlyStorm'], ['bura', 'brook'], ['longTeeth', 'hungryBear']]) {
    const rows = timetable(s, mods), ms = seasonMs(s, mods);
    assert.equal(rows.at(-1).id, 'bell');
    assert.equal(rows.at(-1).at, ms);
    assert.ok(rows.every((r) => r.at >= 0 && r.at <= ms), SEASONS[s].id + mods);
    for (let t = 0; t <= ms; t += 250) {
      const e = elements(s, t, mods);
      for (const k of ['flood', 'brown', 'gust', 'rain', 'storm', 'snow', 'night']) assert.ok(e[k] >= 0 && e[k] <= 1, k);
    }
  }
});

test('the fullest snapshot fits twice over and survives the trip', () => {
  const m = crowdedMatch(), text = packSnapshot(m), back = readSnapshot(text);
  assert.ok(text.length < BUDGET.snapshotGoal, 'snapshot is ' + text.length + ' characters');
  assert.equal(back.bodies.length, MAX_BODIES);
  assert.equal(back.animals.length, m.animals.length);
  assert.equal(back.items.length, MAX_ITEMS);
  for (const [i, b] of back.bodies.entries()) {
    assert.ok(Math.abs(b.x - m.bodies[i].x) < 0.011 && Math.abs(b.z - m.bodies[i].z) < 0.011);
    assert.equal(b.mode, m.bodies[i].mode);
    assert.equal(b.load, m.bodies[i].load);
  }
  assert.deepEqual([...back.mown], [...m.mown].map(Number));
  assert.equal(readSnapshot(text.slice(0, 40)), null);
});

test('shared keys and checkpoint stay inside their budgets', () => {
  const m = crowdedMatch(), pub = share(m);
  assert.deepEqual(Object.keys(pub), SHARED_KEYS);
  for (const [k, v] of Object.entries(pub)) assert.ok(JSON.stringify(v).length < BUDGET.sharedKey, k + ' ' + JSON.stringify(v).length);
  const size = new TextEncoder().encode(JSON.stringify(saveMatch(m))).length;
  assert.ok(size < 6600, 'match part of the checkpoint is ' + size + ' bytes, the lobby needs about 1200 more');
});

test('a new host continues from what it saw', () => {
  const m = crowdedMatch();
  m.bodies[1].load = 'ewe';
  m.animals[3].mode = 'carried';
  m.animals[3].by = 1;
  const saved = JSON.parse(JSON.stringify(saveMatch(m)));
  m.bodies[2].x = 12;
  m.homes[1].stack = 20;
  const back = reviveMatch(saved, JSON.parse(JSON.stringify(share(m))), packSnapshot(m));
  assert.equal(back.bodies[2].x.toFixed(1), '12.0');
  assert.equal(back.homes[1].stack, 20);
  assert.ok(back.bodies[1].ids.includes(3));
  assert.equal(back.t1, m.t1);
  assert.equal(reviveMatch(null), null);
});

test('inputs are checked', () => {
  assert.deepEqual(readInput(packInput(0, 1, 1)), { x: 0, z: 1, hold: 1 });
  for (const bad of [null, {}, [1, 2], [1, 2, 'x'], [NaN, 0, 0], [1.5, 0, 0]]) assert.equal(readInput(bad), undefined);
  const fast = readInput([9000, 9000, 255]);
  assert.ok(Math.hypot(fast.x, fast.z) <= 1.0001);
});

test('loads slow people down, talents help', () => {
  assert.equal(loadSpeed('none', 0), 1);
  assert.equal(loadSpeed('ewe', 1), 0.62);
  assert.ok(loadSpeed('ewe', 1, { eweSlow: 0.4 }) > 0.84);
  assert.ok(loadSpeed('hay', 5) < loadSpeed('hay', 1));
  assert.equal(loadMax('hay', { hay: 2 }), 7);
  assert.equal(loadMax('ewe', { hay: 2 }), 1);
});

for (const id of MAP_IDS) test('map ' + id + ': everything can be reached and nothing overlaps', () => {
  const g = createGround(id), map = g.map, moving = { gates: [true, true, true], holes: [], extra: [], time: 0 };
  assert.equal(CELLS, map.meadows.reduce((n, m) => n + m.cols * m.rows, 0));
  for (let i = 0; i < CELLS; i++) {
    const c = g.cell(i);
    assert.equal(g.cellAt(c.x, c.z), i);
  }
  const reach = (x, z, who) => g.far(0, 4, x, z, who, moving);
  const near = (p, who) => {
    for (let r = 0; r <= 1.7; r += 0.2) for (let a = 0; a < 6.3; a += 0.3) {
      const x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
      if (g.free(x, z, 0.44, who, moving) && Number.isFinite(reach(x, z, who))) return true;
    }
    return false;
  };
  const gates = [];
  map.homes.forEach((home, h) => {
    for (const k of ['larder', 'fire', 'stack', 'pile', 'vat', 'rack']) assert.ok(near(home[k], WHO.body), home.id + ' ' + k);
    for (const p of home.plots) {
      assert.ok(near(p, WHO.body), home.id + ' plot');
      assert.ok(g.free(p.x, p.z, 1.6, WHO.body, moving), home.id + ' plot is free at ' + p.x + ',' + p.z);
    }
    assert.equal(g.foldAt(home.fold.x, home.fold.z), h);
    assert.ok(near(home.fold, WHO.sheep), 'sheep reach the fold of ' + home.id);
    assert.ok(!Number.isFinite(g.far(0, 4, home.fold.x, home.fold.z, WHO.sheep, { ...moving, gates: [false, false, false] })), 'a closed gate stops sheep');
    for (let i = 0; i < 6; i++) {
      const d = g.doorstep(h, i);
      assert.ok(g.free(d.x, d.z, 0.42, WHO.body, moving), home.id + ' doorstep ' + i);
    }
    gates.push(Math.min(...map.homes.filter((_, o) => o !== h).map((o) => g.far(home.gate.x + home.gate.nx, home.gate.z + home.gate.nz, o.gate.x + o.gate.nx, o.gate.z + o.gate.nz, WHO.body, moving))));
  });
  assert.ok(Math.max(...gates) - Math.min(...gates) < 2, 'raids are equally long: ' + gates.map((d) => d.toFixed(1)));
  for (const c of map.clover) assert.ok(near(c, WHO.sheep), 'sheep reach the clover');
  assert.ok(near(map.caravan, WHO.body), 'caravan');
  assert.ok(g.onCliff(-5, -15) && !g.onCliff(0, -15) && !g.onCliff(0, -24));
  assert.ok(g.height(0, -25) > 3.7 && Math.abs(g.height(0, 0)) < 0.01);
});

test('every counted deed is in the list of the awards, every event in the contract', async () => {
  const { STATS } = await import('../src/data/stats.js'), { EVENTS } = await import('../src/protocol.js');
  const dir = new URL('../src/sim/', import.meta.url), files = fs.readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.js'));
  for (const f of files) {
    const code = fs.readFileSync(new URL(f, dir), 'utf8');
    for (const [, key] of code.matchAll(/\bcount\(\w+, '(\w+)'/g)) assert.ok(key in STATS, f + ' counts ' + key + ', unknown to src/data/stats.js');
    for (const [, name] of code.matchAll(/\bemit\('(\w+)'/g)) assert.ok(name in EVENTS, f + ' sends ' + name + ', unknown to EVENTS in src/protocol.js');
  }
});
