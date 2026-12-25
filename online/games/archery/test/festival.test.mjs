// King's Festival: the four events, prizes, podium, finale, late guests, host change. Scenes with archers who stand still, then whole evenings with bots.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG } from '../src/config.js';
import { think } from '../src/bots/index.js';
import { HERO_IDS } from '../src/data/heroes.js';
import { FESTIVAL } from '../src/data/modes.js';
import { modeOf } from '../src/modes/index.js';
import { hurt, warpArcher } from '../src/sim/combat.js';
import { hatError, makeHat } from '../src/sim/hats.js';
import { act, addArcher, createWorld, stepWorld } from '../src/sim/world.js';
import { botMatch } from './helpers.mjs';

const still = () => ({ mx: 0, mz: 0, yaw: 0, pitch: 0 }), TICK = 1000 / CFG.TICK, F = FESTIVAL.events;
function scene({ people = 4, order = ['fair', 'last', 'king', 'rumble'], seed = 3, hands = still, map = 'sunCourt' } = {}) {
  const def = modeOf('festival'), w = createWorld({ map, mode: def, seed, rules: def.rules });
  for (let i = 0; i < people; i++) addArcher(w, { name: 'P' + i, hero: HERO_IDS[i] }).person = true; // people, but with a body of their own on the host
  def.start(w, order ? { order } : {});
  w.log = [];
  const note = () => { for (const [name, d] of w.events.splice(0)) w.log.push({ name, t: w.time, ...d }); };
  w.go = (seconds, until = null) => {
    for (let i = 0; i < Math.round(seconds * CFG.TICK); i++) {
      note();
      w.time += TICK;
      stepWorld(w, 1 / CFG.TICK, hands);
      note();
      assert.equal(hatError(w), 0, 'hats got lost in ' + w.m.event);
      if (until?.()) return true;
    }
    return !until;
  };
  w.found = (name, test = () => true) => w.log.filter((e) => e.name === name && test(e));
  return w;
}
const status = (w) => w.mode.status(w), json = (v) => JSON.parse(JSON.stringify(v));
const play = (w, event) => assert.ok(w.go(400, () => status(w).event === event && status(w).phase === 'play'), 'never got to ' + event);
const put = (w, a, x, z, y = 0) => warpArcher(w, a, x, y, z, 'test');
const out = (w, a, by) => ((a.safeUntil = 0), hurt(w, a, 500, { by, kind: 'arrow' }));
/** An arrow from right in front of something, straight into it. */
function shootAt(w, a, x, y, z, from = 6) {
  const turn = Math.atan2(-z, -x) || 0; // from the side of the centre, where nothing is in the way
  Object.assign(a, { shotAt: -1e9, safeUntil: 0 });
  for (const b of w.archers) if (b !== a && b.x !== x && Math.hypot(b.x - x, b.z - z) < from + 2) put(w, b, -x, -z - 3); // out of the line of fire
  const far = { x: x + Math.cos(turn) * from, z: z + Math.sin(turn) * from }, d = Math.hypot(x - far.x, z - far.z) - CFG.BOW_OUT;
  a.x = far.x;
  a.z = far.z;
  a.y = 0;
  Object.assign(a.body, { x: a.x, y: 0, z: a.z, act: 0 });
  a.past.length = 0;
  act(w, a, 'shot', { n: 1, t: w.time, v: w.time, x: a.x, y: 0, z: a.z, a: Math.atan2(z - far.z, x - far.x), p: Math.atan2(y - CFG.BOW_Y, d), d: 300, k: '' });
  return a;
}

test('three events in any order, then the Rumble, each on its own map, with 4, 3, 2 and 1 hats', () => {
  const orders = new Set();
  for (let seed = 1; seed < 30; seed++) {
    const order = scene({ order: null, seed }).m.order;
    assert.deepEqual([...order].sort(), ['fair', 'king', 'last', 'rumble']);
    assert.equal(order[3], 'rumble');
    orders.add(order.join());
  }
  assert.equal(orders.size, 6, 'every order comes up');
  const w = scene({ order: ['king', 'fair', 'last', 'rumble'] }), [a, b, c, d] = w.archers, maps = [];
  assert.deepEqual(Object.keys(status(w)).sort(), ['ends', 'event', 'i', 'now', 'onehit', 'order', 'phase', 'total']);
  act(w, a, 'shot', { n: 5, t: w.time, v: w.time, x: a.x, y: 0, z: a.z, a: 0, p: 0, d: 400, k: '' });
  assert.equal(w.arrows.length, 0, 'arrows wait for the horn');
  play(w, 'king');
  assert.equal(w.found('refuse').length, 1);
  for (const [who, n] of [[a, 5], [b, 3], [c, 1]]) for (let i = 0; i < n; i++) who.hats.push(makeHat(w, 0, 15));
  for (const event of ['king', 'fair', 'last', 'rumble']) {
    play(w, event);
    maps.push(w.map.id);
    assert.equal(w.map.id, F[event].map);
    if (event === 'king') {
      assert.ok(w.go(F.king.time + 1, () => status(w).phase === 'podium'));
      assert.deepEqual(status(w).place, { 0: 1, 1: 2, 2: 3, 3: 4 });
      assert.deepEqual(status(w).total, { 0: 4, 1: 3, 2: 2, 3: 1 });
      const at = w.time;
      w.go(8);
      assert.deepEqual([a, b, c, d].map((x) => x.hats.length), [4, 3, 2, 1], 'the prizes land on the heads');
      assert.ok(w.go(3, () => status(w).phase === 'intro'));
      assert.ok(Math.abs(w.time - at - FESTIVAL.podium * 1000) < 100, 'nine seconds of glory');
    }
  }
  assert.deepEqual(maps, ['sunCourt', 'fountainSquare', 'aqueduct', 'sunCourt']);
  assert.ok(w.go(F.rumble.time + 1, () => w.result));
  assert.equal(w.result.why, 'festival');
  assert.equal(w.result.win, 0);
});

test('Target Fair: straw 1, pigeon 2, the goose pays 5 to the third hit only, a turnip costs 2, nobody is hurt', () => {
  const w = scene({ people: 3 }), [a, b] = w.archers;
  play(w, 'fair');
  assert.ok(w.rules.plain && w.rules.sameBow && w.rules.damage === 0);
  assert.equal(w.map.id, 'fountainSquare');
  const hits = { straw: 0, pigeon: 0, turnip: 0 };
  /** Stop a target in the open and shoot it. */
  const hit = (by, m) => {
    const p = { x: 14, y: 3, z: 0 };
    Object.assign(m, { ...p, vx: 0, vz: 0, socket: undefined, turn: undefined, y0: p.y, past: [], until: w.time + 9000 });
    if (m.k === 'goose' || m.k === 'pigeon') m.born = w.time;
    const hold = () => { if (!m.gone) Object.assign(m, p); };
    shootAt(w, by, p.x, p.y, p.z);
    const n = w.found('stick', (e) => e.s === -2).length;
    for (let i = 0; i < 20 && w.found('stick', (e) => e.s === -2).length === n; i++) hold(), (m.past = [{ t: w.time - 500, ...p }, { t: w.time + 40, ...p }]), w.go(1 / CFG.TICK);
    return w.found('stick', (e) => e.s === -2).length > n;
  };
  for (const [k, pay] of [['straw', 1], ['pigeon', 2], ['turnip', -2]]) {
    assert.ok(w.go(20, () => w.movers.some((m) => m.k === k)), 'no ' + k);
    for (let i = 0; i < 4; i++) a.hats.push(makeHat(w, 0, 15));
    const m = w.movers.find((x) => x.k === k), before = a.hats.length;
    assert.ok(hit(a, m), 'missed the ' + k);
    hits[k]++;
    assert.equal(a.hats.length - before, pay, k);
    assert.ok(!w.movers.includes(m), k + ' is gone');
  }
  assert.ok(w.go(40, () => w.movers.some((m) => m.k === 'goose')), 'no goose');
  const goose = w.movers.find((m) => m.k === 'goose'), mine = a.hats.length, his = b.hats.length;
  for (const by of [a, a, b]) assert.ok(hit(by, goose), 'missed the goose'), w.go(0.4);
  assert.equal(a.hats.length, mine, 'two hits and nothing');
  assert.equal(b.hats.length, his + 5, 'the last hit gets it all');
  assert.ok(a.hp === 100 && b.hp === 100);
  assert.ok(w.found('score', (e) => e.why === 'goose' && e.i === b.slot).length === 1);
});

test('Target Fair: a hit rival drops one hat, is dizzy for 0.6 s and then left alone for 2.5 s', () => {
  const w = scene({ people: 2 }), [a, b] = w.archers;
  play(w, 'fair');
  for (let i = 0; i < 3; i++) b.hats.push(makeHat(w, 0, 15));
  put(w, b, 14, 0);
  w.go(0.1);
  const shoot = () => shootAt(w, a, 14, 1, 0);
  shoot();
  w.go(0.2);
  assert.equal(b.hats.length, 3, 'one hat');
  assert.equal(b.hp, 100);
  assert.ok(b.st.dizzy > w.time && b.st.dizzy < w.time + 650);
  w.go(1);
  shoot();
  w.go(0.2);
  assert.equal(b.hats.length, 3, 'he is safe now');
  w.go(2.2);
  put(w, b, 14, 0);
  w.go(0.1);
  shoot();
  w.go(0.2);
  assert.equal(b.hats.length, 2);
});

test('Target Fair: three straw targets are up, a pigeon every four seconds, a goose at 0:25 and 0:55', () => {
  const w = scene({ people: 3 });
  play(w, 'fair');
  const t0 = w.m.t0, seen = new Map();
  let least = 99;
  w.go(F.fair.time - 1, () => {
    for (const m of w.movers) if (!seen.has(m)) seen.set(m, (w.time - t0) / 1000);
    if (w.time - t0 > 1000) least = Math.min(least, w.movers.filter((m) => m.k === 'straw').length);
    assert.ok(w.movers.length <= 24, 'too many for a snapshot');
    return false;
  });
  const of = (k) => [...seen].filter(([m]) => m.k === k).map(([, t]) => t);
  assert.ok(least >= 2, 'straw ' + least);
  assert.ok(of('pigeon').length >= 17);
  assert.deepEqual(of('goose').map(Math.round), F.fair.geese);
  assert.ok(of('turnip').length >= 9);
});

test('Last Hat Standing: three hats are three lives, back after 1.5 s, then a seat on the wall, the last one wins', () => {
  const w = scene({ people: 3, order: ['last', 'king', 'fair', 'rumble'] }), [a, b, c] = w.archers;
  play(w, 'last');
  assert.deepEqual(status(w).now, { 0: 3, 1: 3, 2: 3 });
  put(w, a, 0, 2.6), put(w, c, -3, -2);
  out(w, b, a);
  assert.equal(status(w).now[1], 3);
  w.go(0.1);
  assert.equal(status(w).now[1], 2, 'a life is gone at once');
  assert.equal(w.loose.length, 1, 'one hat lies there for whoever wants another life');
  w.go(1.2);
  assert.ok(!b.alive);
  w.go(0.4);
  assert.ok(b.alive && b.hats.length === 2, 'back with two');
  put(w, b, 2, -14);
  assert.ok(w.go(4, () => !b.alive), 'falls into the river');
  assert.equal(b.c.falls, 1);
  assert.ok(w.go(3, () => b.alive));
  assert.equal(b.hats.length, 1);
  out(w, b, a);
  w.go(1.8);
  assert.ok(!b.alive && !b.out);
  w.go(0.5);
  assert.ok(b.out, 'he sits on the wall now');
  assert.equal(w.mode.lateJoin(w, { slot: 7 }), 'wait');
  delete w.m.total[7], delete w.m.tower[7];
  w.go(0.7);
  act(w, b, 'tomato', { a: 0, p: 0.5, s: 0 });
  w.go(0.1);
  assert.equal(w.found('tomato', (e) => e.i === b.slot).length, 1);
  for (let i = 0; i < 3; i++) w.go(4, () => c.alive), out(w, c, a), w.go(0.2);
  assert.equal(status(w).phase, 'podium');
  assert.deepEqual(status(w).place, { 0: 1, 1: 3, 2: 2 }, 'whoever fell later stands higher');
  w.go(0.2);
  assert.ok(!b.out && b.alive, 'everybody is on the podium');
});

test('King of the Keep: alone on top a hat grows every two seconds, with company nothing grows', () => {
  const w = scene({ people: 3, order: ['king', 'last', 'fair', 'rumble'] }), [a, b] = w.archers, h = { x: 32, z: 22, y: 4 };
  play(w, 'king');
  const zone = () => w.zones.find((z) => z.k === 'hill');
  assert.equal(zone().on, 15);
  put(w, a, h.x, h.z, h.y);
  w.go(1.9);
  assert.equal(a.hats.length, 1);
  assert.equal(zone().on, a.slot);
  w.go(4.2);
  assert.equal(a.hats.length, 4);
  put(w, b, h.x + 1, h.z + 1, h.y);
  w.go(5);
  assert.equal(a.hats.length + b.hats.length, 5, 'no growth with company');
  assert.equal(zone().on, 15);
  out(w, a, b);
  w.go(2.2);
  assert.equal(b.hats.length > 1, true, 'now the other one is king');
  assert.equal(zone().on, b.slot);
  assert.ok(w.loose.length >= 3 || b.hats.length > 3, 'everything the king had lies around');
  assert.ok(w.go(4, () => a.alive));
  assert.equal(a.hats.length, 1, 'he starts again with his own hat');
});

test('Royal Rumble: everybody wears what he has won, a defeat scatters the top four, twenty fit, the tallest wins', () => {
  const w = scene({ people: 3, order: ['rumble'] }), [a, b, c] = w.archers;
  // As if three events had passed.
  Object.assign(w.m.total, { 0: 11, 1: 7, 2: 3 });
  for (const [x, n] of [[a, 11], [b, 7], [c, 3]]) for (let i = 0; i < n; i++) x.hats.push(makeHat(w, 0, 15));
  play(w, 'rumble');
  w.go(0.1);
  assert.deepEqual(status(w).now, { 0: 11, 1: 7, 2: 3 });
  put(w, b, 32, 16.5), put(w, c, 40, 16.5);
  out(w, a, b);
  assert.equal(w.loose.length, 4);
  w.go(0.1);
  assert.equal(status(w).now[0], 7);
  assert.ok(w.go(3, () => a.alive));
  assert.equal(a.hats.length, 7, 'the rest came back with him');
  for (let i = 0; i < 20; i++) c.hats.length < 20 && c.hats.push(makeHat(w, 0, 15));
  assert.ok(w.go(F.rumble.time + 1, () => w.result));
  assert.deepEqual([w.result.win, w.result.why], [c.slot, 'festival']);
  assert.equal(w.result.hats[c.slot], 20);
  assert.equal(w.found('over', (e) => e.win === c.slot).length, 1);
});

test('late guests: straight in with one hat per missed event, but never better than those who played', () => {
  const w = scene({ people: 3, order: ['king', 'last', 'fair', 'rumble'] });
  play(w, 'last');
  const late = addArcher(w, { name: 'Late', hero: 'kite', person: true });
  assert.equal(w.mode.lateJoin(w, late), 'wait');
  late.out = true;
  w.go(0.2);
  const [a, b, c] = w.archers;
  put(w, a, 0, 2.6), put(w, b, 3, -2), put(w, c, -3, -2);
  for (const x of [b, c]) for (let i = 0; i < 3; i++) w.go(4, () => x.alive), out(w, x, a), w.go(0.1);
  assert.equal(status(w).phase, 'podium');
  assert.equal(status(w).place[late.slot], 4, 'he only watched');
  assert.equal(status(w).total[late.slot], 2, 'one for the event he missed, one for this one');
  play(w, 'fair');
  assert.ok(late.alive && !late.out);
  const later = addArcher(w, { name: 'Later', hero: 'rook', person: true });
  assert.notEqual(w.mode.lateJoin(w, later), 'wait');
  assert.equal(status(w).total[later.slot], 2);
});

test('a new host in the middle of any event shows the same status and finishes the evening', () => {
  const seen = new Set();
  botMatch({ mode: 'festival', size: 3, seed: 6, maxSeconds: 900, each(w) {
    const m = w.m, key = m.event + m.phase;
    if (seen.has(key) || (m.phase === 'play' ? w.time - m.t0 < 31000 : m.ends - w.time > 2500)) return;
    seen.add(key);
    const saved = json(w.mode.save(w)), v = createWorld({ map: w.map.id, mode: w.mode, seed: 9, time: w.time, rules: w.mode.rules });
    assert.ok(JSON.stringify(saved).length < 2600, 'state of ' + JSON.stringify(saved).length);
    for (const a of w.archers) {
      const b = addArcher(v, { name: a.name, team: a.team, hero: a.hero, level: a.level });
      Object.assign(b, { alive: a.alive, out: a.out, x: a.x, y: a.y, z: a.z, respawnAt: v.time + 2000 });
      Object.assign(b.body, { x: a.x, y: a.y, z: a.z });
      for (const h of a.hats) b.hats.push(makeHat(v, h.k, h.o));
    }
    v.cut = w.cut;
    v.mode.load(v, saved);
    assert.deepEqual(json(v.mode.status(v)), json(w.mode.status(w)), key);
    const i = v.m.i;
    for (let k = 0; k < 120 * CFG.TICK && v.m.i === i && !v.result; k++) {
      v.time += TICK;
      stepWorld(v, 1 / CFG.TICK, think);
      assert.equal(hatError(v), 0, key);
      v.events.length = 0;
    }
    assert.ok(v.m.i > i || v.result, key + ' goes on');
  } });
  assert.ok(seen.size >= 7, [...seen].join());
});

test('whole evenings with bots: everybody gets something, somebody wins, no hat is lost', () => {
  const winners = new Set();
  for (const seed of [1, 2, 3]) {
    const w = botMatch({ mode: 'festival', size: 3, seed, maxSeconds: 900, each: (w) => assert.equal(hatError(w), 0) });
    assert.ok(w.result, 'stuck');
    assert.ok(w.time < 420000, 'takes ' + w.time / 1000);
    winners.add(w.result.win);
    assert.ok(w.result.hats[w.result.win] === Math.max(...Object.values(w.result.hats)), 'the tallest wins');
    assert.ok(Object.values(w.result.hats).every((n) => n >= 0 && n <= 20));
  }
  assert.ok(winners.size > 1);
});
