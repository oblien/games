// Hush, limits of control, chickens, eggs, hazards, things that roll. The rules people will argue about.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ABILITIES } from '../src/data/abilities.js';
import { CLASSES } from '../src/data/classes.js';
import { CHICKEN, COMBAT, HAZARDS, HYPE, ROUND } from '../src/data/rules.js';
import { fight, match, named, press, run, tick } from './helpers/duel.mjs';

const near = (a, b, slack, text) => assert.ok(Math.abs(a - b) <= slack, `${text ?? ''} ${a} should be about ${b}`);
const ring = (teams, spots, more) => fight(match(teams, more), spots);
const MS = 1000 / 30;

test('Hush: pressed before the bar is full it counts, even when it travels 200 ms. Pressed after: no', () => {
  const cast = ABILITIES['mage.big'].cast;
  for (const [early, travel, good] of [[MS, 0, true], [MS, 200, true], [500, 200, true], [-60, 0, false], [-60, 150, false], [MS, 60, true]]) {
    const g = ring([['mage'], ['rogue']], [[0, 0], [0, 3]]);
    press(g, 0, 'big', { target: 1 });
    const start = g.clock.now;
    run(g, cast - early / 1000 + travel / 1000);
    assert.equal(press(g, 1, 'hush', { target: 0, seen: g.clock.now - travel }), null);
    run(g, 0.6);
    const how = named(g, 'castEnd')[0].how;
    assert.equal(how, good ? 'hushed' : 'done', `pressed ${early} ms before the end, ${travel} ms on the way`);
    assert.equal(g.S.slots[1].form, good ? 'fighter' : 'chicken');
    if (good) {
      assert.ok(g.S.slots[1].hype >= HYPE.hush);
      assert.ok((g.S.slots[1].ready.hush - start) / 1000 < cast + 0.3 + COMBAT.hushHitCd + 0.2, 'short rest after a good one');
      assert.ok(g.S.slots[0].ready.big - g.clock.now > (COMBAT.hushMinCd - 0.7) * 1000);
      assert.equal(g.S.slots[1].stats.hush, 1);
      assert.equal(g.S.slots[0].stats.hushed, 1);
    }
  }
});
test('an old picture is worth at most 0.4 s, a missed Hush rests 12 s', () => {
  const g = ring([['mage'], ['rogue']], [[0, 0], [0, 3]]);
  press(g, 0, 'big', { target: 1 });
  run(g, 2);
  assert.equal(g.S.slots[1].form, 'chicken');
  const h = ring([['mage'], ['rogue']], [[0, 0], [0, 3]]);
  press(h, 1, 'hush', { target: 0, seen: 0 });
  run(h, 0.2);
  assert.equal(named(h, 'hush')[0].ok, 0);
  near((h.S.slots[1].ready.hush - h.clock.now) / 1000, 11.8, 0.1);
});
test('two hushes on one cast: the first gets the Hype, the second is not punished', () => {
  const g = ring([['mage'], ['rogue', 'shaman']], [[0, 0], [0, 3], [0, 10]]);
  press(g, 0, 'big', { target: 1 });
  run(g, 0.6);
  press(g, 2, 'hush', { target: 0 });
  tick(g);
  press(g, 1, 'hush', { target: 0 });
  run(g, 0.6);
  assert.equal(named(g, 'castEnd').length, 1);
  assert.equal(g.S.slots[2].stats.hush + g.S.slots[1].stats.hush, 1);
  assert.ok(g.S.slots[1].ready.hush - g.clock.now < 5000);
});
test('the shield bounces and stops a second caster', () => {
  const g = ring([['paladin'], ['mage', 'shaman']], [[0, 0], [0, 10], [4, 13]]);
  press(g, 1, 'big', { target: 0 });
  press(g, 2, 'big', { target: 0 });
  run(g, 0.4);
  press(g, 0, 'hush', { target: 1 });
  run(g, 0.8);
  assert.equal(named(g, 'castEnd').filter((e) => e.how === 'hushed').length, 2);
});
test('controls: second in 12 s lasts half, third does nothing, never more than 1.2 s at once', () => {
  const g = ring([['warrior'], ['mage']], [[0, 0], [0, 5]]), c = (kind, s) => g.sim.rules.control(g.S, 1, kind, s, 0);
  near(c('stun', 1), 1, 0.001);
  run(g, 1.2);
  near(c('stun', 1), 0.5, 0.001);
  run(g, 1);
  assert.equal(c('stun', 1), 0);
  assert.equal(named(g, 'cc').at(-1).kind, 'immune');
  run(g, 12);
  near(c('stun', 5), 1.2, 0.001);
  const h = ring([['warrior'], ['mage']], [[0, 0], [0, 5]]);
  h.sim.rules.control(h.S, 1, 'stun', 1.2, 0);
  run(h, 0.9);
  h.sim.rules.control(h.S, 1, 'down', 1, 0);
  let held = 0;
  while (h.sim.rules.held(h.S.slots[1], h.clock.now)) tick(h), held++;
  assert.ok(0.9 + held / 30 < 1.35, 'together ' + (0.9 + held / 30));
});
test('Break Free: same button, clears everything, a second of peace, half a minute of rest', () => {
  const g = ring([['mage'], ['warrior']], [[0, 0], [0, 5]]), u = g.S.slots[1];
  press(g, 0, 'mark', { target: 1 });
  run(g, 0.4);
  g.sim.rules.control(g.S, 1, 'stun', 1.2, 0);
  assert.equal(press(g, 1, 'smash', { target: 0 }), 'stunned');
  u.queue = null;
  assert.equal(press(g, 1, 'dash'), null);
  assert.equal(named(g, 'free').length, 1);
  assert.ok(!u.mark && !(u.until.stun > g.clock.now) && !(u.until.root > g.clock.now));
  assert.equal(g.sim.rules.control(g.S, 1, 'stun', 1, 0), 0);
  near((u.ready.break - g.clock.now) / 1000, COMBAT.breakCd, 0.01);
  assert.equal(u.ready.dash <= g.clock.now, true, 'the dash itself is still there');
  run(g, 1.1);
  g.sim.rules.control(g.S, 1, 'stun', 1, 0);
  assert.equal(press(g, 1, 'dash'), 'stunned');
});
test('Cluck!: three and a half seconds or 180 damage, runs, pecks, cannot be a target of the soft lock', () => {
  const make = () => {
    const g = ring([['mage', 'warrior'], ['warrior']], [[0, 0], [8, 0], [0, 10]]);
    press(g, 0, 'big', { target: 2 });
    run(g, 1.6);
    assert.equal(g.S.slots[2].form, 'chicken');
    return g;
  };
  let g = make();
  const z = g.S.slots[2].body.x;
  run(g, 1, (s) => (s === 2 ? { x: 1, z: 0, yaw: 0 } : undefined));
  near(g.S.slots[2].body.x - z, CHICKEN.speed, 1);
  run(g, 2.6);
  assert.equal(g.S.slots[2].form, 'fighter');
  g = make();
  g.sim.rules.hurt(g.S, 0, 2, 120, 'mage.strike');
  assert.equal(g.S.slots[2].form, 'chicken');
  g.sim.rules.hurt(g.S, 0, 2, 70, 'mage.strike');
  assert.equal(g.S.slots[2].form, 'fighter');
  g = make();
  assert.equal(press(g, 2, 'big'), 'chicken');
  assert.equal(press(g, 2, 'dash'), null);
  assert.equal(g.S.slots[2].form, 'fighter', 'Break Free ends it');
});
test('whoever falls is an egg, then a chicken: cannot be hurt, cannot win, gets hats and assists right', () => {
  const g = ring([['mage', 'warrior'], ['warrior', 'rogue']], [[0, 0], [2, 0], [0, 5], [20, 20]]);
  g.sim.rules.hurt(g.S, 1, 2, 100, 'warrior.strike');
  g.sim.rules.hurt(g.S, 0, 2, 99999, 'mage.smash', 'heavy');
  const fall = named(g, 'fall')[0];
  assert.deepEqual([fall.to, fall.by, fall.help, fall.what], [2, 0, 1, 'mage.smash']);
  assert.deepEqual([g.S.slots[0].stats.takedowns, g.S.slots[1].stats.assists, g.S.slots[2].stats.falls], [1, 1, 1]);
  run(g, 1.2);
  assert.equal(g.S.slots[2].form, 'egg');
  run(g, 0.9);
  assert.equal(g.S.slots[2].form, 'chicken');
  assert.equal(g.sim.rules.hurt(g.S, 0, 2, 500, 'mage.smash'), 0);
  assert.equal(press(g, 0, 'mark', { target: 2 }), 'target');
  g.sim.rules.hurt(g.S, 0, 3, 99999, 'mage.smash');
  run(g, 0.5);
  assert.equal(g.S.m.phase, 'end');
  assert.deepEqual(g.S.m.score, [1, 0]);
});
test('a chicken pecks, delays a cast twice at most, and can land the last blow', () => {
  const g = ring([['mage'], ['warrior', 'rogue']], [[0, 0], [0, 12], [0.8, 0.8]]);
  g.sim.rules.hurt(g.S, 0, 2, 99999, 'mage.smash');
  run(g, 2);
  assert.equal(g.S.slots[2].form, 'chicken');
  Object.assign(g.S.slots[2].body, { x: 0.8, z: 0.8 });
  press(g, 0, 'big', { target: 1 });
  const ms = g.S.slots[0].cast.ms;
  for (let i = 0; i < 3; i++) {
    g.S.slots[2].ready.peck = 0;
    assert.equal(press(g, 2, 'smash'), null);
    run(g, 0.1);
  }
  near(g.S.slots[0].cast.ms - ms, 2 * CHICKEN.peck.delay * 1000, 1);
  assert.equal(named(g, 'hit').filter((e) => e.what === 'peck')[0].amount, CHICKEN.peck.damage);
  g.S.slots[0].hp = 10;
  g.S.slots[2].ready.peck = 0;
  press(g, 2, 'smash');
  assert.equal(named(g, 'fall').at(-1).what, 'peck');
  assert.equal(g.S.slots[2].stats.peckdowns, 1);
});
test('eggs trip friend and foe, golden eggs pay the team, at most two per chicken', () => {
  for (const who of [0, 1]) {
    const g = ring([['mage', 'warrior'], ['warrior']], [[0, 0], [10, 10], [-10, 10]], { boons: [[[], ['goose']], [[]]] });
    g.sim.rules.hurt(g.S, 2, 1, 99999, 'warrior.smash');
    run(g, 2);
    Object.assign(g.S.slots[1].body, { x: 5, z: 0, yaw: Math.PI / 2 });
    press(g, 1, 'mark');
    run(g, 0.8);
    assert.equal(g.S.things.filter((t) => t.kind === 'goldegg').length, 1);
    const egg = g.S.things[0], v = who ? 2 : 0, hype = g.S.slots[0].hype;
    Object.assign(g.S.slots[v].body, { x: egg.x - 1.5, z: egg.z });
    run(g, 0.5, (s) => (s === v ? { x: 1, z: 0, yaw: Math.PI / 2 } : undefined));
    assert.equal(named(g, 'slip').length, 1);
    assert.equal(g.S.things.length, 0);
    assert.ok(g.S.slots[v].until.down > g.clock.now - 400);
    assert.equal(g.S.slots[v].stats.slips, 1);
    assert.equal(g.S.slots[0].hype - hype > 9, who === 1, 'only enemies pay');
    for (let i = 0; i < 4; i++) (g.S.slots[1].ready.egg = 0), press(g, 1, 'mark'), run(g, 0.2);
    assert.equal(g.S.things.length, 2);
  }
});
test('any Smash sends a chicken flying, it is dizzy and the smasher gets Hype', () => {
  for (const cls of Object.keys(CLASSES)) {
    const g = ring([[cls], ['mage', 'mage']], [[0, 0, 0], [20, 20], [0, 2]]);
    g.sim.rules.hurt(g.S, 0, 2, 99999, 'combo');
    run(g, 2);
    Object.assign(g.S.slots[2].body, { x: 0, z: 2 });
    const hype = (g.S.slots[0].hype = 0);
    assert.equal(press(g, 0, 'smash', { yaw: 0 }), null, cls);
    run(g, 1.6);
    assert.equal(named(g, 'punt').length, 1, cls);
    near(g.S.slots[2].body.z, 14, 1.2, cls);
    assert.ok(g.S.slots[0].hype > hype + HYPE.punt);
    assert.equal(press(g, 2, 'mark'), 'busy');
  }
});
test('knocked into something hard: sign, damage, stun, Hype for the thrower', () => {
  const cases = [['tusk', [0, -17], [0, -18.6], 'spikes'], ['tusk', [-12.5, -8.5], [-12.5, -9.6], 'pillar'], ['lion', [9, 0], [9, -2.2], 'statue'], ['lion', [-12, -11], [-12, -13], 'brazier'], ['lion', [25, -6], [27.6, -6], 'fence'], ['tusk', [25, -6], [27.6, -6], 'spikes']];
  for (const [arena, me, foe, kind] of cases) {
    const g = ring([['shaman'], ['mage']], [me, foe], { arena });
    press(g, 0, 'smash');
    run(g, 0.8);
    assert.equal(named(g, 'bonk')[0]?.kind, kind, arena + ' ' + kind);
    assert.equal(g.S.slots[1].stats.bonked, 1);
    assert.ok(named(g, 'hype').some((e) => e.why === 'bonk' && e.to === 0));
    if (kind === 'brazier') {
      run(g, 4);
      near(named(g, 'hit').filter((e) => e.what === 'brazier').reduce((n, e) => n + e.amount, 0), HAZARDS.brazier.damage * HAZARDS.brazier.time, 25);
    } else assert.ok(named(g, 'cc').some((e) => e.kind === 'stun'));
  }
});
test('running into a wall or dashing against it does not hurt', () => {
  const g = ring([['warrior'], ['mage']], [[-12.5, -6, Math.PI], [20, 20]]);
  press(g, 0, 'dash', { z: -1 });
  run(g, 1.5, (s) => (s === 0 ? { x: 0, z: -1, yaw: Math.PI } : undefined));
  assert.equal(named(g, 'bonk').length, 0);
});
test('Barrel Run: warning, five barrels, 90 damage and down. A Smash sends one back', () => {
  const g = ring([['warrior'], ['mage']], [[0, 0], [20, 5]]);
  run(g, ROUND.eventFirst + 0.2);
  assert.deepEqual(named(g, 'stage').map((e) => e.kind).filter((kind) => kind !== 'boo'), ['warn', 'barrels']);
  assert.equal(g.S.things.filter((t) => t.kind === 'barrel').length, 5);
  const t = g.S.things.find((x) => x.kind === 'barrel');
  Object.assign(g.S.slots[1].body, { x: t.x, z: t.z + Math.sign(t.vz) * 2 });
  run(g, 0.4);
  assert.ok(named(g, 'hit').some((e) => e.what === 'barrel' && e.to === 1 && e.amount === HAZARDS.barrel.damage));
  assert.equal(g.S.slots[1].stats.barrels, 1);
  const b = g.S.things.find((x) => x.kind === 'barrel' && x !== t);
  const dir = Math.sign(b.vz);
  Object.assign(b, { x: 0, z: 0, vx: 0 });
  Object.assign(g.S.slots[0].body, { x: 0, z: dir * 5 });
  press(g, 0, 'smash', { yaw: dir > 0 ? Math.PI : 0, target: null });
  run(g, 0.4);
  assert.ok(b.team === 0 && b.by === 0 && Math.sign(b.vz) === -dir, 'rolls back');
});
test('Lion Roar: the cone pushes and slows', () => {
  const g = ring([['warrior'], ['mage']], [[9, 0], [-20, -5]], { arena: 'lion' });
  run(g, ROUND.eventFirst - 0.5);
  Object.assign(g.S.slots[0].body, { x: 9, z: -1.5 });
  const zone = named(g, 'zone').find((e) => e.what === 'statue' && e.x === 9);
  assert.ok(zone, 'the warning shows the cone');
  Object.assign(g.S.slots[0].body, { x: 9 + Math.sin(zone.yaw) * 6, z: -7 + Math.cos(zone.yaw) * 6 });
  run(g, 0.7);
  assert.ok(named(g, 'knock').some((e) => e.to === 0 && e.by === null));
  assert.ok(g.S.slots[0].until.slow > g.clock.now);
});
test('the crowd throws a drumstick to the weaker side, and it heals a fifth', () => {
  const g = ring([['warrior'], ['mage']], [[0, 20], [0, -20]]);
  g.S.slots[1].hp = 600;
  run(g, ROUND.drumstickAt + 1.5);
  const t = g.S.things.find((x) => x.kind === 'drumstick');
  assert.ok(t && Math.hypot(t.x, t.z + 20) < 7, 'near the mage');
  Object.assign(g.S.slots[1].body, { x: t.x, z: t.z });
  const hp = g.S.slots[1].hp;
  run(g, 2.4);
  near(g.S.slots[1].hp - hp, ROUND.drumstick.heal * g.S.slots[1].hpMax * (1 - g.S.dampen), 25);
  assert.equal(named(g, 'eat')[0].by, 1);
});
test('hiding is boring: the crowd boos and takes Hype', () => {
  const g = ring([['warrior'], ['mage']], [[0, 30], [0, -30]]);
  g.S.slots[0].hype = 60;
  run(g, ROUND.staleAfter + 5);
  assert.ok(named(g, 'stage').some((e) => e.kind === 'boo'));
  assert.ok(g.S.slots[0].hype < 73);
});
test('the smaller side builds Hype faster', () => {
  const gain = (teams) => {
    const g = ring(teams, [[0, 0], [0, 3]]);
    g.sim.rules.hype(g.S, g.S.slots[0], 10);
    return g.S.slots[0].hype;
  };
  assert.ok(gain([['mage'], ['mage', 'mage']]) > gain([['mage'], ['mage']]) * 1.3);
});
