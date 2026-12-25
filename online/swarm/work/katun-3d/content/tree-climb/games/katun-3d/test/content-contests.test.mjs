// Every contest from its title to the stars, with cousins only, with people, and with a new host in the middle.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLOCK, STARS } from '../src/data/rules.js';
import { CONTEST_IDS } from '../src/data/contests.js';
import { CONTEST_RULES, payFor } from '../src/sim/contests/index.js';
import { metres } from '../src/sim/contests/stone.js';
import { modeAction } from '../src/sim/modes/index.js';
import { reviveMatch, saveMatch } from '../src/sim/state.js';
import { packSnapshot } from '../src/protocol.js';
import { match, play, until } from './content-helpers.mjs';

/** A match that is just starting this contest */
function arena(id, o = {}) {
  const events = [], g = match({ seed: 9, ...o, emit: (name, d) => events.push([name, d]) });
  g.next();
  g.m.plan = [{ kind: 'contest', season: 0, contest: id, ms: CLOCK.contestTitleMs + CLOCK.contestPlayMs + CLOCK.contestEndMs }, { kind: 'pick', season: 1, ms: CLOCK.pickMs }];
  play(g, 5000);
  events.length = 0;
  g.next();
  return { g, m: g.m, events, said: (what) => events.filter(([n, d]) => n === 'contest' && d.what === what).map(([, d]) => d) };
}

test('every contest in the menu has rules', () => {
  for (const id of CONTEST_IDS) for (const key of ['enter', 'go', 'step', 'press', 'score', 'hero', 'exit', 'bot']) assert.equal(typeof CONTEST_RULES[id][key], 'function', id + '.' + key);
});

test('equal results share what their places are worth', () => {
  assert.deepEqual(payFor([5, 9, 1], [8, 4, 2]), [4, 8, 2]);
  assert.deepEqual(payFor([5, 5, 1], [8, 4, 2]), [6, 6, 2]);
  assert.deepEqual(payFor([1, 5, 1], [8, 4, 2]), [3, 8, 3]);
  assert.deepEqual(payFor([2, 2], [8, 3]), [6, 6]);
});

for (const id of CONTEST_IDS) for (const houses of [3, 2]) test(id + ' with cousins only, ' + houses + ' houses', () => {
  const { g, m, said } = arena(id, { houses, size: houses === 2 ? 3 : 2 }), banked = m.houseList.map((h) => h.banked);
  assert.equal(m.contest.phase, 'title');
  assert.ok(m.bodies.every((b) => !b.n), 'hands are empty');
  assert.ok(m.bodies.every((b) => Math.hypot(b.x - g.ground.map.floor.x, b.z - g.ground.map.floor.z) < 9), 'everybody is on the floor');
  assert.equal(said('title')[0].id, id);
  const size = [];
  until(g, () => {
    size.push(JSON.stringify(m.contest).length);
    assert.ok(m.bodies.every((b) => Number.isFinite(b.x) && Number.isFinite(b.z)));
    return m.contest?.phase === 'end';
  }, 14500);
  const { rank, pay } = m.contest, best = STARS.contest[houses === 2 ? 1 : 0];
  assert.equal(rank.length, houses);
  assert.ok(Math.max(...pay) <= best[0] && Math.min(...pay) >= best.at(-1));
  assert.deepEqual(m.houseList.slice(0, houses).map((h, i) => h.banked - banked[i]), pay);
  assert.equal(said('go').length, 1);
  assert.equal(said('end').length, 1);
  assert.ok(Math.max(...size) < 900, 'public facts stay small: ' + Math.max(...size));
  until(g, () => m.kind !== 'contest', 4000);
  assert.equal(m.contest, null);
  assert.ok(m.animals.every((a) => !a.held));
  assert.ok(!m.items.some((i) => i.kind === 'wheel' || i.kind === 'stone'), 'the floor is swept');
  assert.ok(m.bodies.every((b) => b.mode !== 'swing' && b.mode !== 'serve' && b.load !== 'wheel'));
});

test('contests are decided by what people do, not by luck', () => {
  // Champions against sleepyheads: the better house wins far more often
  for (const id of CONTEST_IDS) {
    let won = 0;
    const n = 8;
    for (let seed = 1; seed <= n; seed++) {
      const { g, m } = arena(id, { houses: 2, seed: seed * 13 });
      for (const b of m.bodies) b.level = b.house === 0 ? 'champion' : 'cousin';
      until(g, () => m.contest?.phase === 'end', 14500);
      if (m.contest.pay[0] >= m.contest.pay[1]) won++;
    }
    assert.ok(won >= n * 0.5, id + ': champions won ' + won + ' of ' + n);
  }
});

test('Stone Throw: people let go on their own screen', () => {
  assert.equal(metres(0.95), 0);
  assert.ok(metres(0.9) === 15 && metres(0.8) > 11 && metres(0.7) < 10 && metres(0) === 2);
  const { g, m, said } = arena('stone', { people: [{ seat: 'a', house: 0 }, { seat: 'b', house: 1 }] }), [a, b] = ['a', 'b'].map((s) => m.bodies.find((o) => o.seat === s));
  assert.throws(() => modeAction(g, a, 'release', { power: 0.85 }), 'not during the title');
  until(g, () => m.contest.phase === 'play' && g.now > m.contest.data.from + 100, 5000);
  assert.equal(a.mode, 'swing');
  for (const power of [NaN, -1, 2, 'x']) assert.throws(() => modeAction(g, a, 'release', { power }));
  assert.deepEqual(modeAction(g, a, 'release', { power: 0.89 }), { metres: metres(0.89), gold: true, fall: false });
  assert.throws(() => modeAction(g, a, 'release', { power: 0.89 }), 'one stone at a time');
  assert.equal(modeAction(g, b, 'release', { power: 0.97 }).fall, true);
  assert.equal(b.mode, 'down');
  until(g, () => m.contest.data.round === 1 && g.now > m.contest.data.from + 50, 7000);
  modeAction(g, b, 'release', { power: 0.9 });
  assert.equal(m.contest.data.best[1], 15);
  until(g, () => m.contest.phase === 'end', 9000);
  assert.equal(m.contest.rank[0], 1);
  assert.ok(said('throw').length >= 6);
  assert.ok(a.stats.contests > 0);
});

test('Ram Ring: outside is outside, and a shout calls the ram', () => {
  const { g, m, said } = arena('ring', { people: [{ seat: 'a', house: 0 }, { seat: 'b', house: 1 }] }), [a, b] = ['a', 'b'].map((s) => m.bodies.find((o) => o.seat === s));
  until(g, () => m.contest.phase === 'play', 3000);
  Object.assign(a, { x: 9, z: 2, mode: 'go' });
  play(g, 100);
  assert.ok(m.contest.data.out.includes(a.id));
  assert.equal(said('out')[0].b, a.id);
  assert.equal(a.mode, 'serve');
  a.input = { x: -1, z: 0, hold: 0 };
  play(g, 800);
  assert.ok(Math.hypot(a.x, a.z - 2) > 6.4, 'he stays out');
  let target = false;
  for (let i = 0; i < 6 && !target && !m.contest.data.out.includes(b.id) && m.contest.phase === 'play'; i++) {
    b.shoutAt = 0;
    if (b.mode === 'go') g.press(b, 'shout');
    play(g, 700);
    target = m.contest?.data.target === b.id;
  }
  assert.ok(target || m.contest.data.out.includes(b.id) || m.contest.phase === 'end', 'Bato heard it');
});

test('Shear Derby: the ewe wears a sweater until the year ends, and stands where she stood', () => {
  const { g, m } = arena('shear'), ewes = m.contest.data.ewes.map((e) => ({ ...e }));
  assert.equal(new Set(ewes.map((e) => e.a)).size, 3);
  until(g, () => m.kind !== 'contest', 17000);
  const bare = m.animals.filter((a) => a.shorn);
  assert.ok(bare.length >= 1, 'somebody is bare');
  for (const e of ewes) {
    const a = g.animal(e.a);
    assert.ok(Math.hypot(a.x - e.bx, a.z - e.bz) < 3, 'back at her place');
  }
});

test('a new host goes on in the middle of every contest', () => {
  for (const id of CONTEST_IDS) {
    const { g, m } = arena(id);
    until(g, () => m.contest.phase === 'play', 3000);
    play(g, 2600);
    if (m.contest.phase !== 'play') continue;
    const m2 = reviveMatch(JSON.parse(JSON.stringify(saveMatch(m))), null, packSnapshot(m)), g2 = match.from(m2, g.now);
    assert.equal(m2.contest.id, id);
    until(g2, () => m2.kind !== 'contest', 16000);
    assert.equal(m2.kind, 'pick');
    assert.ok(m2.houseList.reduce((n, h) => n + h.banked, 0) >= m.houseList.reduce((n, h) => n + h.banked, 0) + 13, id + ' paid');
    assert.ok(m2.animals.every((a) => !a.held));
  }
});

test('One Village plays against a target, and wins a second blueprint', () => {
  const { g, m } = arena('stone', { mode: 'village', houses: 1, size: 3, people: [{ seat: 'a', house: 0 }] }), a = m.bodies.find((b) => b.seat);
  until(g, () => m.contest.phase === 'play' && g.now > m.contest.data.from + 50, 5000);
  modeAction(g, a, 'release', { power: 0.88 });
  until(g, () => m.contest.phase === 'end', 12000);
  assert.equal(m.contest.won, true);
  until(g, () => m.kind === 'pick', 4000);
  assert.equal(m.vote.bonus, true);
  play(g, CLOCK.pickMs + 100);
  assert.equal(m.homes.filter((h) => h.site).length, 2, 'two scaffolds in the village');
});
