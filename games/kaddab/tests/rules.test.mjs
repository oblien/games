// The rules and the referee, without pictures. Run: node --test games/kaddab/tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, HAND, JOKER, PLACES, call, deal, drop, fits, kindOf, leave, mustCall, newGame, open, play, pull, rebuild, stuck, whyNotCall, whyNotPlay, whyNotPull } from '../assets/rules.js';
import { decide, pickTemper } from '../assets/bots.js';
import { before, follow, from, stateOf } from '../assets/watch.js';
import { PATIENCE, Table, WAIT, cleanName } from '../assets/table.js';
import { NERVE, lasts } from '../assets/timing.js';

const dice = (seed) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
// A game in a known state: hands, what the table asks for, and whose turn it is.
const set = (hands, kind = 0, turn = 0, bullets = hands.map(() => 5)) => {
  const g = newGame(hands.length, dice(1));
  return Object.assign(g, { hands: hands.map((h) => [...h]), kind, turn, bullets });
};
const all = (g) => g.hands.flat().length + g.pile + (g.last?.cards.length ?? 0);

test('twenty cards: six of each kind and two jokers', () => {
  const many = [0, 0, 0, 0];
  for (let c = 0; c < CARDS; c++) many[kindOf(c)]++;
  assert.deepEqual(many, [6, 6, 6, 2]);
  assert.ok(fits(19, 0) && fits(18, 2) && fits(3, 0) && !fits(3, 1));
  assert.equal(kindOf(18), JOKER);
});

test('everybody gets five cards, no card twice', () => {
  for (let players = 2; players <= 4; players++)
    for (let s = 0; s < 50; s++) {
      const g = newGame(players, dice(s));
      assert.deepEqual(g.hands.map((h) => h.length), Array(players).fill(HAND));
      assert.equal(new Set(g.hands.flat()).size, players * HAND);
      assert.ok(g.bullets.every((b) => b >= 0 && b < PLACES));
    }
});

test('one to three cards, only the own ones, only in turn', () => {
  const g = set([[0, 1, 6, 7, 12], [2, 3, 8, 9, 13]]);
  assert.equal(whyNotPlay(g, 1, [2]), 'turn');
  assert.equal(whyNotPlay(g, 0, []), 'count');
  assert.equal(whyNotPlay(g, 0, [0, 1, 6, 7]), 'count');
  assert.equal(whyNotPlay(g, 0, [0, 0]), 'cards');
  assert.equal(whyNotPlay(g, 0, [2]), 'cards');
  assert.equal(whyNotCall(g, 0), 'nothing');
  assert.equal(whyNotPull(g, 0), 'turn');
  assert.ok(play(g, 0, [0, 6]));
  assert.equal(g.turn, 1);
  assert.equal(all(g), 10);
});

test('a liar who is caught takes the gun, and an honest player gives it to the caller', () => {
  let g = set([[0, 1, 6, 7, 12], [2, 3, 8, 9, 13]]);
  play(g, 0, [0, 6]);
  assert.ok(call(g, 1));
  assert.equal(g.gun, 0);
  assert.equal(whyNotPlay(g, 1, [2]), 'gun');
  g = set([[0, 1, 6, 7, 18], [2, 3, 8, 9, 13]]);
  play(g, 0, [0, 1, 18]);
  assert.ok(call(g, 1));
  assert.equal(g.gun, 1, 'the joker is always right');
});

test('only the newest cards can be called', () => {
  const g = set([[0, 1, 2, 3, 4], [6, 7, 8, 9, 10]]);
  play(g, 0, [0]);
  play(g, 1, [6]);
  call(g, 0);
  assert.deepEqual(g.log.at(-1).cards, [6]);
  assert.equal(g.gun, 1);
});

test('the last one with cards must call', () => {
  const g = set([[0], [6, 7]]);
  play(g, 0, [0]);
  assert.ok(mustCall(g) && mustCall(open(g)));
  assert.equal(whyNotPlay(g, 1, [6]), 'must');
  assert.ok(call(g, 1));
});

test('somebody without cards is passed over', () => {
  const g = set([[0], [6, 7], [8, 9]]);
  play(g, 0, [0]);
  play(g, 1, [6]);
  play(g, 2, [8]);
  assert.equal(g.turn, 1);
});

test('the bullet comes when it has to, the next round begins, and the last one wins', () => {
  const g = set([[0, 1], [6, 7]], 1, 0, [1, 5]);
  play(g, 0, [0]);
  call(g, 1);
  assert.ok(pull(g, 0));
  assert.deepEqual([g.pulls, g.alive, g.winner], [[1, 0], [true, true], null]);
  assert.ok(stuck(g), 'time for new cards');
  deal(g, dice(4));
  assert.equal(g.turn, 0, 'who pulled begins');
  assert.equal(g.hands[1].length, HAND);
  g.gun = 0;
  pull(g, 0);
  assert.deepEqual([g.alive, g.winner, g.log.at(-1).t], [[false, true], 1, 'win']);
});

test('the bullet is fair: every place comes equally often, and the sixth pull is always the last', () => {
  const many = Array(PLACES).fill(0), r = dice(9), games = 6000;
  for (let i = 0; i < games; i++) for (const b of newGame(4, r).bullets) many[b]++;
  for (const x of many) assert.ok(Math.abs(x / (games * 4) - 1 / 6) < 0.012, many.join(' '));
  const g = set([[0], [6]], 0, 0, [5, 5]);
  for (let i = 0; i < 6; i++) ((g.gun = 0), pull(g, 0));
  assert.equal(g.winner, 1);
});

test('the open game shows no card and no bullet', () => {
  const g = newGame(3, dice(3));
  play(g, g.turn, g.hands[g.turn].slice(0, 2));
  const text = JSON.stringify(open(g));
  assert.ok(!/bullet|hands|cards/.test(text), text);
  call(g, g.turn);
  assert.equal(JSON.stringify(open(g)).match(/"cards"/g).length, 1, 'only the cards that were turned over');
});

test('somebody goes for a moment, and for good', () => {
  const g = set([[0, 1], [6, 7], [8, 9]]);
  play(g, 0, [0]);
  assert.ok(drop(g, 1));
  assert.equal(g.turn, 2);
  assert.ok(leave(g, 1));
  assert.ok(stuck(g));
  deal(g, dice(5));
  assert.deepEqual(g.hands.map((h) => h.length), [5, 0, 5]);
  assert.ok(leave(g, 0));
  assert.equal(g.winner, 2);
});

test('another device can go on without the secrets', () => {
  for (let s = 0; s < 200; s++) {
    const r = dice(s), g = newGame(3, r);
    for (let i = 0; i < 2; i++) play(g, g.turn, g.hands[g.turn].slice(0, 1 + (s % 3)));
    g.pulls = [2, 0, 5];
    const known = g.hands.map((h, p) => (p === 1 ? null : h)), b = rebuild(open(g), known, s % 2 ? g.last.cards : null, r);
    assert.deepEqual(open(b), open(g));
    assert.deepEqual([b.hands[0], b.hands[2]], [g.hands[0], g.hands[2]]);
    const cards = [...b.hands.flat(), ...b.last.cards];
    assert.equal(new Set(cards).size, cards.length);
    assert.ok(b.bullets.every((x, p) => x >= b.pulls[p] && x < PLACES));
  }
});

test('names: one line, no tricks, not too long', () => {
  assert.equal(cleanName('  Abdelrahman   Mohamed '), 'Abdelrahman');
  assert.equal(cleanName('<b>\u202eevil'), 'b evil');
  assert.equal(cleanName(5), '');
});

/* ---- Whole games ---- */

test('5,000 random games end with exactly one winner, and the pictures can follow all of them', () => {
  for (let s = 0; s < 5000; s++) {
    const r = dice(s), players = 2 + (s % 3), g = newGame(players, r), shown = before(7, players);
    let i = 0;
    for (; g.winner === null && i < 2000; i++) {
      if (r() < 0.004) drop(g, Math.floor(r() * players));
      else if (r() < 0.002) leave(g, Math.floor(r() * players));
      else if (g.gun !== null) pull(g, g.gun);
      else if (stuck(g)) deal(g, r);
      else if (mustCall(g) || (g.last && r() < 0.35)) assert.ok(call(g, g.turn));
      else assert.ok(play(g, g.turn, g.hands[g.turn].slice(0, 1 + Math.floor(r() * 3))));
      for (const e of g.log) follow(shown, e);
      assert.deepEqual(shown, from(7, open(g)));
      if (i % 9 === 0) assert.ok(stateOf({ v: 2, phase: 'play', place: 'bar', who: g.hands.map(() => ({ name: 'x', look: 1 })), game: JSON.parse(JSON.stringify(open(g))) }), 'a good state is let in');
    }
    assert.ok(g.winner !== null && g.alive.filter(Boolean).length === 1, `game ${s} ended`);
  }
});

test('a broken state from another device is refused', () => {
  const g = open(newGame(2, dice(1))), good = { v: 2, phase: 'play', place: 'bar', who: [{ name: 'a', look: 0 }, { name: 'b', look: 1 }], game: g };
  assert.ok(stateOf(good));
  for (const bad of [{ ...good, v: 1 }, { ...good, place: 'moon' }, { ...good, game: { ...g, turn: 7 } }, { ...good, game: { ...g, counts: [5] } }, { ...good, game: { ...g, pulls: [1, 9] } }, { ...good, game: { ...g, log: [{ n: 1, t: 'call', by: 0, of: 1, lie: true, cards: [99] }] } }]) assert.equal(stateOf(bad), null);
});

/* ---- The referee ---- */

class World {
  constructor(seed, options = {}) {
    this.t = 0;
    this.states = [];
    this.hands = {};
    this.r = dice(seed);
    this.make = (o = {}) => new Table({ save: (s) => this.states.push(s), hand: (seat, m) => (this.hands[seat] = m), secret: (x) => (this.kept = JSON.parse(JSON.stringify(x))), ask: (m) => (this.asked = m), now: () => this.t, random: this.r, ...options, ...o });
    this.table = this.make();
    this.table.load(null);
  }
  get s() {
    return this.states.at(-1);
  }
  view(...seats) {
    this.seats = seats;
    this.table.people({ players: seats, seats, owners: Object.fromEntries(seats.map((s) => [s, 'o' + s])), names: Object.fromEntries(seats.map((s) => [s, 'N' + s])) });
  }
  run(ms, step = 50, each) {
    for (const end = this.t + ms; this.t < end; ) {
      this.t += step;
      this.table.tick();
      each?.();
    }
  }
  // Everybody plays something allowed as soon as they may.
  live = () => {
    const s = this.s, g = s.game;
    if (s.phase !== 'play' || this.t < (this.next ?? 0)) return;
    const p = g.gun ?? g.turn, w = s.who[p];
    if (!w?.seat) return;
    this.next = this.t + 900;
    if (g.gun !== null) return this.table.act(w.seat, { t: 'pull', n: g.n });
    if (g.last && (mustCall(g) || this.r() < 0.3)) return this.table.act(w.seat, { t: 'call', n: g.n });
    this.table.act(w.seat, { t: 'play', n: g.n, cards: this.hands[w.seat].c.slice(0, 1 + Math.floor(this.r() * 3)) });
  };
}

test('games with 2, 3 and 4 friends end, and nobody gets the cards of somebody else', () => {
  for (let s = 0; s < 60; s++) {
    const w = new World(s), seats = ['a', 'b', 'c', 'd'].slice(0, 2 + (s % 3));
    w.view(...seats);
    assert.equal(w.table.act('a', { t: 'start' }, false), 'host');
    assert.equal(w.table.act('a', { t: 'start' }, true), '');
    w.run(900000, 100, () => (w.live(), w.s.phase === 'over' && (w.t = 1e12)));
    assert.equal(w.s.phase, 'over');
    assert.equal(w.s.who[w.s.game.winner].wins, 1);
    assert.ok(!/bullets|"hands"/.test(JSON.stringify(w.states)));
  }
});

test('nobody waits for a person who sleeps: cards, the call and the trigger go by themselves', () => {
  const w = new World(3);
  w.view('a', 'b', 'c');
  w.table.act('a', { t: 'start' }, true);
  assert.equal(w.s.think, WAIT);
  const seen = new Set();
  w.run(6000000, 400, () => (w.s.game?.log.forEach((e) => seen.add(e.t)), w.s.phase === 'over' && (w.t = 1e12)));
  assert.equal(w.s.phase, 'over');
  for (const t of ['play', 'call', 'pull', 'deal', 'win']) assert.ok(seen.has(t), t);
});

test('the trigger waits for the finger, but not longer than six seconds', () => {
  const w = new World(8);
  w.view('a', 'b');
  w.table.act('a', { t: 'start' }, true);
  w.run(5000);
  const g = () => w.s.game, seat = (p) => w.s.who[p].seat;
  w.table.act(seat(g().turn), { t: 'play', n: g().n, cards: w.hands[seat(g().turn)].c.slice(0, 1) });
  w.run(2000);
  const at = w.t;
  w.table.act(seat(g().turn), { t: 'call', n: g().n });
  assert.equal(w.s.think, NERVE);
  const other = seat(1 - g().gun);
  assert.equal(w.table.act(other, { t: 'pull', n: g().n }), 'turn', 'nobody pulls for somebody else');
  const n = g().n;
  w.run(NERVE - 500 + lasts(g().log.at(-1)));
  assert.equal(g().n, n);
  w.run(1500);
  assert.ok(g().n > n, 'it went off by itself');
  assert.ok(w.t - at < 12000);
});

test('who leaves is passed over, keeps the chair for a while, and is out after that', () => {
  const w = new World(11);
  w.view('a', 'b', 'c');
  w.table.act('a', { t: 'start' }, true);
  w.run(4000);
  const p = w.s.who.findIndex((x) => x.seat === 'b');
  w.view('a', 'c');
  assert.equal(w.s.who[p].gone, 1);
  assert.equal(w.s.game.counts[p], 0);
  assert.notEqual(w.s.game.turn, p);
  w.view('a', 'c', 'b2');
  assert.equal(w.s.who.length, 3, 'a new person watches');
  w.table.people({ players: ['a', 'c', 'b3'], seats: ['a', 'c', 'b3'], owners: { a: 'oa', c: 'oc', b3: 'ob' }, names: {} });
  assert.equal(w.s.who[p].seat, 'b3', 'the same person on another device gets the chair back');
  w.view('a', 'c');
  w.run(PATIENCE + 3000, 100, w.live);
  assert.ok(w.s.phase === 'over' || w.s.game.alive[p] === false);
});

test('everybody else has left: a little patience, then the last one wins', () => {
  const w = new World(12);
  w.view('a', 'b');
  w.table.act('a', { t: 'start' }, true);
  w.run(4000);
  w.view('a');
  w.run(PATIENCE - 6000);
  assert.equal(w.s.phase, 'play');
  w.run(8000);
  assert.equal(w.s.phase, 'over');
  assert.equal(w.s.who[w.s.game.winner].seat, 'a');
});

test('two who left come back in time: new cards, the game goes on', () => {
  const w = new World(13), back = (...s) => w.table.people({ players: s, seats: s, owners: Object.fromEntries(s.map((x) => [x, 'o' + x])), names: {} });
  w.view('a', 'b');
  w.table.act('a', { t: 'start' }, true);
  w.run(4000);
  back('a');
  w.run(10000);
  back('a', 'b');
  w.run(4000);
  assert.deepEqual(w.s.game.counts, [5, 5]);
  assert.equal(w.s.phase, 'play');
});

test('the referee goes on after its page was loaded again, also without the secrets', () => {
  for (const kept of [true, false]) {
    const w = new World(21);
    w.view('a', 'b', 'c');
    w.table.act('a', { t: 'start' }, true);
    w.run(9000, 100, w.live);
    const data = structuredClone(w.s), hands = structuredClone(w.hands), secret = w.kept;
    w.table = w.make();
    w.table.load(data, kept ? secret : null);
    if (!kept) {
      assert.equal(w.asked.t, 'give');
      for (const s of ['a', 'b', 'c']) w.table.act(s, { t: 'mine', g: data.g, n: data.game.n, c: hands[s].c, l: null });
    }
    w.view('a', 'b', 'c');
    w.run(900000, 100, () => (w.live(), w.s.phase === 'over' && (w.t = 1e12)));
    assert.equal(w.s.phase, 'over');
  }
});

test('a room never has bots, and only the host chooses the place', () => {
  const w = new World(30);
  w.view('a', 'b');
  assert.equal(w.table.act('a', { t: 'bots', count: 2 }, true), 'bad');
  assert.equal(w.s.place, 'bar');
  assert.ok(w.s.who.every((x) => x.look < 4), 'animals sit in the bar');
  assert.equal(w.table.act('b', { t: 'place', place: 'ahwa' }, false), 'host');
  assert.equal(w.table.act('a', { t: 'place', place: 'ahwa' }, true), '');
  assert.deepEqual(w.s.who.map((x) => x.look).sort(), [4, 5], 'the two people of the coffee house');
  assert.equal(w.table.act('a', { t: 'me', look: 2 }), '');
  assert.equal(w.table.act('b', { t: 'me', look: 2 }), '');
  assert.deepEqual(w.s.who.map((x) => x.look), [2, 5], 'nobody takes a face that somebody has chosen');
});

test('alone with bots: every bot plays by the rules, and the games end', () => {
  let rounds = 0;
  for (let s = 0; s < 80; s++) {
    const w = new World(s, { alone: true });
    w.view('me');
    w.table.act('me', { t: 'bots', count: 1 + (s % 3) }, true);
    w.table.act('me', { t: 'start' }, true);
    for (let i = 0; i < 40000 && w.s.phase !== 'over'; i++) {
      w.t += 200;
      w.table.ready();
      w.table.tick();
      w.live();
    }
    assert.equal(w.s.phase, 'over');
    rounds += w.s.game.round;
  }
  assert.ok(rounds / 80 > 3 && rounds / 80 < 25, 'rounds in a game: ' + rounds / 80);
});

test('bots call an impossible claim and never look into other hands', () => {
  const g = set([[0, 1, 2, 3, 4], [5, 18, 19, 6, 7]], 0, 0);
  play(g, 0, [0, 1, 2]);
  let calls = 0;
  for (let i = 0; i < 200; i++) calls += decide(open(g), 1, [5, 18, 19, 3, 4], [], pickTemper(i), dice(i)).call ? 1 : 0;
  assert.ok(calls > 150, 'five right cards in the own hand, three more claimed: ' + calls);
});
