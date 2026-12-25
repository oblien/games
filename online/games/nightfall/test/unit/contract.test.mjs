// The parts of the contract that must never break: tables fit the wire, maps are walkable, frames fit the budget, the rules stay pure. Owner: core.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { NET, ACTORS } from '../../src/data/config.js';
import { MAPS } from '../../src/data/maps.js';
import { JOBS, DUOS } from '../../src/data/jobs.js';
import { KITS } from '../../src/data/kits.js';
import { POSES, FACES, COLORS, HATS, WINDUPS } from '../../src/data/looks.js';
import { THINGS, FX, encodeView, decodeView, emptyView, encodeInput, decodeInput, sealViews, openView, sealInput, openInput, cleanAction } from '../../src/net/protocol.js';
import { newKeys, readKeys, squeeze, unsqueeze } from '../../src/net/seal.js';
import { getDeck } from '../../src/sim/deck.js';

test('tables fit their bits', () => {
  assert.ok(POSES.length <= 32 && FACES.length <= 16 && THINGS.length <= 16 && FX.length <= 32 && COLORS.length === 10 && ACTORS === 16);
  assert.ok(WINDUPS.every((w) => COLORS[w.color] && HATS[w.hat]));
  for (const m of Object.values(MAPS)) for (const r of Object.values(m.rooms)) for (const kind of r.jobs) assert.ok(JOBS[kind], kind);
  for (const j of Object.values(JOBS)) assert.ok(j.built || (j.alt && JOBS[j.alt].built), j.id + ' has no built stand-in');
  assert.ok(Object.values(DUOS).some((d) => d.built) && Object.values(KITS).filter((k) => k.built).length >= 8);
});
test('every place is reachable in every flood state of both labs', () => {
  for (const id of Object.keys(MAPS)) {
    const deck = getDeck(id), wings = Object.keys(MAPS[id].wings);
    for (const wet of [[], ...wings.map((w) => [w]), ...wings.flatMap((a) => wings.filter((b) => b !== a).map((b) => [a, b]))]) {
      const plan = deck.plan(wet);
      for (const p of [...deck.stations, ...deck.hatches, ...deck.valves, ...deck.breakers, ...deck.pods, ...deck.duos.flatMap((d) => [d.a, d.b])].filter((q) => plan.roomDry(q.room)))
        assert.ok(plan.route(deck.button.x, deck.button.y + 2.5, p.x, p.y), id + ' ' + wet + ' ' + JSON.stringify(p));
    }
  }
});
test('ten people fit into one motion message, and nobody can read a neighbour', () => {
  const view = { ...emptyView(12, 20), actors: Array.from({ length: 9 }, (_, i) => ({ h: i, i, x: 10 + i, y: 20, facing: 1, pose: 1, face: 0, flags: 0, work: 0 })), bodies: [{ i: 9, x: 4, y: 5 }], fx: [], things: [] };
  const keys = Array.from({ length: 9 }, () => readKeys(newKeys(() => crypto.getRandomValues(new Uint8Array(64)))));
  const text = sealViews(keys.map((k, n) => ({ index: n + 1, key: k.down, body: encodeView(view) })), 77);
  assert.ok(text.length <= 1500, 'frame has ' + text.length + ' characters');
  assert.equal(openView(text, 3, keys[2].down).actors.length, 9);
  assert.equal(openView(text, 4, keys[2].down), null);
  assert.ok(encodeView(view).length <= NET.sectionMax);
  assert.deepEqual(decodeView(encodeView(emptyView(3, 4))).me.target, -1);
});
test('input survives the trip and stays tiny', () => {
  const keys = readKeys(newKeys(() => new Uint8Array(64).fill(7))), v = { x: 12.5, y: 30.25, facing: 1.2, go: 1, warp: 3, hold: true, sx: -1, sy: 0.4 };
  const text = sealInput(v, keys.up, 9), got = openInput(text, keys.up);
  assert.ok(text.length <= 16 && got.frame === 9 && Math.abs(got.input.x - v.x) < 0.02 && got.input.hold && decodeInput(encodeInput(v)).warp === 3);
});
test('squeeze keeps every character', () => {
  const data = { a: Array.from({ length: 300 }, (_, i) => ({ t: i * 7, k: 'job', name: 'Lurker ä ' + (i % 9) })), z: null };
  assert.deepEqual(unsqueeze(squeeze(data)), data);
  assert.ok(squeeze(data).length < JSON.stringify(data).length / 3);
});
test('requests are cleaned', () => {
  for (const [name, data] of [['kill', { t: 99 }], ['say', { c: { k: 'accuse', t: 1, y: 40 } }], ['say', {}], ['sabo', { k: '__proto__' }], ['nope', {}], ['job', { id: 1, proof: 'x'.repeat(900) }]]) assert.throws(() => cleanAction(name, data));
  assert.deepEqual(cleanAction('vote', { t: -1, extra: 1 }), { t: -1 });
});
test('the rules are pure', () => {
  for (const dir of ['src/sim', 'src/data', 'src/jobs/logic.js', 'src/jobs/duo.js', 'src/story/tape.js']) {
    const base = new URL('../../' + dir, import.meta.url), list = dir.endsWith('.js') ? [''] : readdirSync(base).map((f) => '/' + f);
    for (const f of list) assert.ok(!/Math\.random|Date\.now|performance\.now|\bdocument\.|\bwindow\.|from 'three'/.test(readFileSync(base.pathname + f, 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')), dir + f);
  }
});
