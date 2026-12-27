// The rules, the bots and the referee, without a browser.
// node --test games/kaddab/tests/rules.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { accept, check, newGame, open, pass, play, rankOf, rebuild, whyNotCheck, whyNotPass, whyNotPlay } from '../assets/rules.js';
import { chance, doubt } from '../assets/bots.js';
import { Table } from '../assets/table.js';
import { CAUGHT, HONEST, jokeFor, lasts } from '../assets/timing.js';

export function luck(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const all = (g) => [...g.hands.flat(), ...g.pile, ...g.gone].sort((a, b) => a - b);
const complete = (g) => assert.deepEqual(all(g), Array.from({ length: 52 }, (_, i) => i));
// A game with chosen hands.
const setup = (hands, turn = 0) => {
  const g = newGame(hands.length, luck(1)),
    used = new Set(hands.flat());
  Object.assign(g, { hands: hands.map((h) => [...h]), turn, gone: Array.from({ length: 52 }, (_, i) => i).filter((c) => !used.has(c)) });
  return g;
};

test('the cards are divided equally', () => {
  for (const [players, sizes] of [[2, [26, 26]], [3, [17, 17, 18]], [4, [13, 13, 13, 13]]]) {
    const g = newGame(players, luck(players));
    complete(g);
    assert.deepEqual(g.hands.map((h) => h.length).sort(), sizes);
  }
});

test('the number stays until somebody checks', () => {
  const g = setup([[2, 15, 3], [4, 5], [6, 7, 8]]);
  assert.equal(whyNotPass(g, 0), 'open');
  assert.ok(play(g, 0, [2, 15], 2));
  assert.equal(g.rank, 2);
  assert.equal(whyNotPlay(g, 1, [4], 4), 'rank');
  assert.equal(whyNotPlay(g, 2, [6], 2), 'turn');
  assert.ok(play(g, 1, [4], 2)); // a lie
  assert.equal(whyNotCheck(g, 1), 'own');
  assert.ok(check(g, 0)); // not the next player, but everybody may check
  assert.deepEqual([g.hands[1].length, g.pile.length, g.rank, g.turn], [4, 0, null, 0]);
  complete(g);
});

test('one wrong card out of three is a lie', () => {
  const g = setup([[2, 15, 3, 40], [4, 5, 6]]);
  play(g, 0, [2, 15, 3], 2);
  check(g, 1);
  const e = g.log.at(-1);
  assert.deepEqual([e.lie, e.by, e.of, e.k], [true, 1, 0, 3]);
  assert.equal(g.hands[0].length, 4);
});

test('who doubts an honest player takes everything', () => {
  const g = setup([[2, 15, 40], [4, 5, 6], [7, 8]]);
  play(g, 0, [2, 15], 2);
  check(g, 2);
  assert.equal(g.log.at(-1).lie, false);
  assert.deepEqual(g.hands.map((h) => h.length), [1, 3, 4]);
  assert.equal(g.turn, 0);
});

test('one to four cards', () => {
  const g = setup([[2, 15, 28, 41, 3], [4]]);
  assert.equal(whyNotPlay(g, 0, [], 2), 'count');
  assert.equal(whyNotPlay(g, 0, [2, 15, 28, 41, 3], 2), 'count');
  assert.equal(whyNotPlay(g, 0, [2, 2], 2), 'cards');
  assert.equal(whyNotPlay(g, 0, [4], 2), 'cards');
  assert.equal(whyNotPlay(g, 0, [2, 15, 28, 41], 2), '');
});

test('when everybody passes the pile leaves and the last player picks again', () => {
  const g = setup([[2, 3, 9], [4, 5], [6, 7]]);
  play(g, 0, [2], 2);
  pass(g, 1);
  assert.equal(whyNotCheck(g, 1), ''); // still possible after passing
  pass(g, 2);
  assert.deepEqual([g.pile.length, g.rank, g.turn, g.last], [0, null, 0, null]);
  assert.equal(g.log.at(-1).t, 'clear');
  complete(g);
});

test('the last cards can still be checked', () => {
  for (const [cards, rank, winner] of [[[2], 2, 0], [[2], 5, null]]) {
    const g = setup([[...cards], [4, 5]]);
    play(g, 0, cards, rank);
    assert.ok(g.final);
    assert.equal(whyNotPlay(g, 1, [4], rank), 'final');
    check(g, 1);
    assert.equal(g.winner, winner);
  }
  const g = setup([[2], [4, 5]]);
  play(g, 0, [2], 7);
  assert.ok(accept(g)); // the lie worked
  assert.equal(g.winner, 0);
});

test('the open game shows no hidden card', () => {
  const g = newGame(3, luck(9)),
    p = g.turn;
  play(g, p, g.hands[p].slice(0, 2), 4);
  const seen = open(g),
    keys = [];
  JSON.stringify(seen, (k, v) => (keys.push(k), v));
  for (const k of ['hands', 'cards']) assert.ok(!keys.includes(k), k);
  assert.equal(seen.pile, 2);
});

test('another device can go on without the secrets', () => {
  const g = newGame(4, luck(5)),
    r = luck(6);
  for (let i = 0; i < 9; i++) {
    const p = g.turn;
    g.rank !== null && r() < 0.2 ? pass(g, p, r) : play(g, p, g.hands[p].slice(0, 1 + (i % 3)), g.rank ?? 3, r);
  }
  const hands = g.hands.map((h, p) => (p === 1 ? null : p === 2 ? [99, 1] : h)),
    b = rebuild(open(g), hands, g.last.cards, r);
  complete(b);
  assert.deepEqual(b.hands[0], g.hands[0]);
  assert.deepEqual(open(b), open(g));
  assert.deepEqual(b.last.cards, g.last.cards);
  assert.equal(b.passed, g.passed);
});

test('bots are sure only when it is impossible', () => {
  const view = { last: { k: 3, r: 2, p: 1 }, counts: [10, 9, 10], pile: 3 };
  assert.equal(doubt(view, 0, [2, 15, 20, 21]), 1);
  assert.ok(doubt({ ...view, last: { k: 1, r: 2, p: 1 }, pile: 1 }, 0, [20, 21]) < 0.5);
  assert.ok(Math.abs(chance(30, 4, 10, 0) - 1) < 1e-9);
  assert.equal(chance(30, 1, 10, 2), 0);
});

test('a joke never comes twice in a row', () => {
  for (let g = 1; g < 300; g++)
    for (const [lie, list] of [[true, CAUGHT], [false, HONEST]])
      for (let i = 0; i < 20; i++) {
        const x = jokeFor(g, i, lie);
        assert.ok(list[x]);
        assert.notEqual(x, jokeFor(g, i + 1, lie));
      }
});

/* ---- The referee ---- */

// People who tap at any moment, sometimes nonsense, and bots. Every game has to end.
export function match({ seed, people, bots, alone = false, minutes = 90, each }) {
  const r = luck(seed),
    hands = {},
    seats = Array.from({ length: people }, (_, i) => 'seat' + i);
  let t = 0,
    state,
    biggest = 0;
  const table = new Table({
    alone,
    bots: bots > 0,
    now: () => t,
    random: r,
    save: (s) => ((state = s), (biggest = Math.max(biggest, JSON.stringify(s).length))),
    hand: (seat, m) => (hands[seat] = m),
  });
  table.load(null);
  table.people({ players: seats, seats, owners: Object.fromEntries(seats.map((s) => [s, 'o' + s])), names: {} });
  for (let i = 0; i < bots; i++) assert.equal(table.act(seats[0], { t: 'bot' }, true), '');
  assert.equal(table.act(seats[0], { t: 'start' }, true), '');
  let moves = 0,
    checked = -1;
  for (; t < minutes * 60000 && state.phase === 'play'; t += 100) {
    table.tick();
    if (alone && t % 3000 === 0) table.ready();
    each?.({ table, state, t, r, seats });
    for (const seat of seats) {
      if (r() > 0.04) continue;
      const p = state.who.findIndex((w) => w.seat === seat),
        g = state.game,
        mine = hands[seat]?.c ?? [];
      if (p < 0 || g.winner !== null) continue;
      if (g.last && g.last.p !== p && r() < 0.05) table.act(seat, { t: 'check', n: g.last.n });
      else if (g.final) g.last.p !== p && table.act(seat, { t: 'ok' });
      else if (g.turn === p) {
        const rank = g.rank ?? rankOf(mine[0]),
          own = mine.filter((c) => rankOf(c) === rank).slice(0, 4);
        if (!own.length && r() < 0.5) table.act(seat, { t: 'pass', n: g.n });
        else table.act(seat, { t: 'play', n: g.n, cards: own.length ? own : [mine[0]], r: rank });
        moves++;
      }
    }
    if (table.game && table.game.n !== checked) (complete(table.game), (checked = table.game.n));
  }
  return { state, table, t, moves, biggest, hands };
}

test('every game ends, with people and with bots', () => {
  const times = [];
  for (let seed = 1; seed <= 60; seed++) {
    const people = 1 + (seed % 4),
      bots = Math.max(people < 2 ? 1 : 0, (seed >> 2) % (5 - people)),
      { state, t, biggest } = match({ seed, people, bots, alone: people === 1 });
    assert.equal(state.phase, 'over', `game ${seed} with ${people} people and ${bots} bots did not end`);
    assert.ok(biggest < 8000, 'ONVO takes 8192 bytes, this was ' + biggest);
    times.push(t / 60000);
  }
  times.sort((a, b) => a - b);
  console.log('minutes: shortest', times[0].toFixed(1), 'middle', times[30].toFixed(1), 'longest', times.at(-1).toFixed(1));
});

test('nobody waits for a person who sleeps', () => {
  // The people never tap. The clock plays for them, and the game still ends.
  const { state } = match({ seed: 4, people: 2, bots: 2, minutes: 600, each: ({ seats }) => (seats.length = 0) });
  assert.equal(state.phase, 'over');
});

test('the chair of somebody who leaves stays free, is passed over, and is given back', () => {
  let left = false,
    moved = 0,
    back = false;
  const view = (seats) => ({ players: seats, seats, owners: Object.fromEntries(seats.map((s) => [s, s === 'new' ? 'oseat1' : 'o' + s])), names: {} });
  match({
    seed: 12, people: 3, bots: 0,
    each({ table, state, t }) {
      if (t === 20000) table.people(view(['seat0', 'seat2']));
      if (t === 20100) ((left = state.who[1].gone === 1 && !state.who[1].bot && state.who.length === 3), (moved = -state.game.n));
      if (t === 39900) moved += state.game.n;
      if (t === 40000) table.people(view(['seat0', 'new', 'seat2']));
      if (t === 40100) back = state.who[1].seat === 'new';
    },
  });
  assert.ok(left && back);
  assert.ok(moved > 3, 'the other two went on playing');
});

test('a room never has bots, whatever somebody sends', () => {
  let state;
  const table = new Table({ now: () => 0, random: luck(5), save: (s) => (state = s), hand() {} });
  table.load(null);
  table.people({ players: ['a'], seats: ['a'], owners: {}, names: {} });
  for (const m of [{ t: 'bot' }, { t: 'bots', count: 3 }, { t: 'nobot', p: 0 }]) assert.equal(table.act('a', m, true), 'bad');
  assert.equal(table.act('a', { t: 'start' }, true), 'two');
  assert.equal(state.phase, 'lobby');
  assert.equal(state.who.length, 1);
});

test('games end when people leave, come back and are replaced all the time', () => {
  for (let seed = 1; seed <= 40; seed++) {
    let here = null, fresh = 0;
    const people = 3 + (seed % 2),
      { state } = match({
        seed, people, bots: 0, minutes: 240,
        each({ table, state, t, r, seats }) {
          here ??= [...seats];
          assert.ok(state.who.every((w) => !w.bot), 'no bots');
          if (t % 7000 || r() < 0.6) return;
          if (here.length > 2 && r() < 0.5) here.splice(Math.floor(r() * here.length), 1);
          else if (here.length < people) here.push('fresh' + ++fresh);
          seats.splice(0, 9, ...here);
          table.people({ players: here, seats: here, owners: {}, names: {} });
        },
      });
    assert.equal(state.phase, 'over', 'game ' + seed);
  }
});

test('the last person waits a little, and then sits at the table again', () => {
  let t = 0, state;
  const table = new Table({ now: () => t, random: luck(6), save: (s) => (state = s), hand() {} }),
    view = (seats) => ({ players: seats, seats, owners: Object.fromEntries(seats.map((s) => [s, s[0]])), names: {} }),
    run = (ms) => { for (const end = t + ms; t < end; t += 50) table.tick(); };
  table.load(null);
  table.people(view(['a', 'b']));
  table.act('a', { t: 'start' }, true);
  run(5000);
  table.people(view(['a']));
  const n = state.game.n;
  run(20000);
  assert.equal(state.phase, 'play');
  assert.equal(state.game.n, n, 'nothing happens while the only friend is away');
  table.people(view(['a', 'b2'])); // the same person on a new seat
  assert.equal(state.who[1].seat, 'b2');
  run(30000);
  assert.ok(state.game.n > n, 'the game goes on');
  table.people(view(['a']));
  run(60000);
  assert.equal(state.phase, 'lobby');
  assert.deepEqual(state.who.map((w) => w.seat), ['a']);
});

test('cards played too early wait, and a check comes first', () => {
  let t = 0,
    state;
  const table = new Table({ now: () => t, random: luck(3), save: (s) => (state = s), hand() {} }),
    seats = ['a', 'b', 'c'];
  table.load(null);
  table.people({ players: seats, seats, owners: {}, names: {} });
  table.act('a', { t: 'start' }, true);
  t = 10000;
  const play1 = () => {
    const g = table.game,
      seat = state.who[g.turn].seat;
    return table.act(seat, { t: 'play', n: g.n, cards: [g.hands[g.turn][0]], r: g.rank ?? 0 });
  };
  assert.equal(play1(), '');
  const n = state.game.n;
  assert.equal(play1(), ''); // at the same moment
  table.tick();
  assert.equal(state.game.n, n);
  assert.equal(table.act(state.who[(state.game.last.p + 2) % 3].seat, { t: 'check', n }), '');
  assert.equal(state.game.log.at(-1).t, 'check');
  t += 60000;
  // Without a check the waiting cards land by themselves.
  const later = state.game.n;
  play1();
  play1();
  t += 6000;
  table.tick();
  assert.equal(state.game.n, later + 2);
  assert.equal(table.act('a', { t: 'check', n: 1 }), 'late');
});

test('the referee goes on after its page was loaded again', () => {
  let t = 0,
    state,
    kept;
  const make = () => new Table({ now: () => t, random: luck(8), save: (s) => (state = s), hand() {}, secret: (x) => (kept = structuredClone(x)), ask: (m) => asked.push(m) }),
    asked = [],
    seats = ['a', 'b'];
  const one = make();
  one.load(null);
  one.people({ players: seats, seats, owners: {}, names: {} });
  one.act('a', { t: 'start' }, true);
  t = 9000;
  one.act(state.who[state.game.turn].seat, { t: 'play', n: 1, cards: [one.game.hands[state.game.turn][0]], r: 3 });
  const two = make();
  two.load(state, kept);
  assert.deepEqual(two.game, one.game);
  // Without the kept secrets it asks the players.
  const three = make();
  three.load(state, null);
  assert.equal(asked[0].t, 'give');
  three.act('a', { t: 'mine', g: state.g, c: one.game.hands[0], l: one.game.last.cards });
  t += 3000;
  three.tick();
  assert.deepEqual(three.game.hands[0], one.game.hands[0]);
  complete(three.game);
});

test('nobody ever waits long: the game goes on while the joke is still running', () => {
  const card = (n) => Array(n).fill(0);
  for (let n = 1; n <= 4; n++) assert.ok(lasts({ t: 'check', cards: card(n) }) <= 1500, n + ' cards');
  for (const e of [{ t: 'play', k: 4 }, { t: 'pass' }, { t: 'clear' }, { t: 'win' }, { t: 'deal' }]) assert.ok(lasts(e) <= 1300, e.t);
  for (const [name, ms] of [...CAUGHT, ...HONEST]) assert.ok(ms <= 2000, name);
});
