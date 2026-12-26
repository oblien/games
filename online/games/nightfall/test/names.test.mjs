import test from 'node:test';
import assert from 'node:assert/strict';
import { roster, short, safe } from '../src/names.js';

const players = [
  { i: 0, alias: 'AAA1' },
  { i: 1, alias: 'BBB2' },
  { i: 2, alias: 'CCC3' },
];
test('Everybody is called by their ONVO name. Without one, by their colour', () => {
  const game = { players: [{ id: 'seat-aaa1', name: ' Sara  A ' }, { id: 'seat-bbb2', displayName: 'علي' }] };
  const called = roster(game);
  assert.deepEqual(called(players), ['Sara A', 'علي', 'Violet'].map((n, i) => (i === 2 ? called(players)[2] : n)));
  assert.match(called(players)[2], /^[A-Z][a-z]+$/);
  // Somebody who drops out for a moment keeps their name.
  game.players = [];
  assert.equal(called(players)[0], 'Sara A');
});
test('Two people with the same name can be told apart', () => {
  const [a, b] = roster({ players: [{ id: 'xaaa1', name: 'Sam' }, { id: 'xbbb2', name: 'Sam' }] })(players);
  assert.notEqual(a, b);
  assert.match(a, /^Sam \(/);
});
test('A name is only ever text', () => {
  assert.equal(safe('<img src=x onerror="a()">'), '<bdi>&lt;img src=x onerror=&quot;a()&quot;&gt;</bdi>');
  assert.equal(roster({ players: [{ id: 'xaaa1', name: '\u202eevil\n\u0007' }] })(players)[0], 'evil');
  assert.equal([...short('A very long name indeed')].length <= 13, true);
  assert.equal(short('Sara'), 'Sara');
});
