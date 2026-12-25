// Progress: levels, stitches, unlocks, conflicts between two devices, broken data, no storage at all.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HAT_INDEX } from '../src/data/hats.js';
import { ROAD } from '../src/data/modes.js';
import { CLEAN, DAILY, MERGE, createProfile, dayOf, earned, goalOf, howToGet, levelOf, owns, tierOf } from '../src/ui/profile.js';

/** game.storage with revisions, as the platform documents it. */
function storage(start = {}) {
  const docs = new Map(Object.entries(start).map(([k, value]) => [k, { value, revision: 'r0' }]));
  let n = 0;
  return {
    docs, writes: 0, before: null,
    async get(key) { const d = docs.get(key); return d ? structuredClone({ key, ...d }) : null; },
    async set(key, value, revision) {
      this.before?.(key);
      if ((docs.get(key)?.revision ?? null) !== revision) throw Object.assign(Error('conflict'), { code: 'conflict' });
      docs.set(key, { value: structuredClone(value), revision: 'r' + ++n });
      this.writes++;
      return { key, revision: 'r' + n };
    },
  };
}
const row = (more) => ({ id: 'me', slot: 0, name: 'Mia', hero: 'fox', bot: 0, team: 0, banked: 5, robbed: 1, saved: 0, defeats: 4, downs: 2, heads: 2, hats: 3, ...more });
const result = (more) => ({ mode: 'heist', win: 0, rows: [row(), row({ id: 'you', slot: 1, team: 1 })], awards: [{ id: 'courier', slot: 0, player: 'me', n: 5 }], ...more });
const settle = () => new Promise((r) => setTimeout(r, 20));
const quiet = (day) => () => (day ?? dayOf(Date.now())) * 86400000 + 1000;
/** A day whose goal nobody reaches by accident. */
const dullDay = Array.from({ length: 7 }, (_, i) => 20000 + i).find((d) => goalOf(d).id === 'tips');

test('levels: 100 for the second, ten more each, 30 levels, 6,960 in all', () => {
  assert.deepEqual(levelOf(0), { level: 1, into: 0, need: 100 });
  assert.equal(levelOf(99).level, 1);
  assert.deepEqual(levelOf(100), { level: 2, into: 0, need: 110 });
  assert.equal(levelOf(6959).level, 29);
  assert.equal(levelOf(6960).level, 30);
  for (const bad of [NaN, -5, undefined, null, 'x']) assert.equal(levelOf(bad).level, 1);
});

test('experience of a match with its limits, 60 % alone', () => {
  assert.equal(earned(row(), { won: true, award: true }).total, 50 + 20 + 20 + 8 + 15);
  assert.equal(earned(row({ banked: 99, defeats: 99 }), {}).total, 50 + 60 + 40);
  assert.equal(earned(row({ banked: 0, defeats: 0 }), { alone: true }).total, 30);
  assert.equal(earned(undefined, {}).total, 50);
});

test('broken data becomes defaults, never an error', () => {
  for (const key of Object.keys(CLEAN)) for (const bad of [null, 5, 'x', [], { v: 1, xp: 'many', stitches: 7, points: null, looks: { fox: 99, dog: 1 }, hat: 'golden', beaten: 1e9, hintsDone: 4, sensitivity: 'fast' }]) assert.equal(CLEAN[key](bad).v, 1);
  const p = CLEAN.profile({ hat: 'golden', hero: 'dog', looks: { fox: 99, dog: 1 }, trail: '<b>', xp: -4 });
  assert.deepEqual([p.hat, p.hero, p.looks, p.trail, p.xp], ['feather', 'fox', { fox: 2 }, '', 0]);
  assert.equal(CLEAN.settings({ sensitivity: 99 }).sensitivity, 2.5);
});

test('unlocks: start, stitches, rivals, wins, level', () => {
  const d = Object.fromEntries(Object.keys(CLEAN).map((k) => [k, CLEAN[k](null)]));
  assert.ok(owns(d, 'feather') && !owns(d, 'chicken') && !owns(d, 'golden') && !owns(d, 'nonsense'));
  d.hats.stitches.chicken = 5;
  d.rivals.beaten = 1;
  assert.ok(owns(d, 'chicken') && owns(d, 'falcon') && !owns(d, 'flower'));
  assert.equal(ROAD[0].hero, 'fox');
  assert.match(howToGet(d, 'cheese'), /0 of 5/);
  assert.equal(howToGet(d, 'chicken'), '');
  d.profile.wins = 10;
  d.profile.xp = 6960;
  assert.ok(owns(d, 'laurel') && owns(d, 'crown'));
  assert.deepEqual([0, 10, 35, 80].map(tierOf), [0, 1, 2, 3]);
});

test('a match is counted once and saved once', async () => {
  const store = storage(), p = createProfile({ storage: store }, { now: quiet(dullDay) });
  await p.load();
  p.begin();
  const chicken = HAT_INDEX.chicken, state = { me: { i: 0 }, mode: 'heist', stands: [{}] };
  for (let i = 0; i < 4; i++) p.note({ name: 'bank', i: 0, o: 3, k: chicken }, state);
  p.note({ name: 'bank', i: 1, o: 3, k: HAT_INDEX.cake }, state); // somebody else
  p.note({ name: 'bank', i: 0, o: 0, k: HAT_INDEX.cake }, state); // my own hat
  const sum = p.finish(result(), 'me', { won: true });
  assert.equal(sum.xp, 113);
  assert.equal(sum.levels, 1);
  assert.deepEqual(sum.sewn, [{ hat: 'chicken', n: 2, of: 5 }], 'at most two of a kind in a match');
  assert.equal(p.finish(result(), 'me', { won: true }), null, 'not twice');
  assert.equal(p.finish(result(), 'nobody', {}), null);
  await settle();
  assert.equal(store.docs.get('profile').value.xp, 113);
  assert.equal(store.docs.get('profile').value.wins, 1);
  assert.equal(store.docs.get('hats').value.stitches.chicken, 2);
  assert.equal(store.docs.get('mastery').value.points.fox, 10);
  assert.equal(store.writes, 5);
  assert.ok(JSON.stringify([...store.docs]).length < 6000);
});

test('two devices: higher numbers win', async () => {
  const store = storage({ profile: { v: 1, xp: 500, hero: 'rook', hat: 'pot', looks: {}, trail: '', tip: '', wins: 3 } }), p = createProfile({ storage: store }, { now: quiet(dullDay) });
  await p.load();
  assert.equal(p.d.profile.hero, 'rook');
  // The other device saves in between.
  store.docs.set('profile', { value: { v: 1, xp: 900, hero: 'wren', hat: 'straw', looks: { wren: 1 }, wins: 7 }, revision: 'other' });
  p.begin();
  p.finish(result(), 'me', { won: true });
  await settle();
  const saved = store.docs.get('profile').value;
  assert.deepEqual([saved.xp, saved.wins, saved.looks.wren, saved.hero], [900, 7, 1, 'rook']);
  assert.deepEqual(MERGE.hats({ v: 1, stitches: { cake: 1, pie: 4 } }, { v: 1, stitches: { cake: 3 } }).stitches, { cake: 3, pie: 4 });
  assert.equal(MERGE.stats(CLEAN.stats({ day: 5, daily: 3 }), CLEAN.stats({ day: 6, daily: 1 })).daily, 1, 'yesterday does not count for today');
});

test('data of a newer version is neither read nor overwritten', async () => {
  const store = storage({ profile: { v: 9, treasure: true } }), p = createProfile({ storage: store });
  await p.load();
  p.begin();
  p.finish(result(), 'me', { won: false });
  await settle();
  assert.deepEqual(store.docs.get('profile').value, { v: 9, treasure: true });
});

test('without storage the game plays on and says so once', async () => {
  let told = 0;
  for (const game of [{}, undefined, { storage: { get: async () => { throw Error('offline'); }, set: async () => { throw Error('offline'); } } }]) {
    told = 0;
    const p = createProfile(game, { onFail: () => told++ });
    await p.load();
    p.begin();
    assert.equal(p.finish(result(), 'me', { won: true }).xp, 113);
    await settle();
    assert.equal(told, 1);
    assert.equal(p.wear().hat, 'feather');
  }
});

test('wear: only what is owned, and what bots should bring', async () => {
  const store = storage({ profile: { v: 1, xp: 0, hero: 'fox', hat: 'crown', looks: { fox: 2 }, trail: 'comet', tip: 'bow', wins: 0 } }), p = createProfile({ storage: store });
  await p.load();
  const w = p.wear();
  assert.deepEqual([w.hat, w.look, w.trail, w.tip, w.level, w.tier], ['feather', 0, '', '', 1, 0]);
  assert.equal(w.want.length, 10);
});

test('the daily goal pays two stitches, once', async () => {
  const day = Array.from({ length: 7 }, (_, i) => 20000 + i).find((d) => goalOf(d).id === 'robbed'), p = createProfile({ storage: storage() }, { now: quiet(day) });
  await p.load();
  p.begin();
  assert.equal(p.finish(result({ rows: [row({ robbed: 2 })] }), 'me', {}).daily, null);
  p.begin();
  const sum = p.finish(result({ rows: [row({ robbed: 1 })] }), 'me', {});
  assert.equal(sum.daily.text, 'Rob 3 hats');
  assert.equal(sum.sewn[0].n, 2);
  assert.equal(p.goal().done, true);
  p.begin();
  assert.equal(p.finish(result({ rows: [row({ robbed: 9 })] }), 'me', {}).daily, null);
  assert.equal(DAILY.length, 7);
});

test('beating a rival brings his hat', async () => {
  const p = createProfile({ storage: storage() }, { now: quiet(dullDay) });
  await p.load();
  p.begin();
  assert.deepEqual(p.finish(result({ mode: 'road' }), 'me', { won: true, road: 0 }).hats, ['falcon']);
  p.begin();
  p.finish(result({ mode: 'road' }), 'me', { won: false, road: 1 });
  assert.equal(p.d.rivals.beaten, 1);
});
