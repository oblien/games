// The course of a match: rounds, score, draw, fire, boring fights, draft, saving in the middle.
import assert from 'node:assert/strict';
import test from 'node:test';
import { BOON, BOONS, TWISTS } from '../src/data/boons.js';
import { CLASS_IDS } from '../src/data/classes.js';
import { COMBAT, HYPE, ROUND } from '../src/data/rules.js';
import { fight, match, named, play, press, run, tick } from './helpers/duel.mjs';

const near = (a, b, slack, text) => assert.ok(Math.abs(a - b) <= slack, `${text ?? ''} ${a} should be about ${b}`);
const kill = (g, slot, by = null) => g.sim.rules.hurt(g.S, by, slot, 99999, by == null ? 'fire' : 'combo', 'heavy');
const until = (g, phase, limit = 60) => {
  for (let i = 0; g.S.m.phase !== phase; i++) assert.ok((tick(g), i < limit * 30), 'no ' + phase);
};

test('the gate stays shut for three seconds, FIGHT comes after five', () => {
  const g = match([['warrior', 'mage'], ['rogue', 'paladin']]), out = (s) => ({ x: 0, z: s < 2 ? -1 : 1, yaw: 0, strike: true });
  assert.equal(g.S.m.phase, 'intro');
  run(g, 2.8, out);
  assert.ok(g.S.slots.every((u) => Math.abs(u.body.z) > 37), 'nobody slips out');
  until(g, 'fight');
  near((g.clock.now - 1000) / 1000, ROUND.intro, 0.1);
  run(g, 2, out);
  assert.ok(g.S.slots.every((u) => Math.abs(u.body.z) < 32));
  assert.equal(named(g, 'round').map((e) => e.kind).join(), 'intro,go'.replace('intro,', named(g, 'round').length === 2 ? 'intro,' : ''));
});
test('first to three. Hype is halved, health and cooldowns are fresh, the loser gets four cards', () => {
  const g = fight(match([['warrior'], ['mage']]), [[0, 0], [0, 10]]);
  g.S.slots[0].hype = 80;
  g.S.slots[0].ready.break = g.clock.now + 30000;
  kill(g, 1);
  until(g, 'end');
  assert.deepEqual([g.S.m.score, g.S.m.winner, g.S.slots[0].act], [[1, 0], 0, 'win']);
  assert.equal(press(g, 0, 'smash'), 'busy', 'the round is over');
  until(g, 'draft');
  assert.deepEqual(g.S.draft.cards.map((c) => c.length), [ROUND.draftCards, ROUND.draftBehind]);
  assert.equal(g.sim.pick(g.S, 0, 'nope'), false);
  until(g, 'ready');
  assert.ok(g.S.slots.every((u) => u.boons.length === 1 && u.form === 'fighter' && (u.hp === u.hpMax) && u.ready.break === 0));
  near(g.S.slots[0].hype, 40, 4 + (g.S.slots[0].boons[0] === 'headstart' ? 40 : 0));
  for (let i = 0; i < 2; i++) {
    until(g, 'fight');
    kill(g, 1);
    until(g, 'end');
  }
  assert.deepEqual(g.S.m.score, [3, 0]);
  until(g, 'over');
  const r = g.sim.results(g.S);
  assert.deepEqual([r.winner, r.winners, r.awards.length], [0, [0], 2]);
});
test('two rounds behind: the crowd helps', () => {
  const g = fight(match([['warrior'], ['mage']]));
  for (let i = 0; i < 2; i++) {
    until(g, 'fight');
    g.S.slots[1].hype = 0;
    kill(g, 1);
    until(g, 'end');
  }
  until(g, 'ready');
  assert.ok(g.S.slots[1].hype >= ROUND.behindHype);
});
test('both fall: both get the point. At 2-2 comes Sudden Cluck with full Hype and little health', () => {
  const g = fight(match([['warrior'], ['mage']]));
  kill(g, 0, 1);
  run(g, 0.1);
  kill(g, 1);
  until(g, 'end');
  assert.deepEqual([g.S.m.score, g.S.m.winner], [[1, 1], null]);
  g.S.m.score = [2, 2];
  until(g, 'fight');
  kill(g, 0, 1);
  kill(g, 1);
  until(g, 'end');
  assert.deepEqual([g.S.m.score, g.S.m.sudden], [[2, 2], true]);
  until(g, 'fight');
  assert.ok(g.S.slots.every((u) => u.hype === 100 && u.hp / u.hpMax < 0.5));
  kill(g, 0);
  until(g, 'over');
  assert.equal(g.sim.results(g.S).winner, 1);
});
test('a blow that lands 200 ms after the last fall still counts, one after the grace does not', () => {
  for (const [wait, score] of [[0.15, [1, 1]], [0.4, [1, 0]]]) {
    const g = fight(match([['warrior'], ['mage']]));
    kill(g, 1);
    run(g, wait);
    kill(g, 0, 1);
    until(g, 'end');
    assert.deepEqual(g.S.m.score, score);
  }
});
test('fire ends every round, healing fades, a draw is decided by health', () => {
  const g = fight(match([['paladin'], ['paladin']]), [[0, 0], [2, 0]]);
  run(g, 60);
  assert.equal(g.S.fire, 99);
  near(g.S.dampen, (60 - ROUND.dampenAt) * ROUND.dampenPerSecond, 0.02);
  run(g, 50);
  assert.ok(g.S.fire < 8);
  assert.ok(named(g, 'stage').some((e) => e.kind === 'burn'));
  for (let i = 0; g.S.m.phase === 'fight' && i < 30 * 30; i++) tick(g);
  assert.equal(g.S.m.phase, 'end', 'the fire ends it');
  assert.ok(g.S.lasted > ROUND.burnAt && g.S.lasted <= ROUND.limit, 'after ' + g.S.lasted);
  // Standing in the flames gets worse every second.
  const h = fight(match([['warrior'], ['mage']]), [[0, 33], [0, 0]]);
  h.S.m.startsAt -= 78000;
  run(h, 0.6);
  const first = h.S.slots[0].hpMax - h.S.slots[0].hp;
  run(h, 3);
  assert.ok(first > 40 && h.S.slots[0].hp < h.S.slots[0].hpMax - first * 5);
});
test('saved in the fight and loaded elsewhere: the exact copy goes on, the small one starts the round again', () => {
  const g = match([['warrior', 'mage'], ['rogue', 'shaman']], { seed: 9 });
  play(g, { until: ({ S }) => S.m.round === 2 && S.m.phase === 'fight' && S.now - S.m.startsAt > 12000 });
  const small = JSON.stringify(g.sim.save(g.S)), full = JSON.stringify(g.sim.hand(g.S));
  assert.ok(small.length < 2500 && full.length < 6500, small.length + ' ' + full.length);
  const same = g.sim.load(JSON.parse(full), g.clock.now);
  assert.equal(same.m.phase, 'fight');
  same.slots.forEach((u, i) => {
    const o = g.S.slots[i];
    assert.deepEqual([u.form, u.cls, u.boons, u.team], [o.form, o.cls, o.boons, o.team]);
    near(u.hp, o.hp, 1);
    near(u.body.x, o.body.x, 0.01);
    near(u.stats.damage, o.stats.damage, 1);
  });
  for (let i = 0; i < 300; i++) g.sim.step(same, () => undefined, 1 / 30, (g.clock.now += 1000 / 30));
  const again = g.sim.load(JSON.parse(small), g.clock.now);
  assert.deepEqual([again.m.phase, again.m.round, again.m.score], ['ready', 2, g.S.m.score]);
  assert.ok(again.slots.every((u, i) => u.hp === u.hpMax && u.boons.join() === g.S.slots[i].boons.join()));
});

// ---------------------------------------------------------------- every card and every twist does something

/** The same scene with and without the card. what(g) is measured. */
function compare(id, cls, scene, more = {}) {
  const run_ = (boons) => scene(fight(match([[cls, 'mage'], ['paladin', 'mage']], { boons: [[boons, []], [[], []]], seed: 4, ...more }), [[0, 0, 0], [-24, 10], [0, 2.4, Math.PI], [0, 9, Math.PI]]));
  return [run_([]), run_([id])];
}
const still = (g, s) => run(g, s);
const strikes = (seconds) => (g) => (run(g, seconds, (s) => (s === 0 ? { x: 0, z: 0, yaw: 0, strike: true } : undefined)), damage(g));
const damage = (g) => named(g, 'hit').filter((e) => e.by === 0).reduce((n, e) => n + e.amount, 0);
const use = (button, more = {}, after = 1.5, look = damage) => (g) => (press(g, 0, button, { target: 2, yaw: 0, ...more }), still(g, after), look(g));

test('every boon has an effect', () => {
  const hurt = (g, to, amount, what = 'paladin.strike', by = 2) => g.sim.rules.hurt(g.S, by, to, amount, what), lost = (g, i) => g.S.slots[i].hpMax - g.S.slots[i].hp, u = (g) => g.S.slots[0];
  const SCENES = {
    boots: (g) => (Object.assign(u(g).body, { x: 0, z: -17 }), g.sim.rules.knock(g.S, 2, 0, 0, -1, 6), still(g, 1), [lost(g, 0), +u(g).body.z.toFixed(1)]),
    loudmouth: (g) => (press(g, 2, 'big'), still(g, 0.4), press(g, 0, 'hush', { target: 2, yaw: 0 }), still(g, 1), [lost(g, 2), +g.S.slots[2].body.z.toFixed(1)]),
    doubledash: (g) => (press(g, 0, 'dash', { x: 1 }), still(g, 0.8), press(g, 0, 'dash', { x: -1 })),
    lunch: (g) => ((u(g).hp = u(g).hpMax * 0.35), hurt(g, 0, 200), still(g, 4), Math.round(u(g).hp)),
    grudge: (g) => ((u(g).grudge = 2), hurt(g, 2, 100, 'warrior.mark', 0), lost(g, 2)),
    fork: (g) => (Object.assign(g.S.slots[3].body, { x: 2, z: 5 }), strikes(5)(g), lost(g, 3)),
    fingers: (g) => ((g.S.slots[2].hype = 80), Object.assign(g.S.slots[2].body, { z: 2 }), press(g, 0, 'big', { target: 2 }), still(g, 1.5), [Math.round(g.S.slots[2].hype), g.S.slots[2].ready.dash > g.clock.now]),
    exit: (g) => ((u(g).hp = u(g).hpMax * 0.3), hurt(g, 0, 200), u(g).faded),
    flock: (g) => (Object.assign(g.S.slots[3].body, { x: 2, z: 6 }), press(g, 0, 'big', { target: 2 }), still(g, 1.8), g.S.slots.map((v) => v.form)),
    dinner: (g) => u(g).hpMax,
    headstart: (g) => (kill(g, 2), kill(g, 3), until(g, 'fight'), u(g).hype > 30),
    stubborn: (g) => (g.sim.rules.control(g.S, 0, 'stun', 1, 2), press(g, 0, 'dash'), (u(g).ready.break - g.clock.now) / 1000),
    lastcluck: (g) => (Object.assign(g.S.slots[2].body, { x: 1, z: 1 }), kill(g, 0, 2), lost(g, 2)),
    goose: (g) => (kill(g, 0, 2), still(g, 2.2), press(g, 0, 'mark'), g.S.things[0]?.kind),
    showoff: (g) => (run(g, 0.95, (s) => (s === 0 ? { x: 0, z: 0, flex: true } : undefined)), Math.round(u(g).hype)),
    hotfeet: (g) => (press(g, 0, 'dash', { x: 1 }), still(g, 0.6), g.S.things.filter((t) => t.kind === 'flame').length),
  };
  const missing = [];
  for (const b of BOONS) {
    const cls = b.cls ?? 'warrior';
    let scene = SCENES[b.id];
    if (!scene) {
      // Class cards change one of the buttons: some button must do something else than before.
      const looks = (g) => [damage(g), g.S.slots.map((u) => [Math.round(u.hp), Math.round(u.hype), u.form, +u.body.x.toFixed(1), +u.body.z.toFixed(1), Math.round(u.shield), u.mark?.id, Object.keys(u.until).filter((k) => u.until[k] > g.clock.now).join()]), Object.values(g.S.slots[0].ready).map((r) => Math.max(0, Math.round(r - g.clock.now))), g.S.things.map((t) => t.kind)];
      const plays = [];
      for (const button of ['mark', 'smash', 'big', 'dash', 'hush', 'ult']) plays.push((g) => ((g.S.slots[0].hype = 100), (g.S.slots[1].hp = 300), Object.assign(g.S.slots[1].body, { x: 2, z: -2 }), (g.S.slots[0].hp = 700), use(button, { x: 0, z: 1 }, 2, looks)(g)));
      plays.push((g) => (press(g, 0, 'mark', { target: 2 }), still(g, 0.6), press(g, 0, 'smash', { target: 2, yaw: 0 }), still(g, 2.5), looks(g)));
      plays.push((g) => (Object.assign(g.S.slots[1].body, { x: 1, z: -1 }), press(g, 1, 'mark', { target: 2 }), still(g, 0.6), press(g, 0, 'smash', { target: 2, yaw: 0 }), still(g, 1), looks(g)));
      plays.push((g) => (strikes(4)(g), looks(g)));
      plays.push((g) => (run(g, 3.4), run(g, 0.5, (s) => (s === 0 ? { x: 0, z: 0, yaw: 0, strike: true } : undefined)), looks(g)));
      plays.push((g) => (Object.assign(g.S.slots[1].body, { x: 1.5, z: 0.5 }), press(g, 0, 'big', { target: 2 }), still(g, 0.9), g.sim.rules.hurt(g.S, 2, 0, 60, 'paladin.strike'), g.sim.rules.hurt(g.S, 2, 1, 60, 'paladin.strike'), still(g, 2.4), looks(g)));
      plays.push((g) => ((g.S.slots[0].hp = 120), g.sim.rules.hurt(g.S, 2, 0, 90, 'paladin.strike'), still(g, 0.5), g.sim.rules.hurt(g.S, 2, 0, 500, 'paladin.strike'), still(g, 0.5), looks(g)));
      scene = (g) => plays; // compared one by one below
      const differs = plays.some((p) => {
        const [a, c] = compare(b.id, cls, p);
        return JSON.stringify(a) !== JSON.stringify(c);
      });
      if (!differs) missing.push(b.id);
      continue;
    }
    const [a, c] = compare(b.id, cls, scene);
    if (JSON.stringify(a) === JSON.stringify(c)) missing.push(b.id + ' ' + a);
  }
  assert.deepEqual(missing, []);
});
test('no foreign class cards, no card twice, and the first draft has a card of the class', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const g = match([['warrior', 'mage'], ['rogue', 'shaman', 'paladin']], { seed });
    play(g, { until: ({ S }) => S.m.phase === 'draft' });
    g.S.slots.forEach((u, i) => {
      const cards = g.S.draft.cards[i].map((id) => BOON[id]);
      assert.equal(new Set(cards).size, cards.length);
      assert.ok(cards.every((c) => !c.cls || c.cls === u.cls));
      assert.ok(cards.some((c) => c.cls === u.cls), 'own card for ' + u.cls);
    });
  }
});
test('every twist changes the round, except the one that says so', () => {
  const look = (twist) => {
    const g = fight(match([['warrior'], ['mage']], { twist }), [[0, 0, 0], [0, 2.2]]);
    press(g, 0, 'smash', { yaw: 0 });
    run(g, 6, (s) => (s === 0 ? { x: 0, z: 0, yaw: 0, strike: true } : undefined));
    return JSON.stringify([g.S.slots.map((u) => [Math.round(u.hp), Math.round(u.hype), u.body.x.toFixed(1), u.body.z.toFixed(1)]), g.S.things.length, g.S.fire, g.S.dampen]);
  };
  const plain = look('none');
  for (const t of TWISTS) if (t.id !== 'none') (t.head ? assert.equal : assert.notEqual)(look(t.id), plain, t.id);
});
test('classes and limits of the tables fit together', () => {
  assert.equal(CLASS_IDS.length, 5);
  assert.ok(COMBAT.control.stun <= 1.2 && COMBAT.control.down <= 1.2 && HYPE.carryMax <= 60);
});
