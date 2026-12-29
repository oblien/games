// The rules and the referee, without pictures. Run: node --test games/kaddab/tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, HAND, JOKER, PLACES, call, deal, drop, fits, kindOf, leave, mustCall, newGame, open, play, pull, rebuild, stuck, whyNotCall, whyNotPlay, whyNotPull } from '../assets/rules.js';
import { decide, pickTemper } from '../assets/bots.js';
import { before, follow, from, stateOf } from '../assets/watch.js';
import { PATIENCE, Table, WAIT, cleanName } from '../assets/table.js';
import { NERVE, lasts } from '../assets/timing.js';
import { BACK, FACE, faceOf } from '../assets/cards.js';
import { CROWD, FIRST, LOOKS, PLACES_ } from '../assets/crowd.js';
import { TIMES } from '../assets/voices.js';
import { nameOf, raw, setLang, setTown, spoken } from '../assets/words.js';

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

test('only who played last can be called a liar, but everybody may do it', () => {
  const start = () => { const g = set([[0, 1, 6], [2, 7, 8], [12, 13, 14], [3, 4, 5]]); return play(g, 0, [6]), play(g, 1, [2]), play(g, 2, [12, 13]), g; };
  let g = start();
  assert.equal(g.turn, 3);
  assert.equal(whyNotCall(g, 1, 0), 'nothing', 'the lie of 0 is safe: 1 and 2 have played after it');
  assert.equal(whyNotCall(g, 3, 1), 'nothing');
  assert.equal(call(g, 3, 0), false);
  assert.deepEqual(g.laid.map((x) => !!x), [false, false, true, false]);
  assert.ok(call(g, 0, 2), 'it is the turn of 3, but 0 shouts at 2');
  assert.deepEqual([g.gun, g.log.at(-1).by, g.log.at(-1).of, g.log.at(-1).cards, g.log.at(-1).lie], [2, 0, 2, [12, 13], true]);
  assert.equal(whyNotCall(g, 3, 2), 'gun', 'only the first one counts');
  g = start();
  assert.equal(whyNotCall(g, 2, 2), 'own');
  assert.equal(whyNotCall(g, 2, 3), 'nothing', 'who has said nothing can not lie');
  assert.equal(whyNotCall(g, 2, 9), 'nothing');
  play(g, 3, [3]);
  assert.equal(whyNotCall(g, 0, 2), 'nothing');
  assert.ok(call(g, 2, 3));
  assert.equal(g.gun, 2, 'who is wrong takes the gun');
  pull(g, 2);
  assert.equal(whyNotCall(g, 1, 3), 'gun', 'after the gun nothing on the table counts');
  deal(g, dice(3));
  assert.equal(whyNotCall(g, 1, 3), 'nothing');
  g = start();
  g.alive[1] = false;
  assert.equal(whyNotCall(g, 1, 2), 'out');
});

test('without a name the newest cards are called', () => {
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
    const known = g.hands.map((h, p) => (p === 1 ? null : h)), b = rebuild(open(g), known, g.laid.map((x, p) => (x && (s + p) % 2 ? x.cards : null)), r);
    assert.deepEqual(open(b), open(g));
    assert.deepEqual([b.hands[0], b.hands[2]], [g.hands[0], g.hands[2]]);
    const cards = [...b.hands.flat(), ...b.laid.flatMap((x) => x?.cards ?? [])];
    assert.equal(b.last, b.laid[b.last.p]);
    b.laid.forEach((x, p) => x && (s + p) % 2 && assert.deepEqual(x.cards, g.laid[p].cards, 'what the players know comes back'));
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
      else if (mustCall(g) || (g.last && r() < 0.35)) {
        // Mostly whoever is next, often anybody. Always at whoever played last.
        assert.ok(g.laid.every((x, p) => !x === (p !== g.last.p)));
        const can = g.alive.flatMap((a, p) => g.laid.flatMap((x, of) => (whyNotCall(g, p, of) ? [] : [[p, of]]))), [p, of] = r() < 0.5 ? [g.turn, g.last.p] : can[Math.floor(r() * can.length)];
        assert.ok(call(g, p, of));
      }
      else assert.ok(play(g, g.turn, g.hands[g.turn].slice(0, 1 + Math.floor(r() * 3))));
      for (const e of g.log) follow(shown, e);
      assert.deepEqual(shown, from(7, open(g)));
      if (i % 9 === 0) assert.ok(stateOf({ v: 3, phase: 'play', place: 'bar', who: g.hands.map(() => ({ name: 'x', look: 1 })), game: JSON.parse(JSON.stringify(open(g))) }), 'a good state is let in');
    }
    assert.ok(g.winner !== null && g.alive.filter(Boolean).length === 1, `game ${s} ended`);
  }
});

test('a broken state from another device is refused', () => {
  const g = open(newGame(2, dice(1))), good = { v: 3, phase: 'play', place: 'bar', who: [{ name: 'a', look: 0 }, { name: 'b', look: 1 }], game: g };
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
    if (g.last && (mustCall(g) || this.r() < 0.3)) return this.table.act(w.seat, { t: 'call', n: g.n, of: g.last.p, at: g.last.n });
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

test('a shout at somebody who is not the last one any more is too late, and only the first one counts', () => {
  const w = new World(12);
  w.view('a', 'b', 'c');
  w.table.act('a', { t: 'start' }, true);
  w.run(5000);
  const g = () => w.s.game, seat = (p) => w.s.who[p].seat, one = () => w.table.act(seat(g().turn), { t: 'play', n: g().n, cards: w.hands[seat(g().turn)].c.slice(0, 1) });
  one();
  const first = g().last, seen = g().n;
  one();
  const third = 3 - first.p - g().last.p;
  for (const bad of [{}, { of: String(first.p), at: first.n }, { of: first.p }, { of: first.p, at: 999 }, { of: 7, at: first.n }, { of: '__proto__', at: 1 }]) assert.equal(w.table.act(seat(third), { t: 'call', n: seen, ...bad }), 'late');
  assert.equal(w.table.act(seat(third), { t: 'call', n: seen, of: first.p, at: first.n }), 'late', 'somebody has played after these cards');
  const last = g().last;
  assert.equal(w.table.act(seat(last.p), { t: 'call', n: g().n, of: last.p, at: last.n }), 'own');
  assert.equal(w.table.act(seat(first.p), { t: 'call', n: seen, of: last.p, at: last.n }), '', 'not the turn of this one, but the right cards');
  assert.deepEqual([g().log.at(-1).by, g().log.at(-1).of], [first.p, last.p]);
  assert.equal(w.table.act(seat(third), { t: 'call', n: g().n, of: last.p, at: last.n }), 'late');
  assert.equal(g().log.filter((e) => e.t === 'call').length, 1);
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
  w.table.act(seat(g().turn), { t: 'call', n: g().n, of: g().last.p, at: g().last.n });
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
  assert.ok(w.s.who.every((x) => CROWD[x.look].animal), 'animals sit in the bar');
  assert.equal(w.table.act('b', { t: 'place', place: 'ahwa' }, false), 'host');
  assert.equal(w.table.act('a', { t: 'place', place: 'ahwa' }, true), '');
  assert.ok(w.s.who.every((x) => !CROWD[x.look].animal), 'the two people of the coffee house');
  assert.equal(w.table.act('a', { t: 'place', place: 'majlis' }, true), '');
  assert.deepEqual(w.s.who.map((x) => CROWD[x.look].id), ['khaleeji', 'camel'], 'the hosts of the majlis');
  assert.ok(stateOf(JSON.parse(JSON.stringify(w.s))), 'everybody understands the new place');
  assert.equal(w.table.act('a', { t: 'place', place: 'moon' }, true), 'bad');
  assert.equal(w.s.place, 'majlis');
  assert.equal(w.table.act('a', { t: 'me', look: 2 }), '');
  assert.equal(w.table.act('b', { t: 'me', look: 2 }), '');
  assert.deepEqual(w.s.who.map((x) => x.look === 2), [true, false], 'nobody takes a face that somebody has chosen');
});

test('every place seats everybody once, and everybody has a name and a voice', () => {
  for (const p of PLACES_) assert.deepEqual([...FIRST[p]].sort((a, b) => a - b), [...Array(LOOKS).keys()], p);
  for (const { id } of CROWD) assert.deepEqual(['laugh', 'liar', 'scared', 'say'].map((k) => TIMES[id][k].length), [3, 2, 2, 3], id);
  for (const l of ['en', 'ar']) {
    setLang(l);
    assert.equal(new Set(CROWD.map((_, i) => nameOf({ name: '#' + i }))).size, LOOKS, 'thirteen different names');
    for (const p of PLACES_) assert.ok(raw('places')[p], p);
    for (const what of ['gotcha', 'honest', 'sorry', 'oops', 'relief', 'won']) {
      setTown('majlis');
      const there = spoken[what](3);
      setTown('bar');
      assert.ok(there && there !== spoken[what](3), 'the majlis has its own jokes: ' + what);
    }
  }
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

test('alone the bots shout from time to time when it is not their turn, but people have time to be first', () => {
  let plays = 0, others = 0, soon = 0;
  for (let s = 0; s < 60; s++) {
    const w = new World(s, { alone: true });
    w.view('me');
    w.table.act('me', { t: 'bots', count: 3 }, true);
    w.table.act('me', { t: 'start' }, true);
    let at = 0, turn = 0, n = 0;
    for (let i = 0; i < 20000 && w.s.phase !== 'over'; i++) {
      w.t += 100;
      w.table.ready();
      w.table.tick();
      const g = w.s.game;
      for (const e of g.log) if (e.n > n) {
        if (e.t === 'play') (plays++, (at = w.t));
        if (e.t === 'call' && e.by !== turn) (others++, w.t - at < 600 && soon++);
      }
      ((n = g.n), (turn = g.turn));
      w.live();
    }
  }
  assert.equal(soon, 0);
  assert.ok(others / plays > 0.02 && others / plays < 0.2, 'shouts out of turn for each play: ' + others / plays);
});

test('every card shows what it is', () => {
  const all = Array.from({ length: CARDS }, (_, c) => c);
  for (const c of all) assert.equal(kindOf(c), Math.min(JOKER, Math.floor(faceOf(c) / 4)), `card ${c}`); // four faces of each kind, then the jokers
  assert.equal(new Set(all.map(faceOf)).size, BACK); // every face is in the pack, and the back never
  FACE.forEach((f, kind) => assert.equal(Math.min(JOKER, Math.floor(f / 4)), kind));
});
