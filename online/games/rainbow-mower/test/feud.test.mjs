// Neighbour Feud: fence, gold, goose, rush, safe porch, clean sweep, best of three, draft, every card. OWNER: modes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, stepWorld, call, ram, live, packSize, chargesMax } from '../src/sim/world.js';
import { RULES } from '../src/sim/rules/index.js';
import { TEAMS } from '../src/sim/rules/feud.js';
import { sizeFor, distAt } from '../src/sim/arenas.js';
import { traits } from '../src/sim/drive.js';
import { BOTS, CARDS, BALE_GRASS } from '../src/content.js';
import { packEvent, unpackEvent, encodeSnapshot } from '../src/protocol.js';
import { snapshotOf } from '../src/net/rules.js';
import { FEUD } from '../src/tune.js';
import { play } from './kit.mjs';

const DT = 1 / 30, value = (t) => TEAMS[t].lawn + 1;
/** n mowers, people: slots with a seat. */
function slots(n, people = []) {
  return Array.from({ length: 8 }, (_, i) => (i < n ? { seat: people.includes(i) ? 'p' + i : null, name: 'M' + i, color: i, team: i % 2, lawn: TEAMS[i % 2].lawn, look: [0, 0, 0, 0, 0, 0, 0], bot: people.includes(i) ? '' : BOTS[i % BOTS.length].id } : null));
}
const open = (n, { people = [], carry = null, seed = 1, arena = 'acre', t = -0.1 } = {}) =>
  createWorld({ id: 1, mode: 'feud', rules: RULES.feud, arena, size: sizeFor('feud', n), seed, slots: slots(n, people), opts: {}, len: FEUD.length, t, carry });
function run(w, seconds, each) {
  const seen = [];
  for (let k = 0; k < seconds * 30 && !w.over; k++) {
    each?.(w);
    stepWorld(w, DT);
    seen.push(...w.out);
    w.out = [];
  }
  return seen;
}
/** Everybody stands still where they are. */
const freeze = (w) => live(w).forEach((m) => ((m.auto = false), (m.goal = null)));
const has = (seen, type, fields = {}) => seen.some((e) => e.type === type && Object.entries(fields).every(([k, v]) => e[k] === v));

test('a round: fence, gold, goose, rush, result, with bots on every theme', () => {
  for (const [arena, n] of [['acre', 2], ['lava', 4], ['glacier', 8]]) {
    const w = open(n, { arena }), fence = w.arena.props.find((p) => p.kind === 'picket');
    let seen = run(w, 11);
    assert.ok(fence.solid && distAt(w.arena, 0, 6) < 0.3, 'the fence is up');
    for (const m of live(w)) assert.ok(m.x > 0 === m.team > 0, 'everybody on their own side');
    seen = run(w, 2);
    assert.ok(!fence.solid && has(seen, 'fence') && has(seen, 'prop', { solid: 0 }) && distAt(w.arena, 0, 9) > 0);
    seen = run(w, 24);
    assert.ok(has(seen, 'gold', { state: 0 }) && has(seen, 'gold', { state: 1 }));
    seen = run(w, 40);
    assert.ok(has(seen, 'goose', { state: 0 }) && has(seen, 'rush') && has(seen, 'round'));
    const f = w.m.feud;
    assert.ok(w.over.next && f.stage === 'draft' && f.cards.length === 3 && f.wins[0] + f.wins[1] === 1);
    assert.ok(Math.abs(f.score[0] + f.score[1] - (100 * (w.lawn.count[value(0)] + w.lawn.count[value(1)])) / w.arena.mowable) < 0.2);
    assert.ok(encodeSnapshot && snapshotOf(w).length < 900);
    for (const e of seen) assert.equal(unpackEvent(JSON.parse(JSON.stringify(packEvent(e)))).type, e.type);
  }
});

/** The host's loop between the rounds, see step() in src/net/rules.js. */
function match(n, { people = [], choose, seed = 1 } = {}) {
  let w = open(n, { people, seed }), rounds = 1, seconds = 0;
  const drafts = [];
  for (;;) {
    run(w, 80, (q) => people.forEach((i) => (q.mowers[i].auto = true)));
    if (!w.over.next) return { w, rounds, drafts, seconds };
    let carry = null, waited = 0;
    people.forEach((i) => (w.mowers[i].auto = false));
    while (!carry && waited < 12) {
      const before = w.m.feud.turn;
      choose?.(w);
      stepWorld(w, DT);
      carry = w.rules.next(w, DT);
      waited += DT;
      for (const e of w.out) if (e.type === 'draft') drafts.push({ ...e, before });
      w.out = [];
    }
    assert.ok(carry && waited <= FEUD.draft + 0.1, 'the draft is over in time');
    seconds = waited;
    carry = JSON.parse(JSON.stringify(carry));
    w = open(n, { people, seed: seed + ++rounds, carry });
  }
}
test('best of three with a draft: the loser takes a card first, cards stay', () => {
  for (const n of [2, 6]) {
    const { w, rounds, drafts } = match(n, { seed: n });
    assert.ok(rounds >= 2 && rounds <= 3 && drafts.length === (rounds - 1) * 2);
    assert.ok(w.over.team >= 0 && w.over.title.includes(TEAMS[w.over.team].name) && w.over.subtitle.startsWith(w.m.feud.wins[0] + ''));
    assert.deepEqual(w.over.winners, live(w).filter((m) => m.team === w.over.team).map((m) => m.slot));
    assert.equal(Math.max(...w.m.feud.wins), 2);
    const all = w.m.feud.hands.flat();
    assert.equal(new Set(all).size, all.length, 'no card twice');
    for (const m of live(w)) assert.deepEqual(m.cards, w.m.feud.hands[m.team]);
    assert.equal(w.m.feud.stage, 'done');
  }
});
test('people choose their own card, in turn, and nobody can cheat', () => {
  const w = open(4, { people: [0, 1, 2, 3] });
  freeze(w);
  // Team 0 is ahead, slot 3 painted less than slot 1.
  for (let i = 0; i < w.lawn.N; i++) if (w.lawn.x(i) < -4) w.lawn.set(i, value(0), 1);
  w.mowers[1].stat.cut = 50;
  w.mowers[0].stat.cut = 9;
  w.mowers[2].stat.cut = 20;
  w.t = FEUD.length - 0.05;
  run(w, 1);
  const f = w.m.feud, act = (slot, card) => call(w, 'action', w.mowers[slot], 'draft', { card });
  assert.deepEqual([f.wins, f.turn, f.slot, f.chooser], [[1, 0], 1, 3, 'p3']);
  assert.ok(f.until > w.t0 + w.t * 1000);
  const [a, b, c] = f.cards;
  assert.throws(() => act(0, a), /turn/);
  assert.throws(() => act(1, a), /team mate/);
  assert.throws(() => act(3, 'nonsense'), /gone/);
  assert.throws(() => call(w, 'action', w.mowers[3], 'draft', null), /gone/);
  assert.deepEqual(act(3, b), { card: b });
  assert.deepEqual([f.turn, f.slot, f.cards], [0, 0, [a, c]]);
  assert.throws(() => act(0, b), /gone/);
  // The second one lets the time run out: a card is taken anyway.
  let carry = null;
  for (let k = 0; k < 200 && !carry; k++) stepWorld(w, DT), (carry = w.rules.next(w, DT));
  assert.deepEqual(carry.hands[1], [b]);
  assert.ok([a, c].includes(carry.hands[0][0]) && carry.round === 2);
  assert.throws(() => act(0, a), /No cards/);
});

test('the own porch is safe, the market is not', () => {
  const w = open(2, { people: [0, 1] }), [a, b] = w.mowers, porch = w.arena.stalls.find((s) => s.team === 1), market = w.arena.stalls.find((s) => s.team < 0);
  freeze(w);
  run(w, 14);
  const hit = (s) => {
    b.pack = Array(8).fill(BALE_GRASS);
    b.safe = b.stun = a.stun = 0;
    Object.assign(b, { x: s.x, z: s.z, yaw: 0, sell: null });
    Object.assign(a, { x: s.x - 2.2, z: s.z, yaw: Math.PI / 2, dash: 0.3, rammed: [] });
    b.trail = [];
    stepWorld(w, DT);
    const out = w.out;
    w.out = [];
    return out;
  };
  assert.ok(has(hit(porch), 'blocked') && !b.stun);
  assert.ok(has(hit(market), 'ram', { by: 0, to: 1 }) && b.stun > 0);
});

test('clean sweep: 65% for five seconds ends the round', () => {
  const w = open(2, { people: [0, 1] });
  freeze(w);
  run(w, 1);
  const all = [];
  for (let i = 0; i < w.lawn.N; i++) if (w.arena.grass[i] && !w.lawn.home[i]) all.push(i);
  for (const i of all) w.lawn.set(i, value(1), w.t);
  run(w, 2);
  assert.equal(w.m.feud.sweep, 1);
  for (const i of all.slice(0, all.length / 2)) w.lawn.set(i, value(0), w.t);
  run(w, 1);
  assert.equal(w.m.feud.sweep, -1);
  for (const i of all) w.lawn.set(i, value(1), w.t);
  const seen = run(w, 6), t = w.t;
  assert.ok(has(seen, 'sweep', { team: 1 }) && w.over && t < 12 && w.m.feud.wins[1] === 1);
});

test('every card does what it says', () => {
  const start = (id, more = {}) => open(2, { people: [0, 1], carry: { round: 2, wins: [1, 0], hands: [[id], []] }, ...more });
  const without = () => open(2, { people: [0, 1] });
  for (const { id } of CARDS) {
    const w = start(id), base = without(), [a, b] = w.mowers;
    freeze(w);
    freeze(base);
    run(w, 1);
    run(base, 1);
    assert.deepEqual([a.cards, b.cards], [[id], []]);
    if (id === 'arms') assert.ok(Math.abs(a.width - b.width - 0.6) < 1e-6);
    if (id === 'wheels') assert.ok(Math.abs(traits(a).speed - traits(b).speed - 0.6) < 0.01);
    if (id === 'twin') assert.deepEqual([chargesMax(a), chargesMax(b)], [2, 1]);
    if (id === 'green') {
      assert.ok(Math.abs(w.lawn.share(value(0)) - 0.1) < 0.005, 'share ' + w.lawn.share(value(0)));
      assert.ok(base.lawn.share(value(0)) < 0.03);
    }
    if (id === 'fingers') {
      run(w, 13);
      a.pack = [];
      b.pack = Array(10).fill(BALE_GRASS);
      ram(w, a, b, 0);
      assert.equal(a.pack.length, 2);
      assert.ok(w.loose.length >= 2 && w.loose.length + a.pack.length + b.pack.length === 10 && a.tower.length === 2);
      a.pack = Array(packSize(w, a)).fill(BALE_GRASS);
      b.safe = b.stun = 0;
      ram(w, a, b, 0);
      assert.equal(a.pack.length, packSize(w, a), 'a full pack takes no more');
    }
    if (id === 'bumper') {
      const lose = (w2, by, to) => ((to.pack = Array(14).fill(BALE_GRASS)), (to.safe = to.stun = 0), ram(w2, by, to, 0), 14 - to.pack.length);
      assert.ok(lose(w, b, a) < lose(w, a, b));
    }
    if (id === 'quick') {
      const coins = (m) => {
        const s = w.arena.stalls.find((q) => q.team === m.team);
        Object.assign(m, { x: s.x, z: s.z, pack: Array(4).fill(BALE_GRASS), coins: 0 });
        run(w, 0.4);
        return m.coins;
      };
      assert.ok(coins(a) > coins(b) * 1.2);
    }
    if (id === 'moles') {
      const seen = new Set();
      run(w, 32, (q) => q.movers.forEach((o) => o.kind === 'molehill' && seen.add(o.id + ':' + o.by)));
      assert.ok(seen.size === 2 && [...seen].every((s) => s.endsWith(':0')), [...seen].join());
    }
    if (id === 'whisper') {
      a.pack = Array(12).fill(BALE_GRASS);
      const seen = run(w, 46);
      assert.ok(has(seen, 'goose', { state: 0, to: 1 }), 'goes for the neighbour although the own tower is bigger');
    }
    if (id === 'loops') assert.ok(CARDS.find((c) => c.id === 'loops').cap > 0.05);
  }
});

test('a feud through the real netcode: two people, draft by click, results', async () => {
  const g = await play({ seats: 2, latency: 40 });
  await g.start({ mode: 'feud', bots: 0 });
  await g.run(4500);
  g.world().t = 74.8;
  await g.run(2500);
  const info = () => g.clients[0].frame(0).shared.mode;
  assert.equal(info().stage, 'draft');
  const who = g.clients.find((c) => c.net.me.id === info().chooser), other = g.clients.find((c) => c !== who), pick = info().cards[1];
  let refused = '';
  await Promise.all([other.act('draft', { card: pick }).catch((e) => (refused = e.message)), who.act('draft', { card: pick }), g.run(600)]);
  assert.ok(refused.length > 3);
  const rest = info().cards[0];
  await Promise.all([other.act('draft', { card: rest }), g.run(600)]);
  await g.run(5500);
  const w = g.world(), f = g.clients[1].frame(0);
  assert.equal(w.m.feud.round, 2);
  assert.deepEqual(w.m.feud.hands.flat().sort(), [pick, rest].sort());
  const slot = f.shared.slots.findIndex((q) => q?.seat === who.net.me.id);
  assert.deepEqual(f.shared.slots[slot].cards, [pick]);
  assert.ok(JSON.stringify(f.shared.mode).length < 1000);
  assert.deepEqual(g.room.errors, []);
  g.close();
});
