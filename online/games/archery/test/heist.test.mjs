// Hat Heist: every rule once, in small scenes with archers who stand still, then whole matches with bots.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG } from '../src/config.js';
import { HERO, HERO_IDS } from '../src/data/heroes.js';
import { HAT_INDEX } from '../src/data/hats.js';
import { DECREES, HEIST } from '../src/data/modes.js';
import { modeOf } from '../src/modes/index.js';
import { hurt, warpArcher } from '../src/sim/combat.js';
import { hatError, makeHat } from '../src/sim/hats.js';
import { addArcher, createWorld, stepWorld } from '../src/sim/world.js';
import { botMatch } from './helpers.mjs';

const still = () => ({ mx: 0, mz: 0, yaw: 0, pitch: 0 }), TICK = 1000 / CFG.TICK;
/** A match with bots that never move. go(seconds) plays on and collects the events. */
function scene({ size = 1, map = 'sunCourt', opts = {}, seed = 3 } = {}) {
  const def = modeOf('heist'), w = createWorld({ map, mode: def, seed, rules: def.rules });
  for (let i = 0; i < size * 2; i++) addArcher(w, { name: 'P' + i, team: i % 2, hero: HERO_IDS[i] });
  def.start(w, opts);
  w.log = [];
  w.go = (seconds, until = null) => {
    for (let i = 0; i < Math.round(seconds * CFG.TICK); i++) {
      w.events.length = 0;
      w.time += TICK;
      stepWorld(w, 1 / CFG.TICK, still);
      for (const [name, d] of w.events) w.log.push({ name, t: w.time, ...d });
      assert.equal(hatError(w), 0, 'hats got lost');
      if (until?.()) return true;
    }
    return !until;
  };
  w.found = (name, test = () => true) => w.log.filter((e) => e.name === name && test(e));
  return w;
}
const put = (w, a, x, z) => warpArcher(w, a, x, 0, z, 'test');
const home = (w, a, team = a.team) => put(w, a, w.stands[team].x, w.stands[team].z);
/** Give an archer hats of somebody (15: of nobody). */
const load = (w, a, n, o = 15) => { for (let i = 0; i < n; i++) a.hats.push(makeHat(w, 0, o)); };
const score = (w) => w.mode.status(w).score;

test('banking: one hat every 0.3 s, the own hat stays, a hit makes a pause', () => {
  const w = scene(), [blue, red] = w.archers;
  load(w, blue, 3, red.slot);
  home(w, blue);
  w.go(0.2);
  assert.deepEqual(score(w), [0, 0]);
  w.go(0.12);
  assert.deepEqual(score(w), [1, 0]);
  blue.safeUntil = 0;
  hurt(w, blue, 1, { by: red, kind: 'arrow' });
  w.go(0.45);
  assert.deepEqual(score(w), [1, 0], 'a hit pauses the banking');
  w.go(0.8);
  assert.deepEqual(score(w), [3, 0]);
  assert.equal(blue.hats.length, 1, 'his own hat stays on');
  assert.equal(blue.c.banked, 3);
  assert.deepEqual(w.found('bank').map((e) => e.row), [1, 2, 3]);
});

test('robbing: only the leaders, one hat every 0.9 s, four per visit, and the loot is worth points', () => {
  const w = scene(), [blue, red] = w.archers;
  home(w, red, 0);
  w.go(1.2);
  assert.equal(w.found('rob').length, 0, 'a tie keeps both gates shut');
  put(w, red, 32, 16.5);
  load(w, blue, 6, red.slot);
  home(w, blue);
  w.go(2.2);
  assert.deepEqual(score(w), [6, 0]);
  assert.deepEqual(w.stands.map((s) => s.open), [true, false]);
  put(w, blue, 32, 16);
  home(w, red, 0);
  w.go(0.8);
  assert.deepEqual(score(w), [6, 0]);
  w.go(5);
  assert.deepEqual(score(w), [2, 0], 'four per visit');
  assert.equal(red.c.robbed, 4);
  home(w, red);
  w.go(1.8);
  assert.deepEqual(score(w), [2, 4], 'a visit is a swing of eight');
});

test('target, clock, last call with both gates open and quick banking', () => {
  const w = scene(), [blue, red] = w.archers;
  load(w, blue, HEIST.target[1], red.slot);
  home(w, blue);
  w.go(4);
  assert.deepEqual(w.result, { win: 0, why: 'target', score: [HEIST.target[1], 0] });
  const v = scene({ opts: { decrees: false } }), [b, r] = v.archers;
  v.go(209.9);
  assert.equal(v.found('lastcall').length, 0);
  v.go(0.3);
  assert.equal(v.found('lastcall').length, 1);
  assert.equal(v.mode.status(v).last, 1);
  assert.deepEqual(v.stands.map((s) => s.open), [true, true]);
  load(v, r, 2, b.slot);
  home(v, r);
  v.go(0.25 + 0.15 + 0.1);
  assert.deepEqual(score(v), [0, 2], 'twice as fast');
  v.go(40);
  assert.equal(v.result.why, 'time');
  assert.equal(v.result.win, 1);
  assert.equal(v.found('decree').length, 0, 'decrees are off');
});

test('three decrees at 1:00, 2:00 and 3:00, each announced, begun and ended, none twice', () => {
  const seen = new Set();
  for (const seed of [1, 2, 3, 4]) {
    const w = scene({ seed });
    let mods = 0;
    w.go(200, () => {
      const dec = w.mode.status(w).dec;
      if (dec && w.time > dec.from && DECREES[dec.k].mods) for (const k in DECREES[dec.k].mods) assert.equal(w.mods[k], DECREES[dec.k].mods[k], dec.k), mods++;
      return false;
    });
    const list = w.found('decree', (e) => e.on === 2);
    assert.equal(list.length, 3);
    assert.equal(new Set(list.map((e) => e.k)).size, 3);
    list.forEach((e, i) => assert.ok(Math.abs(e.t - (i + 1) * 60000) < 100, 'at ' + e.t));
    for (const e of list) {
      const before = w.found('decree', (x) => x.k === e.k && x.on === 1)[0], after = w.found('decree', (x) => x.k === e.k && x.on === 0)[0];
      assert.ok(e.t - before.t >= 1400 && after.t - e.t >= 4900, e.k);
      seen.add(e.k);
    }
    assert.deepEqual([w.mods.head, w.mods.gravity, w.mods.grip, w.mods.boom, w.mods.roll], [1, 1, 1, 0, 1], 'everything is as before');
    assert.ok(mods > 0);
  }
  assert.ok(seen.size >= 5, [...seen].join());
});

test('the crown: always next when one side leads by six, a light for five seconds, worth five, never fades', () => {
  const w = scene({ map: 'fountainSquare' }), [blue, red] = w.archers;
  load(w, blue, 6, red.slot);
  home(w, blue);
  w.go(58);
  put(w, blue, blue.x + 3, blue.z);
  w.go(3);
  assert.equal(w.mode.status(w).dec.k, 'crown');
  const light = w.zones.find((z) => z.k === 'light');
  assert.ok(light, 'a light shows the place');
  assert.equal(w.loose.length, 0);
  w.go(5);
  const crown = w.loose.find((h) => h.k === HAT_INDEX.golden);
  assert.ok(crown && Math.hypot(crown.x - light.x, crown.z - light.z) < 0.1);
  w.go(20);
  assert.ok(w.loose.includes(crown), 'it waits');
  put(w, red, crown.x, crown.z);
  w.go(0.2);
  home(w, red);
  w.go(0.5);
  assert.deepEqual(score(w), [6, 5]);
  assert.equal(red.c.banked, 5);
});

test('chickens carry a hat for whoever catches or shoots them', () => {
  const w = scene({ size: 2 }), [a, , b] = w.archers;
  w.m.d.order = ['chickens'];
  w.m.d.at = [w.time + 1600];
  w.go(4);
  const hens = w.movers.filter((m) => m.k === 'chicken');
  assert.equal(hens.length, DECREES.chickens.count);
  const before = a.hats.length;
  assert.ok(w.go(6, () => {
    const m = w.movers.find((x) => x.k === 'chicken' && x.y <= 0);
    if (m && a.hats.length === before) put(w, a, m.x, m.z);
    return a.hats.length > before;
  }), 'touched one');
  assert.ok(b.alive);
  w.go(20);
  assert.equal(w.movers.length, 0, 'the others run home');
});

test('pies heal and come back after 18 s, crates lend the special of somebody else for one shot', () => {
  const w = scene(), [a] = w.archers, pie = w.pickups.find((p) => p.k === 'pie'), crate = w.pickups.find((p) => p.k === 'crate');
  put(w, a, pie.x, pie.z);
  w.go(0.2);
  assert.ok(pie.on, 'nobody needs a pie with full health');
  a.hp = 30;
  w.go(0.1);
  assert.equal(Math.round(a.hp), 80);
  assert.ok(!pie.on);
  w.go(17.5);
  assert.ok(!pie.on);
  put(w, a, crate.x, crate.z);
  w.go(1);
  assert.ok(pie.on);
  assert.ok(a.lent && a.lent !== HERO[a.hero].special.id);
  assert.equal(w.found('take').length, 2);
  assert.equal(w.found('take')[1].s, a.lent);
});

test('a tie at the bell: overtime with a crown, the next hat home wins, otherwise a royal draw', () => {
  const w = scene({ opts: { decrees: false } }), [blue] = w.archers;
  w.go(241);
  assert.equal(w.mode.status(w).over, 1);
  assert.equal(w.found('phase', (e) => e.p === 'overtime').length, 1);
  w.go(5);
  const crown = w.loose.find((h) => h.k === HAT_INDEX.golden);
  assert.ok(crown, 'the crown is there');
  put(w, blue, crown.x, crown.z);
  if (crown.y > 1) warpArcher(w, blue, crown.x, crown.y, crown.z, 'test');
  w.go(0.2);
  home(w, blue);
  w.go(1);
  assert.deepEqual([w.result.win, w.result.why], [0, 'overtime']);
  const v = scene({ opts: { decrees: false } });
  v.go(301.5, () => v.result);
  assert.deepEqual([v.result.win, v.result.why], [-1, 'draw']);
});

test('option defeats: a point for every defeat, no stands, first to twenty', () => {
  const w = scene({ opts: { score: 'defeats' } }), [blue, red] = w.archers;
  assert.equal(w.stands.length, 0);
  assert.equal(w.mode.status(w).by, 'defeats');
  assert.equal(w.mode.status(w).target, 20);
  assert.ok(w.go(200, () => {
    if (red.alive) red.safeUntil = 0, hurt(w, red, 200, { by: blue, kind: 'arrow' });
    return w.result;
  }));
  assert.deepEqual(w.result, { win: 0, why: 'target', score: [20, 0] });
  const m = botMatch({ size: 2, seed: 2, opts: { score: 'defeats' } });
  assert.ok(m.result && m.result.score[0] + m.result.score[1] > 8);
});

test('the smaller side of an uneven match comes back faster', () => {
  const def = modeOf('heist'), w = createWorld({ map: 'sunCourt', mode: def, seed: 1, rules: def.rules });
  for (const team of [0, 1, 1]) addArcher(w, { name: 'P', team, hero: 'fox' });
  def.start(w, {});
  for (const a of w.archers) a.safeUntil = 0;
  hurt(w, w.archers[0], 200, { by: w.archers[1], kind: 'arrow' });
  hurt(w, w.archers[1], 200, { by: w.archers[0], kind: 'arrow' });
  assert.equal(Math.round(w.archers[1].respawnAt - w.archers[0].respawnAt), 1000);
});

test('a new host in the middle of a match shows the same status', () => {
  const at = [70000, 122500, 215000];
  botMatch({ size: 2, seed: 5, maxSeconds: 216, opts: { target: 99 }, each(w) {
    if (!(w.time >= at[0])) return;
    at.shift();
    const json = JSON.parse(JSON.stringify(w.mode.save(w))), v = createWorld({ map: w.map.id, mode: w.mode, seed: 9, time: w.time, rules: w.mode.rules });
    for (const a of w.archers) addArcher(v, { name: a.name, team: a.team, hero: a.hero });
    v.stands = w.stands.map((s) => ({ ...s, hats: s.hats.map((h) => ({ ...h })) }));
    v.mode.load(v, json);
    assert.deepEqual(JSON.parse(JSON.stringify(v.mode.status(v))), JSON.parse(JSON.stringify(w.mode.status(w))));
    assert.deepEqual({ ...v.mods, boomBlast: 0 }, { ...w.mods, boomBlast: 0 });
    assert.deepEqual(v.pickups.map((p) => p.on), w.pickups.map((p) => p.on));
    assert.ok(JSON.stringify(json).length < 1500);
  } });
  assert.equal(at.length, 0);
});

test('whole matches: every size and map ends, no hat is ever lost', () => {
  let robbed = 0;
  for (const [size, map, seed] of [[1, 'fountainSquare', 1], [2, 'sunCourt', 2], [4, 'fountainSquare', 4]]) {
    const w = botMatch({ size, map, seed, each: (w) => assert.equal(hatError(w), 0) });
    assert.ok(w.result, 'stuck ' + size + ' ' + map);
    assert.ok(Math.max(...w.result.score) > 2, map + ' ' + w.result.score);
    robbed += w.archers.reduce((n, a) => n + a.c.robbed, 0);
  }
  assert.ok(robbed >= 4, 'robbed ' + robbed);
});
