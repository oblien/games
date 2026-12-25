// Showdown and Rival Road: rounds, stakes, shrinking ground, one hit, hecklers, twists.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG } from '../src/config.js';
import { think } from '../src/bots/index.js';
import { HERO_IDS } from '../src/data/heroes.js';
import { HECKLE, ROAD, SHOWDOWN } from '../src/data/modes.js';
import { modeOf } from '../src/modes/index.js';
import { tomatoSpeed } from '../src/modes/hecklers.js';
import { hurt, warpArcher } from '../src/sim/combat.js';
import { hatError } from '../src/sim/hats.js';
import { act, addArcher, createWorld, stepWorld } from '../src/sim/world.js';
import { botMatch } from './helpers.mjs';

const still = () => ({ mx: 0, mz: 0, yaw: 0, pitch: 0 }), TICK = 1000 / CFG.TICK;
function scene({ size = 1, map = 'aqueduct', opts = {}, seed = 3, mode = 'showdown', hands = still } = {}) {
  const def = modeOf(mode), w = createWorld({ map, mode: def, seed, rules: def.rules });
  for (let i = 0; i < size * 2; i++) addArcher(w, { name: 'P' + i, team: i % 2, hero: HERO_IDS[i] }).person = opts.people !== false; // people, but with a body of their own on the host
  def.start(w, opts);
  w.log = [];
  // What a test did by hand since the last step counts as well: note() before the events are cleared.
  const note = () => { for (const [name, d] of w.events.splice(0)) w.log.push({ name, t: w.time, ...d }); };
  w.go = (seconds, until = null) => {
    for (let i = 0; i < Math.round(seconds * CFG.TICK); i++) {
      note();
      w.time += TICK;
      stepWorld(w, 1 / CFG.TICK, hands);
      note();
      assert.equal(hatError(w), 0, 'hats got lost');
      if (until?.()) return true;
    }
    return !until;
  };
  w.found = (name, test = () => true) => w.log.filter((e) => e.name === name && test(e));
  return w;
}
const status = (w) => w.mode.status(w);
const out = (w, a, by) => ((a.safeUntil = 0), hurt(w, a, 500, { by, kind: 'arrow' }));
const fight = (w) => assert.ok(w.go(8, () => status(w).phase === 'fight'));

test('a round: three hats each on the head, no return, the stake changes sides, a bald side has lost', () => {
  const w = scene(), [blue, red] = w.archers;
  assert.deepEqual([status(w).phase, status(w).round, status(w).stake, status(w).hats], ['ready', 1, 1, [3, 3]]);
  assert.deepEqual([blue.hats.length, red.hats.length], [3, 3]);
  act(w, blue, 'shot', { n: 1, t: w.time, v: w.time, x: blue.x, y: blue.y, z: blue.z, a: 0, p: 0, d: 500, k: '' });
  assert.equal(w.arrows.length, 0, 'arrows wait for the signal');
  fight(w);
  out(w, red, blue);
  w.go(1);
  assert.deepEqual([status(w).phase, status(w).won, status(w).hats], ['after', 0, [4, 2]]);
  assert.equal(blue.hats.length, 4, 'the stake jumps onto the head of the winner');
  w.go(2);
  assert.ok(!red.alive, 'nobody returns within a round');
  fight(w);
  assert.deepEqual([status(w).round, status(w).stake], [2, 1]);
  assert.ok(red.alive && !red.out);
  assert.equal(red.hats.length, 2);
  assert.ok(red.lent, 'a crate arrow for the side that lost');
  assert.equal(blue.lent, null);
  for (let i = 0; i < 2; i++) {
    out(w, red, blue);
    w.go(1);
    if (i < 1) fight(w);
  }
  assert.ok(w.go(6, () => w.result));
  assert.deepEqual(w.result, { win: 0, why: 'bald', score: [6, 0] });
});

test('stakes go up, after eight rounds the hats decide, level hats go to defeats', () => {
  const w = scene(), [blue, red] = w.archers, stakes = [];
  for (let i = 0; i < 8; i++) {
    fight(w);
    stakes.push(status(w).stake);
    // Red, blue, red, blue: nobody ever gets far ahead.
    const loser = status(w).hats[0] > status(w).hats[1] || (status(w).hats[0] === status(w).hats[1] && i % 2) ? blue : red;
    if (i === 7) assert.ok(status(w).stake >= Math.max(...status(w).hats), 'everything at stake');
    out(w, loser, loser === blue ? red : blue);
    w.go(1);
  }
  assert.deepEqual(stakes.slice(0, 7), [1, 1, 1, 1, 2, 2, 2]);
  assert.ok(w.go(6, () => w.result));
  assert.equal(w.result.why, 'bald', 'the last round is about everything');
  const v = scene();
  for (let i = 0; i < 8; i++) {
    fight(v);
    if (i === 0) out(v, v.archers[1], v.archers[0]);
    else for (const a of v.archers) out(v, a, null);
    v.go(1);
    if (i) assert.equal(status(v).won, -1, 'both down is a draw');
  }
  assert.ok(v.go(6, () => v.result));
  assert.deepEqual([v.result.win, v.result.why, v.result.score], [0, 'hats', [4, 2]]);
});

test('the Aqueduct shakes for two seconds and falls at 15, 25 and 35 s, one hit wins from 45 s, a draw at 60 s', () => {
  const w = scene({ size: 2 }), [blue, red, blue2, red2] = w.archers;
  fight(w);
  const t0 = w.time;
  warpArcher(w, blue, 19, 0, 0, 'test');
  warpArcher(w, red, 0.5, 0, 2.5, 'test');
  warpArcher(w, blue2, -2, 0, -2.5, 'test');
  warpArcher(w, red2, 3, 0, -2.5, 'test');
  assert.ok(w.map.bounds.x1 > 20);
  w.go(17);
  assert.ok(!blue.alive, 'whoever stands there falls');
  assert.equal(blue.c.falls, 1);
  w.go(29);
  const seg = w.found('segment');
  assert.deepEqual(seg.map((e) => [e.n, e.on]), [[1, 1], [1, 2], [2, 1], [2, 2], [3, 1], [3, 2]]);
  for (const [i, s] of [13, 15, 23, 25, 33, 35].entries()) assert.ok(Math.abs(seg[i].t - t0 - s * 1000) < 70, i + ': ' + (seg[i].t - t0));
  assert.equal(w.cut, 3);
  const v = scene();
  fight(v);
  const start = v.time;
  warpArcher(v, v.archers[0], -2, 0, 2.5, 'test');
  warpArcher(v, v.archers[1], 2, 0, -2.5, 'test');
  v.go(44.8);
  assert.equal(status(v).onehit, 0);
  v.go(0.4);
  assert.equal(status(v).onehit, 1);
  assert.ok(v.mods.oneHit);
  assert.ok(v.go(16, () => status(v).phase === 'after'));
  assert.ok(Math.abs(v.time - start - 60000) < 100);
  assert.deepEqual([status(v).won, status(v).hats], [-1, [3, 3]]);
});

test('Arrow Rain closes in on Sun Court and hurts outside, 15 a second', () => {
  const w = scene({ size: 3, map: 'sunCourt' }), a = w.archers[0];
  fight(w);
  w.go(12);
  const rain = w.zones.find((z) => z.k === 'rain');
  assert.ok(rain && rain.r2 < rain.r, 'announced before it moves');
  warpArcher(w, a, 3, 0, 24, 'test');
  a.hp = 100;
  w.go(8.6);
  const hp = a.hp;
  assert.ok(hp < 100);
  w.go(2);
  assert.ok(Math.abs(hp - a.hp - 30) < 7, 'lost ' + (hp - a.hp));
  assert.ok(w.archers[1].alive);
});

test('hecklers: a tomato every 2.5 s, a push without damage, boo and cheer', () => {
  const w = scene({ size: 2 }), [a, b, , c] = w.archers;
  fight(w);
  out(w, a, b);
  w.go(HECKLE.sit + 0.7);
  assert.ok(a.out, 'he sits on the wall');
  assert.equal(w.found('sit').length, 1);
  const seats = w.map.seats, at = seats.reduce((best, s, i) => (Math.hypot(s.x - b.x, s.z - b.z) < Math.hypot(seats[best].x - b.x, seats[best].z - b.z) ? i : best), 0), seat = seats[at], v = tomatoSpeed(w.map);
  let hit = null;
  // Try some angles, one of them must reach him.
  for (let k = 0; k < 8 && !hit; k++) {
    const d = Math.hypot(b.x - seat.x, b.z - seat.z), rise = b.y + 1 - seat.y, g = CFG.GRAVITY, root = v ** 4 - g * (g * d * d + 2 * rise * v * v);
    assert.ok(root > 0, 'every place can be reached');
    const hp = b.hp, throwIt = () => act(w, a, 'tomato', { a: Math.atan2(b.z - seat.z, b.x - seat.x), p: Math.atan2(v * v - Math.sqrt(root), g * d), s: at });
    throwIt();
    throwIt();
    w.go(2.6, () => (hit = w.found('splat', (e) => e.i === b.slot)[0]));
    if (hit) assert.equal(b.hp, hp, 'no damage');
  }
  assert.ok(hit, 'a tomato hit');
  assert.equal(a.c.tomatoes, 1);
  const list = w.found('tomato', (e) => e.i === a.slot);
  for (let i = 1; i < list.length; i++) assert.ok(list[i].t - list[i - 1].t >= 2300, 'not faster than 2.5 s');
  const ult = w.archers[2].ult;
  act(w, a, 'yell', { k: 'cheer' });
  w.go(0.1);
  assert.equal(w.found('yell', (e) => e.i === a.slot && e.k === 'cheer').length, 1);
  assert.ok(w.archers[2].ult >= ult + 1, 'the mate feels it');
  assert.ok(c.alive);
});

test('late guests wait on the wall, uneven sides get a bot, and it goes again', () => {
  const w = scene({ size: 1, hands: think });
  assert.equal(w.mode.lateJoin(w), 'wait');
  fight(w);
  const late = addArcher(w, { name: 'Late', team: 0, hero: 'kite', person: true });
  late.out = true;
  w.go(1);
  assert.equal(status(w).alive[0] <= 1, true);
  assert.ok(w.go(75, () => status(w).round === 2));
  const field = w.archers.filter((a) => !a.free);
  assert.ok(late.alive && !late.out, 'he plays the next round');
  assert.deepEqual([0, 1].map((t) => field.filter((a) => a.team === t).length), [2, 2]);
  assert.equal(field.filter((a) => !a.person).length, 1);
  // He leaves again: the filler has to go, too.
  Object.assign(late, { free: true, out: true, alive: false });
  w.lost += late.hats.splice(0).length;
  assert.ok(w.go(75, () => status(w).round === 3 || w.result));
  if (!w.result) assert.deepEqual([0, 1].map((t) => w.archers.filter((a) => !a.free && a.team === t).length), [1, 1]);
});

test('a new host in the middle of a round shows the same status', () => {
  let done = 0;
  const w = botMatch({ mode: 'showdown', map: 'aqueduct', size: 2, seed: 4, each(w) {
    if (done || w.m.phase !== 'fight' || w.time - w.m.t0 < 16000) return;
    done = 1;
    const json = JSON.parse(JSON.stringify(w.mode.save(w))), v = createWorld({ map: w.map.id, mode: w.mode, seed: 9, time: w.time, rules: w.mode.rules });
    for (const a of w.archers) Object.assign(addArcher(v, { name: a.name, team: a.team, hero: a.hero }), { alive: a.alive, out: a.out, x: a.x, y: a.y, z: a.z });
    v.cut = w.cut;
    v.mode.load(v, json);
    assert.deepEqual(JSON.parse(JSON.stringify(v.mode.status(v))), JSON.parse(JSON.stringify(w.mode.status(w))));
    for (let i = 0; i < 70 * CFG.TICK && v.m.round === json.round; i++) (v.time += TICK), stepWorld(v, 1 / CFG.TICK, think), (v.events.length = 0);
    assert.ok(v.m.round > json.round || v.result, 'and goes on');
  } });
  assert.ok(done && w.result);
});

test('whole matches with bots end, no hat is ever lost, rounds have winners', () => {
  let rounds = 0, draws = 0;
  for (const [size, map, seed] of [[1, 'aqueduct', 1], [2, 'aqueduct', 2], [3, 'sunCourt', 3]]) {
    const w = botMatch({ mode: 'showdown', size, map, seed, maxSeconds: 700, each(w) {
      assert.equal(hatError(w), 0);
      for (const [name, e] of w.events) if (name === 'phase' && e.p === 'after') rounds++, (draws += e.t < 0 ? 1 : 0);
    } });
    assert.ok(w.result, 'stuck ' + size + ' ' + map);
  }
  assert.ok(rounds >= 9 && draws <= rounds * 0.25, draws + ' of ' + rounds + ' rounds were draws');
});

test('Rival Road: every rival with his hero, his level and his twist', () => {
  for (const [i, r] of ROAD.entries()) {
    const w = scene({ mode: 'road', opts: { rival: i, people: false } });
    const [me, rival] = w.archers;
    assert.equal(status(w).road.i, i);
    assert.equal(rival.hero, r.hero);
    assert.equal(rival.level, r.level);
    assert.equal(me.team, 0);
    fight(w);
    const on = { boom: w.mods.boom === 1, heads: w.mods.head > 1, ice: w.mods.grip < 1, moon: w.mods.gravity < 1, onehit: w.mods.oneHit, brambles: true, fake: rival.ult >= 100 }[r.twist];
    if (r.twist) assert.ok(on, r.twist);
    if (r.twist === 'brambles') w.go(17), assert.ok(w.zones.some((z) => z.k === 'bramble'));
    out(w, rival, me);
    w.go(1);
    fight(w);
    if (r.twist === 'moon') assert.ok(w.mods.gravity < 1, 'also in the next round');
    if (i) continue;
    for (let k = 0; k < 2; k++) out(w, rival, me), w.go(1), k || fight(w);
    assert.ok(w.go(6, () => w.result));
    assert.deepEqual(w.result.road, { i: 0, won: 1 });
  }
  assert.equal(SHOWDOWN.rounds, 8);
});
