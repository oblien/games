// Rooms: several devices play whole games in a pretend ONVO room, with a bad connection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Clock, PretendRoom } from '../onvo/pretend.mjs';
import { Room } from '../assets/net.js';
import { before, follow, from } from '../assets/watch.js';
import { newGame, open, play, pass, check, accept, rankOf } from '../assets/rules.js';

const dice = (seed) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);

// One person with a device. It shows events like the real page and plays by itself.
class Person {
  constructor(room, clock, owner, random) {
    Object.assign(this, { room, clock, owner, random, name: 'N' + owner, look: Number(owner), hand: { g: 0, n: 0, c: [] }, no: [], states: 0, wins: 0, holes: 0, next: 0, active: true });
    this.enter();
  }
  handlers = { event: (from, m) => this.net?.event(from, m), change: () => this.net?.look() };
  enter() {
    this.onvo = this.room.join({ owner: this.owner, name: 'Player ' + this.owner, handlers: this.handlers });
    this.begin();
  }
  begin() {
    this.net?.stop();
    this.shown = null;
    this.net = new Room(this.onvo, this, { now: this.clock.now, wait: this.clock.wait, clock: (beat, ms) => this.clock.every(ms, beat) });
  }
  get seat() {
    return this.onvo.snapshot.self;
  }
  state(s) {
    this.states++;
    this.s = s;
    if (s.phase === 'lobby') return void (this.shown = null);
    if (this.shown?.g !== s.g) this.shown = s.game.log[0].n === 1 ? before(s.g, s.who.length) : from(s.g, s.game);
    // Another device is the referee now and has not heard of the last move: as in main.js.
    if (s.game.n < this.shown.n) this.shown = from(s.g, s.game);
    const news = s.game.log.filter((e) => e.n > this.shown.n);
    if (news.length && news[0].n > this.shown.n + 1) (this.holes++, (this.shown = from(s.g, s.game)));
    for (const e of news) (follow(this.shown, e), e.t === 'win' && this.wins++);
    assert.deepEqual(this.shown, from(s.g, s.game), 'the shown numbers fit the numbers of the referee');
  }
  hand_(m) {
    this.hand = m;
  }
  refused(m, why) {
    this.no.push(why);
  }
  tease(p, m) {
    this.teased = [p, m.to, m.what];
  }
  left(why) {
    this.gone = why ?? true;
  }
  mine() {
    return { g: this.hand.g, c: this.hand.c, l: this.newest };
  }
  wants() {
    return { name: this.name, look: this.look };
  }
  // Does something from time to time, when it is allowed.
  act() {
    if (!this.active || this.clock.t < this.next || this.s?.phase !== 'play') return;
    const g = this.s.game, me = this.net.me, r = this.random;
    this.next = this.clock.t + 400 + r() * 1500;
    if (me < 0 || g.winner !== null) return;
    if (g.last && g.last.p !== me && r() < 0.16) return this.net.wish({ t: 'check', n: g.last.n });
    if (g.turn !== me || g.final || this.hand.g !== this.s.g || this.hand.c.length !== g.counts[me]) return;
    if (g.rank !== null && r() < 0.25) return this.net.wish({ t: 'pass', n: g.n });
    const rank = g.rank ?? rankOf(this.hand.c[0]), same = this.hand.c.filter((c) => rankOf(c) === rank).slice(0, 4);
    this.newest = same.length ? same : this.hand.c.slice(0, 1 + Math.floor(r() * Math.min(3, this.hand.c.length)));
    this.net.wish({ t: 'play', n: g.n, r: rank, cards: this.newest });
  }
}
// The view of the room calls hand(...), but the person also keeps `hand` as data.
const viewOf = (p) => new Proxy(p, { get: (o, k) => (k === 'hand' ? (m) => o.hand_(m) : typeof o[k] === 'function' ? o[k].bind(o) : o[k]) });

function party(count, seed, options = {}) {
  const clock = new Clock(), random = dice(seed),
    room = new PretendRoom({ now: clock.now, after: clock.after, delay: () => 40 + random() * 160, ...options });
  room.id = 'r';
  const people = Array.from({ length: count }, (_, i) => {
    const p = new Person(room, clock, String(i), random);
    return p;
  });
  for (const p of people) ((p.net.view = viewOf(p)), (p.begin2 = () => (p.begin(), (p.net.view = viewOf(p)))));
  const run = (ms) => clock.run(ms, () => people.forEach((p) => p.act()));
  return { clock, room, people, run };
}

test('the shown numbers follow every event of whole games', () => {
  for (let seed = 1; seed < 60; seed++) {
    const r = dice(seed), players = 2 + (seed % 3), g = newGame(players, r), shown = before(7, players);
    for (let i = 0; i < 3000 && g.winner === null; i++) {
      const p = g.turn;
      if (g.last && r() < 0.2) check(g, (g.last.p + 1 + Math.floor(r() * (players - 1))) % players, r);
      else if (g.final) accept(g, r);
      else if (g.rank !== null && r() < 0.3) pass(g, p, r);
      else play(g, p, g.hands[p].slice(0, 1 + Math.floor(r() * 4)), g.rank ?? Math.floor(r() * 13), r);
      for (const e of g.log) follow(shown, e);
      assert.deepEqual(shown, from(7, open(g)));
    }
    assert.notEqual(g.winner, null);
  }
});

for (const count of [2, 3, 4])
  test(count + ' friends play until somebody wins, and everybody sees the same', async () => {
    const { people, run, room } = party(count, 40 + count);
    await run(4000);
    const [host] = people;
    assert.equal(host.net.host, true);
    for (const p of people) {
      assert.equal(p.s.phase, 'lobby');
      assert.deepEqual(p.s.who.map((w) => w.name), people.map((x) => x.name), 'the names that people typed');
      assert.deepEqual(p.s.who.map((w) => w.look), people.map((x) => x.look), 'the faces that people chose');
    }
    people[1].net.wish({ t: 'start' });
    await run(1000);
    assert.equal(host.s.phase, 'lobby', 'only the host starts');
    host.net.wish({ t: 'start' });
    for (let i = 0; i < 90 && people.some((p) => p.s.phase !== 'over'); i++) await run(20000);
    for (const p of people) {
      assert.equal(p.s.phase, 'over');
      assert.equal(p.wins, 1);
      assert.deepEqual(p.s, people[0].s);
    }
    assert.ok(room.log.every((m) => m.bytes < 8192));
    const last = room.log.slice(0, -1).filter((m) => m.bytes > 7000).length;
    assert.equal(last, 0, 'no message is close to the limit');
  });

test('the host closes the page and comes back: the game goes on', async () => {
  const { people, run, room } = party(3, 77);
  await run(3000);
  people[0].net.wish({ t: 'start' });
  await run(30000);
  const g = people[0].s.g, n = people[0].s.game.n;
  room.drop(people[0].seat);
  people[0].net.stop();
  people[0].active = false;
  await run(6000);
  assert.equal(people[1].net.trouble?.what, 'hostGone');
  people[0].onvo = room.reload(people[0].seat, { handlers: people[0].handlers });
  people[0].begin2();
  people[0].hand = { g: 0, n: 0, c: [] };
  people[0].active = true;
  await run(9000);
  assert.equal(people[0].s.g, g, 'the same game');
  assert.equal(people[1].net.trouble, null);
  for (let i = 0; i < 90 && people.some((p) => p.s.phase !== 'over'); i++) await run(20000);
  assert.ok(people.every((p) => p.s.phase === 'over' && p.s.game.n > n));
});

test('another person becomes the host in the middle of a game', async () => {
  const { people, run, room } = party(3, 99);
  await run(3000);
  people[0].net.wish({ t: 'start' });
  await run(25000);
  const counts = () => people[1].s.game.counts.reduce((a, b) => a + b, people[1].s.game.pile + people[1].s.game.gone);
  assert.equal(counts(), 52);
  room.transfer(people[1].seat);
  await run(8000);
  assert.equal(people[1].net.host, true);
  assert.equal(people[0].net.host, false);
  assert.equal(counts(), 52);
  for (let i = 0; i < 90 && people.some((p) => p.s.phase !== 'over'); i++) await run(20000);
  assert.ok(people.every((p) => p.s.phase === 'over'));
});

test('somebody leaves, the others play on, and a new person takes the chair', async () => {
  const { people, run, room, clock } = party(3, 5);
  await run(3000);
  people[0].net.wish({ t: 'start' });
  await run(20000);
  room.leave(people[2].seat);
  await run(3000);
  assert.equal(people[0].s.who[2].gone, 1);
  assert.ok(people[0].s.who.every((w) => !w.bot), 'there are no bots');
  const before = people[0].s.game.n;
  await run(15000);
  assert.ok(people[0].s.game.n > before, 'the other two play on');
  assert.equal(people[2].gone, true);
  const late = new Person(room, clock, '9', dice(3));
  late.net.view = viewOf(late);
  people.push(late);
  await run(4000);
  assert.equal(late.s.phase, 'play');
  assert.equal(late.net.me, 2, 'the free chair with its cards');
  // A message is on its way for a moment, so the numbers may need a second to fit.
  const fits = () => late.hand.c.length === late.s.game.counts[2];
  let good = fits();
  for (let i = 0; i < 400 && !good; i++) (await run(50), (good = fits()));
  assert.ok(good, 'the new person has the cards of the chair');
  for (let i = 0; i < 90 && [people[0], late].some((p) => p.s.phase !== 'over'); i++) await run(20000);
  assert.equal(late.s.phase, 'over');
});

test('two friends say "liar" at the same moment: only one check counts, nobody gets stuck', async () => {
  const { people, run } = party(4, 21);
  people.forEach((p) => (p.active = false));
  await run(3000);
  people[0].net.wish({ t: 'start' });
  await run(5000);
  const s = people[0].s, p = people[s.game.turn];
  p.net.wish({ t: 'play', n: s.game.n, r: 3, cards: p.hand.c.slice(0, 2) });
  await run(2500);
  const last = people[0].s.game.last;
  assert.equal(last.k, 2);
  people.filter((x) => x !== p).forEach((x) => x.net.wish({ t: 'check', n: last.n }));
  await run(2500);
  for (const x of people) assert.equal(x.s.game.log.filter((e) => e.t === 'check').length, 1);
  assert.equal(people.filter((x) => x.no.includes('late')).length, 2, 'the other two hear that they were too late');
  // The person who sleeps is not waited for. After a while the game goes on by itself.
  const n = people[0].s.game.n;
  await run(60000);
  assert.ok(people[0].s.game.n > n);
});
