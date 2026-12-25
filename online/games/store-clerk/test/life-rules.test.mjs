// Shoppers, slips, Mr. Crumb, thieves, awards and bots, one rule at a time.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeRoom } from './life-kit.mjs';
import { CS, NS, PHASE } from '../src/protocol.js';
import { AWARDS, STATS } from '../src/data/awards.js';
import { LINES } from '../src/data/lines.js';
import { NPC, isShopper } from '../src/data/people.js';
import { MAP_IDS, MAPS } from '../src/data/maps.js';
import { BOSS, CREW, SHIFT } from '../src/data/shift.js';
import { GOOD } from '../src/data/goods.js';
import { createSim, loadMap, makeClerk, placeClerk, npcOf } from '../src/sim/state.js';
import { addSpill, knock } from '../src/sim/api.js';
import { trigger } from '../src/life/index.js';
import { giveAwards, blank } from '../src/life/score.js';
import { spawnShopper, laugh } from '../src/life/shoppers.js';
import { startThief } from '../src/life/trouble.js';
import { refreshNav, steer, travel } from '../src/life/nav.js';

/** An open store in which nothing happens by itself. */
function quietStore({ seed = 1, humans = 2, store = 'corner-shop', drive = false, opts = {} } = {}) {
  const R = makeRoom({ seed, humans, drive, opts: { store, length: 'day', helpers: 'none', ...opts } });
  R.open();
  const S = R.S;
  S.life.dir.arrive = 1e9;
  S.life.dir.i = 99;
  S.life.dir.van = 0;
  S.life.dir.spill = S.life.dir.shelf = 1e12;
  S.life.noForget = true;
  S.round.closesAt += 600000;
  R.record = true;
  return R;
}
const names = (R) => R.events.map((e) => e[1]);

test('every shopper leaves in the end, served or not', () => {
  const R = quietStore({ humans: 2, drive: true }), S = R.S;
  for (let i = 0; i < 6; i++) spawnShopper(S), R.step(40);
  assert.ok(R.until((W) => !W.npcs.length, 90), 'served by the crew: ' + S.npcs.map((n) => n.b.mode));
  assert.ok(R.counts.sale >= 4, 'sales ' + R.counts.sale);
  // And with nobody at the till.
  const Q = quietStore({ humans: 1 }), T = Q.S;
  placeClerk(T, T.clerks[0], T.layout.w - 1.5, T.layout.d - 1.5);
  for (let i = 0; i < 5; i++) spawnShopper(T), Q.step(20);
  assert.ok(Q.until((W) => !W.npcs.length, 150), 'nobody helps: ' + T.npcs.map((n) => n.b.mode));
  assert.equal(Q.counts.sale ?? 0, 0);
});

test('patience, slips, a raging shopper and an apology', () => {
  const R = quietStore({ humans: 1 }), S = R.S, c = S.clerks[0];
  for (const r of S.racks) r.slots.fill(0);
  const n = spawnShopper(S, { kind: NPC.REGULAR, list: [GOOD.milk] });
  assert.ok(R.until(() => n.b.mode === 'wait', 20));
  assert.ok(R.until(() => n.ask, 6), 'says excuse me');
  assert.ok(names(R).includes('excuse'));
  n.b.pat = 0.05;
  n.b.raged = true; // straight to the door
  R.step(5);
  assert.equal(n.b.mode, 'storm');
  assert.equal(S.slips[0], 1);
  assert.ok(R.until(() => !npcOf(S, n.id), 20));
  // Rage: hold GRAB next to them.
  const m = spawnShopper(S, { kind: NPC.REGULAR, list: [GOOD.milk] });
  assert.ok(R.until(() => m.b.mode === 'wait', 20));
  S.rng.chance = ((old) => (p) => (p === SHIFT.rageShare ? true : old(p)))(S.rng.chance);
  m.b.pat = 0.05;
  R.step(5);
  assert.equal(m.b.mode, 'rage');
  for (let i = 0; i < 90 && m.b.mode === 'rage'; i++) {
    if (Math.hypot(c.x - m.x, c.z - m.z) > 1.4 && c.st === CS.WALK) placeClerk(S, c, m.x + 0.9, m.z);
    c.hold = null;
    R.inputs[R.seats[0].id] = { m: [0, 0], y: 0, b: 1 };
    R.step();
  }
  assert.ok(names(R).includes('calm'), 'an apology ends it');
  assert.equal(S.slips[0], 1);
});

test('laughter refills patience, eight happy shoppers tear up a slip, too many slips close the store', () => {
  const R = quietStore({ humans: 2, drive: true }), S = R.S, n = spawnShopper(S);
  R.step(60);
  n.b.pat = 3;
  laugh(S, n.x, n.z);
  assert.ok(n.b.pat > 9);
  S.slips[0] = 2;
  S.life.happy[0] = SHIFT.happyRow - 1;
  assert.ok(R.until(() => S.slips[0] === 1, 60), 'torn');
  assert.ok(names(R).includes('torn') && names(R).includes('happy'));
  S.slips[0] = S.round.limit;
  R.step(2);
  assert.equal(S.round.phase, PHASE.CLOSING);
  assert.ok(names(R).includes('shut'));
  assert.ok(R.until(() => S.round.phase === PHASE.RESULTS, 20));
  assert.equal(S.round.result.stars, 0);
});

test('Mr. Crumb blames whoever is closest and THE TRUTH knows who it was', () => {
  const R = quietStore({ seed: 4, humans: 3 }), S = R.S, [a, b, d] = S.clerks;
  trigger(S, 'boss');
  assert.ok(R.until(() => S.life.boss?.npc >= 0, 10));
  const boss = npcOf(S, S.life.boss.npc);
  const put = () => {
    // The culprit stands far away, an innocent colleague right next to it.
    boss.yaw = 0;
    const spot = { x: boss.x + Math.sin(boss.yaw) * 2.4, z: boss.z + Math.cos(boss.yaw) * 2.4 };
    return spot;
  };
  R.step(60);
  const spot = put();
  for (const c of S.clerks) placeClerk(S, c, S.layout.w - 1.4, S.layout.d - 1.4);
  const s = addSpill(S, 0, spot.x, spot.z, a.id);
  assert.ok(R.until(() => S.life.boss?.mode === 'stop' || S.life.boss?.mode === 'point', 20), 'he sees it');
  placeClerk(S, b, s.x + 1, s.z);
  placeClerk(S, d, s.x + 2.4, s.z + 0.4);
  assert.ok(R.until(() => names(R).includes('blamed'), 5));
  const row = R.events.find((e) => e[1] === 'blamed')[2];
  assert.equal(row.who, b.id, 'the closest one');
  assert.equal(row.by, a.id, 'the one who did it');
  assert.ok(b.fx & 1, 'wears the hen');
  assert.deepEqual(S.life.blames[0], { what: 'spill', n: row.n, blamed: b.id, by: a.id });
  assert.equal(S.life.stats[a.id].framed, 1);
  assert.equal(S.life.stats[b.id].blamed, 1);
  assert.equal(row.cost, BOSS.fine);
  // Nobody near: the store pays more.
  R.events.length = 0;
  S.spills.length = 0;
  S.life.boss.done = [];
  for (const c of S.clerks) placeClerk(S, c, S.layout.w - 1.4, S.layout.d - 1.4), (c.fx |= 0);
  addSpill(S, 2, boss.x + Math.sin(boss.yaw) * 2, boss.z + Math.cos(boss.yaw) * 2, d.id);
  if (R.until(() => names(R).includes('blamed'), 25)) {
    const last = R.events.find((e) => e[1] === 'blamed')[2];
    if (last.who < 0) assert.equal(last.cost, BOSS.nobody);
  }
  assert.ok(R.until(() => !S.life.boss, 60), 'he goes home');
  assert.ok(!S.npcs.some((n) => n.kind === NPC.BOSS));
});

test('a thief runs with the goods, and any knock brings them back', () => {
  const R = quietStore({ humans: 1 }), S = R.S, c = S.clerks[0];
  placeClerk(S, c, S.layout.w - 1.4, S.layout.d - 1.4);
  const stock = () => S.racks.reduce((n, r) => n + r.slots.filter((s) => s).length, 0), before = stock();
  const n = startThief(S);
  assert.ok(R.until(() => names(R).includes('thief'), 30), 'takes something');
  assert.ok(stock() < before);
  assert.ok(R.until(() => n.b.mode === 'run', 12), 'runs');
  knock(S, n, { x: 1, z: 0, power: 1.2, by: c.id, how: 'shove' });
  R.step(2);
  assert.ok(names(R).includes('caught'));
  assert.equal(stock() + S.items.filter((i) => i.t < 11).length, before, 'goods are back');
  assert.equal(S.life.stats[c.id].thieves, 1);
  const m = startThief(S);
  const cash = (S.cash[0] = 500);
  assert.ok(R.until(() => !npcOf(S, m.id), 60), 'the second one gets away');
  assert.ok(S.cash[0] < cash);
  assert.ok(names(R).includes('gone'));
});

test('everybody gets one sticker, never the same twice, for 1 to 8 clerks', () => {
  const rng = createSim(7).rng, ids = new Set(AWARDS.map((a) => a.id));
  for (let crew = 1; crew <= 8; crew++)
    for (let k = 0; k < 60; k++) {
      const list = Array.from({ length: crew }, (_, i) => i), quiet = k % 4 === 0;
      const stats = Object.fromEntries(list.map((id) => [id, Object.fromEntries(STATS.map((s) => [s, quiet ? 0 : rng.chance(0.4) ? 0 : rng.int(0, 60)]))]));
      if (k % 5 === 0) delete stats[0];
      const out = giveAwards(stats, list);
      assert.equal(out.length, crew);
      assert.equal(new Set(out.map((a) => a.clerk)).size, crew);
      assert.equal(new Set(out.map((a) => a.id)).size, crew, JSON.stringify(out));
      for (const a of out) assert.ok(ids.has(a.id) && Number.isFinite(a.n));
    }
  // The most extreme one is recognised.
  const stats = { 0: { ...blank(), value: 90 }, 1: { ...blank(), downs: 9, value: 20 }, 2: { ...blank(), beeps: 20, bestBeeps: 12, value: 60 } };
  assert.deepEqual(giveAwards(stats, [0, 1, 2]).map((a) => a.id), ['day', 'bag', 'beep']);
});

test('loudspeaker: five seconds apart, never twice in a row, only known lines', () => {
  const R = makeRoom({ seed: 21, humans: 3, drive: true, opts: { store: 'corner-shop', length: 'day', helpers: 'none' } });
  R.open();
  R.record = true;
  R.until((S) => S.round.phase === PHASE.RESULTS, 200);
  const said = R.events.filter((e) => e[1] === 'say');
  assert.ok(said.length > 6 && said.length < 34, 'lines ' + said.length);
  said.forEach(([t, , d], i) => {
    assert.ok(LINES[d.id]?.text[d.v], d.id + d.v);
    for (const [, key] of LINES[d.id].text[d.v].matchAll(/\{(\w+)\}/g)) assert.ok(d.a[key] !== undefined && d.a[key] !== -1, `${d.id} needs ${key}`);
    if (i) assert.ok(t - said[i - 1][0] >= 4900 && said[i - 1][2].id + said[i - 1][2].v !== d.id + d.v);
  });
});

test('ways: from everywhere to everywhere on all maps, also with shelves on the floor', () => {
  for (const id of MAP_IDS) {
    const S = createSim(6);
    S.clerks.push(makeClerk(0, 's'));
    loadMap(S, id);
    S.env.gate = false;
    for (let round = 0; round < 2; round++) {
      if (round) S.racks.forEach((r, i) => i % 3 === 0 && S.layout.racks[i].kind === 'shelf' && (r.tilt = 90));
      refreshNav(S);
      for (const spot of [...S.layout.tills.map((t) => t.clerk), ...S.layout.doors, ...S.layout.racks.map((r) => r.stands[0])]) {
        if (!spot) continue;
        const way = travel(S, S.layout.spawns[0], spot);
        assert.ok(round ? way < 99 : way < 70, `${id} ${JSON.stringify(spot)} ${way}`);
        assert.ok(steer(S, { ...S.layout.spawns[0], id: 1 }, spot, {}).left < 99);
      }
    }
  }
});

test('helpers are never stuck for five seconds on any map, and they do sell', () => {
  for (const id of MAP_IDS.filter((m) => MAPS[m].modes.length)) {
    const mode = MAPS[id].modes[0], R = makeRoom({ seed: 31, humans: 1, drive: true, opts: { mode, store: id, length: 'day', helpers: '3' } }), S = R.S;
    R.open();
    assert.equal(S.round.map, id);
    const spot = {};
    let worst = 0;
    for (let k = 0; k < 30 * 34; k++) {
      R.step();
      if (S.round.phase !== PHASE.OPEN) break;
      for (const c of S.clerks) {
        // Wants to walk but does not move.
        const wants = Math.hypot(...(S.inputs[c.id]?.m ?? [0, 0])) > 0.45 && c.st === CS.WALK, p = (spot[c.id] ??= { x: c.x, z: c.z, t: 0 });
        if (!wants || Math.hypot(c.x - p.x, c.z - p.z) > 0.6) spot[c.id] = { x: c.x, z: c.z, t: 0 };
        else worst = Math.max(worst, (p.t += 1 / 30));
      }
    }
    assert.ok(worst < 5, `${id}: stuck for ${worst.toFixed(1)} s`);
    assert.ok((R.counts.sale ?? 0) + (R.counts.scan ?? 0) > 1, `${id} sold ${R.counts.sale}`);
    assert.ok(S.npcs.filter((n) => isShopper(n.kind) && n.st !== NS.CARRIED).length <= CREW.inStore[8] + 6);
  }
});
