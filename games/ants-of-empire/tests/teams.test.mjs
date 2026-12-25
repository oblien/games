// Two against two. Run: node --test games/ants-of-empire/tests/teams.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBattle, advance, command, spawn, restore } from '../assets/rules.js';
import { WILD, PAIRS, homeOf, near, friends, allies, rivals, playing } from '../assets/field.js';
import { suggestedFence, findWay, buildFence, sections } from '../assets/fence.js';

const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const run = (s, seconds, each) => {
  for (let i = 0; i < seconds * 20 && s.winner === undefined; i++) (advance(s, 0.05), each?.(s), (s.events.length = 0));
};
const teams = (map = 1, level = 'Normal') => createBattle(map, level, 4, PAIRS);
// A battle where the bots do nothing by themselves.
function calm(parties = PAIRS) {
  const s = createBattle(1, 'Normal', 4, parties);
  for (const side of s.sides) if (side.ai) side.ai.next = 1e9;
  return s;
}
const nest = (s, team) => s.entities.find((e) => e.kind === 'nest' && e.team === team);
const kill = (s, team, by, each) => {
  s.entities = s.entities.filter((e) => e.team !== team || (e.kind !== 'soldier' && e.kind !== 'spitter'));
  nest(s, team).hp = 5;
  Object.assign(spawn(s, by, 'beetle', near(s, team, 26, 57.5)), { order: 'fight', target: nest(s, team).id });
  run(s, 8, each);
};
const messages = (list) => (s) => list.push(...s.events.map((e) => e.message).filter(Boolean));

test('you and white are friends, red and violet are friends', () => {
  const s = teams();
  assert.deepEqual([allies(s, 0), rivals(s, 0)], [[3], [1, 2]]);
  assert.deepEqual([allies(s, 1), rivals(s, 1)], [[2], [0, 3]]);
  assert.ok(!friends(s, 0, WILD));
  // Without teams nobody has a friend.
  const alone = createBattle(1, 'Normal', 4);
  assert.deepEqual([allies(alone, 0), rivals(alone, 0)], [[], [1, 2, 3]]);
});

test('friends never fight each other, not even when told to', () => {
  const s = calm();
  s.entities = s.entities.filter((e) => e.kind !== 'soldier' && e.kind !== 'spitter');
  const mine = [0, 1, 2].map((i) => spawn(s, 0, 'soldier', near(s, 3, 26 + i, 57))),
    theirs = [0, 1, 2].map((i) => spawn(s, 3, 'soldier', near(s, 3, 26 + i, 55.5)));
  assert.equal(command(s, { type: 'order', ids: mine.map((e) => e.id), target: theirs[0].id, point: { x: theirs[0].x, z: theirs[0].z } }), undefined);
  run(s, 15, (s) => assert.ok(!s.events.some((e) => e.type === 'hit' || e.type === 'shot')));
  for (const e of [...mine, ...theirs, nest(s, 3)]) assert.equal(e.hp, e.maxHp);
});

test('an enemy of your ally is your enemy', () => {
  const s = calm(),
    mine = spawn(s, 0, 'soldier', { x: 80, z: 60 }),
    red = spawn(s, 1, 'worker', { x: 83, z: 60 });
  run(s, 6);
  assert.ok(red.hp < red.maxHp && mine.hp > 0);
});

test('the bots only ever aim at the other side', () => {
  for (const map of [1, 2, 3]) {
    const s = teams(map, 'Hard');
    run(s, 200, (s) => s.sides.forEach((side, team) => side.ai && !side.out && assert.ok(!friends(s, side.ai.foe, team))));
  }
});

test('the first attack on you still comes at 2:30, and only from an enemy', () => {
  for (const map of [1, 2, 3]) {
    const s = teams(map);
    let when, who;
    run(s, 156, (s) => {
      const e = s.events.find((e) => /war party/.test(e.message));
      e && (when ??= s.time) && (who ??= e.team);
    });
    assert.ok(when > 149 && when < 156, `${map}: ${when}`);
    assert.ok(who === 1 || who === 2, `${who}`);
  }
});

test('when your nest falls the ally fights on, and both can still win', () => {
  const s = calm(),
    said = [];
  kill(s, 0, 1, messages(said));
  assert.equal(s.winner, undefined);
  assert.ok(said.includes('Your nest has fallen. Your ally fights on!'));
  assert.ok(!playing(s, 0) && !s.entities.some((e) => e.team === 0 && e.hp > 0));
  assert.equal(command(s, { type: 'fence', ids: [], sections: [{ x: 60, z: 60, angle: 0 }] }), 'Your nest has fallen');
  kill(s, 1, 3);
  assert.equal(s.winner, undefined);
  kill(s, 2, 3);
  assert.ok(friends(s, s.winner, 0));
});

test('the battle is lost when both nests of a side are gone', () => {
  const s = calm();
  kill(s, 3, 2);
  assert.equal(s.winner, undefined);
  kill(s, 0, 1);
  assert.ok(friends(s, s.winner, 1));
});

test('your ants walk through the gate of your ally, the enemy has to break in', () => {
  for (const map of [1, 2, 3]) {
    const s = createBattle(map, 'Normal', 4, PAIRS);
    for (const side of s.sides) side.ai && (side.ai.next = 1e9);
    s.sides[3].leaf = 5e3;
    assert.equal(buildFence(s, [], suggestedFence(s, 3), 3), undefined);
    for (const e of sections(s, 3)) ((e.progress = 1), (e.hp = e.maxHp));
    const mine = spawn(s, 0, 'soldier', { x: 80, z: 96 }),
      goal = homeOf(s, 3);
    assert.equal(command(s, { type: 'order', ids: [mine.id], point: near(s, 3, 26, 57) }), undefined);
    run(s, 60);
    assert.ok(far(mine, goal) < 12, `map ${map}: ${far(mine, goal).toFixed(1)} away`);
    assert.ok(sections(s, 3).every((e) => e.hp === e.maxHp));
  }
});

test('friends hold the Sun Relic together and share its amber', () => {
  const s = calm(),
    relic = s.entities.find((e) => e.kind === 'relic'),
    said = [];
  spawn(s, 3, 'guardian', { x: 85, z: 80 });
  spawn(s, 0, 'guardian', { x: 75, z: 80 });
  run(s, 10, messages(said));
  assert.ok(friends(s, relic.team, 0), `${relic.team}`);
  const [me, red, , ally] = s.sides.map((side) => side.amber);
  for (const e of s.entities) e.kind === 'worker' && (e.order = undefined);
  run(s, 10);
  assert.ok(s.sides[0].amber - me > 14 && s.sides[3].amber - ally > 14, 'both get amber');
  assert.ok(s.sides[1].amber - red < 14, 'the enemy does not');
});

test('your ally sends help when your nest is attacked, and goes home again', () => {
  const s = teams(2),
    said = [];
  run(s, 100);
  // The enemies stay at home, only this group comes.
  s.sides[1].ai.next = s.sides[2].ai.next = 1e9;
  s.sides[3].ai.attack = 1e9;
  const wave = Array.from({ length: 6 }, (_, i) => spawn(s, 1, 'soldier', near(s, 0, 32 + (i % 3), 50 + (i >> 1))));
  for (const e of wave) e.maxHp = e.hp = 260;
  const white = () => s.entities.filter((e) => e.team === 3 && (e.kind === 'soldier' || e.kind === 'spitter') && far(e, homeOf(s, 0)) < 26).length;
  let most = 0;
  run(s, 45, (s) => (messages(said)(s), (most = Math.max(most, white()))));
  assert.ok(said.includes('Your ally is sending help!'), said.join(' | '));
  assert.ok(most >= 2, `${most} came`);
  assert.ok(playing(s, 0));
  for (const e of wave) e.hp = 0;
  run(s, 60);
  assert.equal(white(), 0);
});

test('your ally joins your attack', () => {
  const s = teams(1),
    said = [];
  run(s, 200);
  s.sides[1].ai.next = s.sides[2].ai.next = 1e9;
  s.sides[3].ai.attack = s.time + 60;
  s.sides[3].ai.foe = 1;
  for (let i = 0; i < 6; i++) spawn(s, 3, 'soldier', near(s, 3, 30 + i, 57));
  for (let i = 0; i < 8; i++) Object.assign(spawn(s, 0, 'soldier', near(s, 2, 40 + (i % 4), 55 + (i >> 2))), { hp: 5e3, maxHp: 5e3 });
  run(s, 15, messages(said));
  assert.ok(said.includes('Your ally is joining your attack!'), said.join(' | '));
  const goes = s.entities.filter((e) => e.team === 3 && e.troop !== undefined);
  assert.ok(goes.length > 2, `${goes.length}`);
});

test('a saved battle keeps its teams', () => {
  const s = teams(3);
  run(s, 20);
  const again = restore(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(again.sides.map((side) => side.party), PAIRS);
  assert.deepEqual(allies(again, 0), [3]);
});

test('any other split works too: one against three', () => {
  const s = calm([0, 1, 1, 1]);
  assert.deepEqual(rivals(s, 0), [1, 2, 3]);
  kill(s, 1, 0);
  kill(s, 2, 0);
  assert.equal(s.winner, undefined);
  kill(s, 3, 0);
  assert.equal(s.winner, 0);
});
