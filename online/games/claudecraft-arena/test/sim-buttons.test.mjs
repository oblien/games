// The seven buttons, class by class, in the pure simulation.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ABILITIES, ability } from '../src/data/abilities.js';
import { CLASSES, CLASS_IDS } from '../src/data/classes.js';
import { COMBOS, MARKS } from '../src/data/marks.js';
import { COMBAT, HYPE } from '../src/data/rules.js';
import { packEvent } from '../src/protocol.js';
import { fight, match, named, press, run, tick } from './helpers/duel.mjs';

const near = (a, b, slack, text) => assert.ok(Math.abs(a - b) <= slack, `${text ?? ''} ${a} should be about ${b}`);
/** Two or more fighters face each other on free sand. */
const ring = (teams, spots, more) => fight(match(teams, more), spots);
const hold = (g, slot, more = {}) => (s) => (s === slot ? { x: 0, z: 0, yaw: null, strike: true, flex: false, target: null, px: null, pz: null, ...more } : undefined);

test('every strike hits in its rhythm and chains', () => {
  for (const cls of CLASS_IDS) {
    const s = CLASSES[cls].strike, d = s.ranged ? 9 : 2.2, g = ring([[cls], ['warrior']], [[0, 0], [0, d, Math.PI]]), hp = g.S.slots[1].hp;
    run(g, 5, hold(g, 0));
    const hits = named(g, 'hit').filter((e) => e.what === cls + '.strike' && e.to === 1), uses = named(g, 'use').filter((e) => e.by === 0);
    near(uses.length, 5 / s.every, 1.2, cls + ' strikes in 5 s');
    assert.ok(hits.length >= uses.length - 1, cls);
    assert.equal(hp - g.S.slots[1].hp, hits.reduce((n, e) => n + e.amount, 0));
    if (s.damage.length === 3) assert.ok(hits.some((e) => e.how === 'heavy' && e.amount === s.damage[2]), cls + ' third blow');
    assert.equal(named(g, 'shot').length > 0, !!s.ranged);
  }
});
test('nobody strikes through a pillar or out of reach, a close miss is closed by a lunge', () => {
  let g = ring([['mage'], ['warrior']], [[-12.5, -20], [-12.5, -8]]);
  run(g, 2, hold(g, 0));
  assert.equal(named(g, 'hit').length, 0);
  assert.equal(press(g, 0, 'mark', { target: 1 }), 'sight');
  g = ring([['warrior'], ['mage']], [[0, 0], [0, 6]]);
  run(g, 1, hold(g, 0));
  assert.equal(named(g, 'use').length, 0);
  g = ring([['warrior'], ['mage']], [[0, 0], [0, 4.6]]);
  run(g, 0.5, hold(g, 0));
  assert.ok(named(g, 'hit').length && g.S.slots[0].body.z > 0.8, 'stepped in');
});
test('marks: damage, side effects, one per enemy, six seconds', () => {
  for (const cls of CLASS_IDS) {
    const a = ability(cls, 'mark'), d = a.range > 5 ? 9 : 2.2, g = ring([[cls], ['paladin']], [[0, 0], [0, d]]);
    assert.equal(press(g, 0, 'mark', { target: 1 }), null);
    run(g, 0.8);
    const v = g.S.slots[1];
    assert.equal(v.mark?.id, CLASSES[cls].mark);
    assert.equal(named(g, 'hit')[0].amount, a.damage);
    if (a.slow) assert.ok(v.until.slow > g.clock.now);
    if (a.root) assert.ok(v.until.root > g.clock.now);
    if (a.dot) assert.equal(v.dots.length, 1);
    assert.equal(press(g, 0, 'mark', { target: 1 }), 'cooldown');
    run(g, 6);
    assert.equal(v.mark, null);
  }
  const g = ring([['warrior', 'mage'], ['paladin']], [[0, 0], [3, 0], [0, 2.2]]);
  press(g, 0, 'mark', { target: 2 });
  run(g, 0.6);
  press(g, 1, 'mark', { target: 2 });
  run(g, 0.6);
  assert.equal(g.S.slots[2].mark.id, 'frozen');
});
test('smash: alone, by a friend, stolen. Damage, Hype and a name for all 25 pairs', () => {
  for (const marker of CLASS_IDS) for (const popper of CLASS_IDS) {
    const M = MARKS[CLASSES[marker].mark], reach = (c) => (ability(c, 'mark').range > 5 ? 2.4 : 2.2);
    const g = ring([[marker, popper], ['paladin', 'paladin']], [[0, 0], [1.4, 0], [0, reach(marker)], [20, 20]]);
    press(g, 0, 'mark', { target: 2 });
    run(g, 0.5);
    const hype = g.S.slots.map((u) => u.hype);
    assert.equal(press(g, 1, 'smash', { target: 2, yaw: Math.atan2(-1.4, 2.3) }), null);
    run(g, 0.6);
    const pop = named(g, 'pop')[0];
    assert.ok(pop, marker + ' + ' + popper);
    assert.deepEqual([pop.how, pop.amount, pop.owner, pop.by], ['friend', M.friend, 0, 1]);
    assert.ok(COMBOS[pop.mark][popper].length > 3);
    assert.ok(g.S.slots[0].hype - hype[0] >= HYPE.friendCombo && g.S.slots[1].hype - hype[1] >= HYPE.friendCombo);
    assert.equal(g.S.slots[0].stats.combos, 1);
    assert.equal(g.S.slots[1].stats.combos, 1);
    if (M.cloud) assert.ok(g.S.things.some((t) => t.kind === 'cloud'));
    if (M.weak) assert.ok(g.S.slots[2].until.weak > g.clock.now);
  }
  const g = ring([['mage'], ['paladin']], [[0, 0], [0, 3]]);
  press(g, 0, 'mark', { target: 1 });
  run(g, 0.5);
  press(g, 0, 'smash', { target: 1 });
  run(g, 0.5);
  assert.deepEqual([named(g, 'pop')[0].how, named(g, 'pop')[0].amount], ['own', 150]);
  const f = fight(match([['mage'], ['warrior'], ['paladin']].map((t) => t), { mode: 'ring', ffa: true }), [[0, 0], [1.5, 1], [0, 3]]);
  press(f, 0, 'mark', { target: 2 });
  run(f, 0.5);
  press(f, 1, 'smash', { target: 2 });
  run(f, 0.6);
  assert.deepEqual([named(f, 'pop')[0].how, named(f, 'pop')[0].amount], ['stolen', Math.round(270 * 0.75)]);
});
test('the charge of a shaman jumps, the verdict heals the team', () => {
  const g = ring([['shaman', 'shaman'], ['paladin', 'mage', 'rogue']], [[0, 0], [1, 0], [0, 3], [4, 6], [-3, 7]]);
  g.S.slots[0].hp = 500;
  press(g, 0, 'mark', { target: 2 });
  run(g, 0.4);
  press(g, 1, 'smash', { target: 2 });
  run(g, 0.4);
  assert.deepEqual(new Set(named(g, 'hit').filter((e) => e.what === 'combo').map((e) => e.to)), new Set([2, 3, 4]));
  const h = ring([['paladin', 'mage'], ['warrior']], [[0, 0], [1.5, 0], [0, 2.3]]);
  h.S.slots[0].hp = h.S.slots[1].hp = 900;
  press(h, 0, 'mark', { target: 2 });
  run(h, 0.4);
  press(h, 1, 'smash', { target: 2 });
  run(h, 0.4);
  assert.deepEqual(named(h, 'heal').filter((e) => e.what === 'combo').map((e) => e.amount), [140, 140]);
});
test('smash shapes: cone in front, circle around, knock away from the caster', () => {
  const g = ring([['warrior'], ['mage', 'mage', 'mage']], [[0, 0, 0], [0, 5], [5, 0], [0, -4]]);
  press(g, 0, 'smash', { yaw: 0 });
  assert.equal(named(g, 'zone').length, 1);
  run(g, 0.5);
  assert.deepEqual(named(g, 'hit').map((e) => e.to), [1]);
  run(g, 0.7);
  near(g.S.slots[1].body.z, 10, 0.8, 'flew five metres');
  const h = ring([['shaman'], ['mage', 'mage', 'mage']], [[0, 0, 0], [0, 5], [5, 0], [0, -4]]);
  press(h, 0, 'smash');
  run(h, 0.4);
  assert.equal(named(h, 'hit').length, 3);
});
test('Whirling Axe spins for five blows and can be hushed', () => {
  let g = ring([['warrior'], ['paladin']], [[0, 0], [0, 3]]);
  press(g, 0, 'big');
  run(g, 3);
  assert.equal(named(g, 'hit').filter((e) => e.what === 'warrior.big').length, ABILITIES['warrior.big'].channel.ticks);
  assert.equal(named(g, 'castEnd')[0].how, 'done');
  g = ring([['warrior'], ['rogue']], [[0, 0], [0, 3]]);
  press(g, 0, 'big');
  run(g, 1);
  press(g, 1, 'hush', { target: 0 });
  run(g, 2);
  assert.equal(named(g, 'castEnd')[0].how, 'hushed');
  assert.ok(named(g, 'hit').filter((e) => e.what === 'warrior.big').length <= 3);
});
test('Storm Chain hurts enemies and heals friends, Holy Light heals the weakest, Pickpocket steals', () => {
  const g = ring([['shaman', 'paladin'], ['warrior', 'mage']], [[0, 0], [2, 4], [0, 8], [3, 11]]);
  g.S.slots[1].hp = 400;
  press(g, 0, 'big', { target: 2 });
  run(g, 2);
  assert.equal(named(g, 'hit').filter((e) => e.what === 'shaman.big' && e.amount === ABILITIES['shaman.big'].damage).length, 2);
  assert.ok(named(g, 'heal').some((e) => e.to === 1));
  const before = g.S.slots[1].hp;
  press(g, 1, 'big');
  run(g, 2);
  const light = ABILITIES['paladin.big'];
  assert.ok(g.S.slots[1].hp - before > (light.self ?? light.heal) * 0.8 || g.S.slots[0].hp === g.S.slots[0].hpMax);
  const r = ring([['rogue'], ['mage']], [[0, 0], [0, 2]]);
  r.S.slots[1].hype = 80;
  press(r, 0, 'big', { target: 1 });
  run(r, 1.5);
  assert.ok(r.S.slots[1].hype < 56 && r.S.slots[0].hype > 28, 'Hype moved');
  assert.ok(r.S.slots[1].until.unarmed > r.clock.now);
  assert.equal(named(r, 'hype').filter((e) => e.why === 'steal').length, 2);
});
test('Big Ones break off behind a pillar, when the target is gone and when stunned', () => {
  const g = ring([['mage'], ['warrior']], [[-12.5, -20], [-6, -10]]);
  press(g, 0, 'big', { target: 1 });
  run(g, 0.5);
  Object.assign(g.S.slots[1].body, { x: -12.5, z: -9 });
  run(g, 1.5);
  assert.equal(named(g, 'castEnd')[0].how, 'cancel');
  assert.ok(g.S.slots[0].ready.big > g.clock.now);
  const h = ring([['mage'], ['warrior']], [[0, 0], [0, 6]]);
  press(h, 0, 'big', { target: 1 });
  run(h, 0.5);
  h.sim.rules.control(h.S, 0, 'stun', 0.5, 1);
  assert.equal(named(h, 'castEnd')[0].how, 'cancel');
});
test('a cast lands a grace after its bar is full, and slows the caster', () => {
  const g = ring([['mage'], ['warrior']], [[0, 0], [0, 10]]);
  press(g, 0, 'big', { target: 1 });
  run(g, 1.3 + COMBAT.castGrace - 0.05, () => ({ x: 1, z: 0, yaw: 0 }));
  assert.equal(g.S.slots[1].form, 'fighter');
  assert.ok(g.S.slots[0].body.x < 6.8 * 0.25 * 1.7, 'drifts at a quarter of the speed');
  run(g, 0.15);
  assert.equal(g.S.slots[1].form, 'chicken');
});
test('dashes: charge stuns, leap pushes, stride appears behind, pop jumps, spur shoves', () => {
  const at = { warrior: [0, 9], shaman: [0, 2.5], rogue: [0, 9, 0], mage: [0, 9], paladin: [0, 6] };
  for (const cls of CLASS_IDS) {
    const g = ring([[cls], ['warrior']], [[0, 0, 0], at[cls]]), u = g.S.slots[0], v = g.S.slots[1];
    assert.equal(press(g, 0, 'dash', { target: 1, z: cls === 'shaman' || cls === 'mage' ? -1 : 0 }), null);
    run(g, 0.7);
    if (cls === 'warrior') assert.ok(v.until.stun > g.clock.now && u.body.z > 7 && u.body.z < 8.6, 'stopped in front ' + u.body.z);
    if (cls === 'shaman') near(u.body.z, -7, 0.6), assert.ok(v.body.z > 4);
    if (cls === 'rogue') near(u.body.z, 9 - 1.35, 0.3, 'behind');
    if (cls === 'mage') near(u.body.z, -9, 0.2);
    if (cls === 'paladin') assert.ok(v.body.z > 8.5 && u.body.z > 7, 'shoved to ' + v.body.z);
    assert.ok(u.ready.dash > g.clock.now);
  }
});
test('dash cancels a cast and the Big One is back after three seconds', () => {
  const g = ring([['mage'], ['warrior']], [[0, 0], [0, 10]]);
  press(g, 0, 'big', { target: 1 });
  run(g, 0.6);
  assert.equal(press(g, 0, 'mark', { target: 1 }), 'busy');
  assert.equal(press(g, 0, 'dash', { x: 1, z: 0 }), null);
  assert.equal(named(g, 'castEnd')[0].how, 'cancel');
  near((g.S.slots[0].ready.big - g.clock.now) / 1000, COMBAT.dashCancelCd, 0.01);
  run(g, 2);
  assert.equal(g.S.slots[1].form, 'fighter');
});
test('ultimates need 100 Hype, push, last their time and end with a fall', () => {
  for (const cls of CLASS_IDS) {
    const a = ability(cls, 'ult'), g = ring([[cls], ['paladin', 'paladin']], [[0, 0], [0, 3], [6, 6]]), u = g.S.slots[0];
    u.hype = 99;
    assert.equal(press(g, 0, 'ult'), 'hype');
    u.hype = 100;
    assert.equal(press(g, 0, 'ult'), null);
    assert.ok(named(g, 'knock').length >= 1, cls + ' pushes');
    run(g, 0.7);
    assert.ok(u.until.ult > g.clock.now && named(g, 'ult')[0].on === 1);
    run(g, a.time + 0.3);
    assert.deepEqual(named(g, 'ult').map((e) => e.on), [1, 0]);
    if (a.every) assert.ok(named(g, 'hit').filter((e) => e.what === a.id).length >= 3, cls + ' hits by itself');
    if (a.shield) assert.ok(named(g, 'use').length);
    for (const e of g.events) packEvent(e.name, e);
  }
  const g = ring([['warrior'], ['mage']], [[0, 0], [0, 3]]);
  g.S.slots[0].hype = 100;
  press(g, 0, 'ult');
  run(g, 1);
  assert.equal(g.sim.rules.control(g.S, 0, 'stun', 1, 1), 0, 'War Frenzy cannot be stunned');
  g.sim.rules.hurt(g.S, 1, 0, 99999, 'combo');
  assert.equal(named(g, 'ult').at(-1).on, 0);
});
test('flex: Hype for holding it, embarrassment for being hit', () => {
  const pose = (g) => (s) => (s === 0 ? { x: 0, z: 0, yaw: null, strike: false, flex: true, target: null, px: null, pz: null } : undefined);
  const g = ring([['warrior'], ['mage']], [[0, 0], [0, 9]]);
  run(g, 1.3, pose(g));
  assert.ok(g.S.slots[0].hype >= HYPE.flex && g.S.slots[0].hype < HYPE.flex + 3);
  assert.equal(named(g, 'flex').at(-1).how, 'done');
  run(g, 3, pose(g));
  assert.equal(named(g, 'flex').filter((e) => e.how === 'done').length, 1, 'ten seconds of rest');
  const h = ring([['warrior'], ['mage']], [[0, 0], [0, 9]]);
  h.S.slots[0].hype = 50;
  run(h, 0.5, pose(h));
  h.sim.rules.hurt(h.S, 1, 0, 30, 'mage.strike', 'plain');
  assert.equal(named(h, 'flex').at(-1).how, 'fail');
  assert.ok(h.S.slots[0].hype < 43);
  const far = ring([['warrior'], ['mage']], [[0, -28], [0, 28]]);
  run(far, 1.4, pose(far));
  assert.ok(far.S.slots[0].hype < 3, 'nobody saw it');
});
test('a rogue left alone fades, and his first blow is an ambush', () => {
  const g = ring([['rogue'], ['mage']], [[0, 0], [0, 12]]);
  run(g, 3.2);
  assert.equal(g.S.slots[0].faded, true);
  assert.equal(press(g, 1, 'mark', { target: 0 }), 'target', 'cannot be locked from 12 metres');
  Object.assign(g.S.slots[0].body, { x: 0, z: 10.5 });
  run(g, 0.4, hold(g, 0));
  const hit = named(g, 'hit')[0];
  assert.deepEqual([hit.how, hit.amount > 80], ['ambush', true]);
  assert.ok(g.S.slots[1].until.stun > g.clock.now);
  assert.equal(g.S.slots[0].faded, false);
});
test('a press that comes a moment too early waits for its turn', () => {
  const g = ring([['warrior'], ['paladin']], [[0, 0], [0, 2.4]]);
  g.S.slots[0].ready.smash = g.clock.now + 200;
  assert.equal(press(g, 0, 'smash', { target: 1 }), 'cooldown');
  run(g, 0.8);
  assert.equal(named(g, 'hit').filter((e) => e.what === 'warrior.smash').length, 1);
});
test('nothing hits before FIGHT', () => {
  const g = match([['mage'], ['warrior']]);
  run(g, 4, () => ({ x: 0, z: 0, yaw: null, strike: true, flex: true }));
  assert.equal(press(g, 0, 'smash'), 'busy');
  assert.equal(g.events.filter((e) => e.name === 'hit' || e.name === 'use').length, 0);
  tick(g);
});
test('Double Dash: two at once, then one per cooldown, also during an ultimate that makes the Dash quick', () => {
  const rhythm = (boons, hype) => {
    const g = ring([['warrior'], ['mage']], [[0, 0], [0, 26]], { boons: [[boons], [[]]] });
    if (hype) (g.S.slots[0].hype = 100), press(g, 0, 'ult'), run(g, 0.8);
    const t0 = g.clock.now;
    g.events.length = 0;
    for (let i = 0; i < 30 * (hype ? 6 : 24); i++) press(g, 0, 'dash', { x: i % 40 < 20 ? 1 : -1 }), tick(g), g.S.slots.forEach((u) => (u.hp = u.hpMax));
    return named(g, 'use').filter((e) => e.by === 0).map((e) => Math.round((e.at - t0) / 1000));
  };
  assert.deepEqual([rhythm([]), rhythm(['doubledash'])], [[0, 10, 20], [0, 0, 10, 20]]);
  assert.deepEqual([rhythm([], true), rhythm(['doubledash'], true)], [[0, 2, 4, 6].slice(0, rhythm([], true).length), [0, ...rhythm([], true)]]);
});
