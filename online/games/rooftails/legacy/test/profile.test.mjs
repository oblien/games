import { test } from 'node:test';
import assert from 'node:assert/strict';
import { profile } from '../src/profile.js';
const flush = () => new Promise((resolve) => setImmediate(resolve));
const button = () => ({ style: { setProperty() {} } });
const state = (session) => ({
  self: 'p',
  players: ['p', 'q'],
  seats: ['p', 'q'],
  connected: true,
  online: true,
  session,
  owners: { p: 'mine', q: 'other' },
  collections: [{ name: 'coats' }],
});
test('scores stay private, coat changes serialize, and current owner keys scope room writes', async () => {
  const writes = [],
    coats = [],
    storage = new Map();
  const game = {
    snapshot: state('a'),
    storage: {
      get: async () => null,
      set: async (k, v) => {
        writes.push(v);
        return { revision: 'one' };
      },
    },
    roomData(collection) {
      assert.equal(collection, 'coats');
      return {
        get: async (k) => storage.get(k),
        set: async (k, v, revision) => {
          assert.equal(k, 'mine');
          assert.equal(revision, storage.get(k)?.revision ?? null);
          const doc = { value: v, owner: k, revision: String(coats.length + 1) };
          storage.set(k, doc);
          coats.push(v);
          return doc;
        },
      };
    },
  };
  const b = button(),
    p = profile(game, b, () => {});
  await flush();
  b.onclick();
  b.onclick();
  b.onclick();
  p.record(true);
  await flush();
  assert.deepEqual(writes.at(-1), { coat: 3, wins: 1, rounds: 1 });
  assert.equal(coats.at(-1), 3);
  assert.ok(coats.every((v) => Number.isSafeInteger(v)));
  storage.set('other', { value: 1, owner: 'other' });
  p.changed({ collection: 'coats', key: 'other' });
  await flush();
  assert.equal(p.coat({ id: 'q' }), 1);
  const old = game.snapshot;
  storage.clear();
  game.snapshot = state('b');
  p.change(old);
  assert.equal(p.coat({ id: 'q' }), 2);
});
test('a concurrent private save merges local increments once', async () => {
  let value = { coat: 2, rounds: 10, wins: 4 },
    rev = 0;
  const game = {
    snapshot: { ...state('offline'), online: false },
    storage: {
      get: async () => ({ value, revision: String(rev) }),
      set: async (k, v, r) => {
        if (String(rev) !== r) throw Object.assign(new Error('conflict'), { code: 'conflict' });
        value = v;
        return { revision: String(++rev) };
      },
    },
  };
  const p = profile(game, button(), () => {});
  await flush();
  value = { coat: 1, rounds: 11, wins: 5 };
  rev++;
  p.record(false);
  await flush();
  assert.deepEqual(value, { coat: 1, rounds: 12, wins: 5 });
});

test('a full party reads each empty coat slot once and refreshes the invalidated owner', async () => {
  const snapshot = { ...state('full'), seats: ['p'], players: ['p'], owners: { p: 'mine' } };
  const counts = new Map();
  const records = new Map([['mine', { value: 2, owner: 'mine' }]]);
  const game = {
    snapshot,
    storage: { get: async () => null },
    roomData: () => ({
      get: async (id) => {
        counts.set(id, (counts.get(id) || 0) + 1);
        await flush();
        return records.get(id);
      },
    }),
  };
  const p = profile(game, button(), () => {});
  await flush();
  for (let n = 0; n < 7; n++) {
    const old = game.snapshot,
      id = 's' + n;
    game.snapshot = {
      ...old,
      seats: [...old.seats, id],
      players: [...old.players, id],
      owners: { ...old.owners, [id]: 'c' + n },
    };
    p.change(old);
    await flush();
  }
  for (let i = 0; i < 9; i++) await flush();
  assert.equal(counts.size, 8);
  assert.ok([...counts.values()].every((n) => n === 1));
  records.set('c4', { owner: 'c4', value: 1 });
  p.changed({ collection: 'coats', key: 'c4' });
  await flush();
  await flush();
  assert.equal(counts.get('c4'), 2);
  assert.equal(p.coat({ id: 's4' }), 1);
  assert.equal(counts.get('c2'), 1);
});
