import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTS, CUES, FOES, FOE_STATES, GIFTS, HEROES, MAX, SHOTS, THINGS, WEAPONS, ZONES, cleanInput, cleanPress, createViewState, openPlace, openSnapshot, packInput, packSnapshot } from '../src/protocol.js';
import { MAPS, BOOKS, DAWN_MAPS } from '../src/data/maps.js';
import { HERO_KITS, WEAPON_KITS, GIFT_KITS, FUSIONS, FOE_KITS, BOSSES, ARENAS, AWARDS } from '../src/data/content.js';
import { table } from './table.mjs';

const many = (n, make) => Array.from({ length: n }, (_, i) => make(i));
const full = (foes, shots, zones, cues) => ({
  scene: 3,
  heroes: many(4, (slot) => ({ slot, x: -900.25 + slot * 300, y: 500.5, a: 1.5, act: ACTS[slot * 5], age: 40, hp: 88, stamina: 61, rally: 44, q: 9, safe: true, fast: false, slow: false, shield: true, beats: 2, aid: 11 })),
  foes: many(foes, (i) => ({ id: i * 7, kind: FOES[i % FOES.length], x: 800 - i * 25, y: i * 9 - 300, a: i, hp: i % 16, state: FOE_STATES[i % 8], soon: i })),
  shots: many(shots, (i) => ({ id: i, kind: SHOTS[i % 8], by: i % 8, x: i * 10, y: -i * 10, tx: 100, ty: 200, age: i, span: 90 })),
  zones: many(zones, (i) => ({ id: i, kind: ZONES[i % ZONES.length], x: i * 5, y: i, a: 1, r: 79, len: 300, age: 5, span: 61 })),
  things: many(6, (i) => ({ id: i, kind: THINGS[i], x: i, y: i, a: 0, holder: 7, v: 40 })),
  kolos: [{ mask: 7, x: 10, y: 20, r: 78, spin: 2, left: 30, pulls: [0, 1, 2] }],
  boss: { id: 5, hp: 700, phase: 1, guard: 2 }, ring: { x: 0, y: 0, r: 260, hot: true }, bar: 62, dawn: 30,
  cues: many(cues, (i) => ({ n: i, kind: CUES[i % CUES.length], x: i, y: -i, a: 2, who: i % 4, p: 3, foe: i % 2 ? i : null })),
});
test('snapshot survives the wire and stays inside the budget', () => {
  const small = packSnapshot(full(28, 8, 3, 6)), worst = packSnapshot(full(MAX.foes, MAX.shots, MAX.zones, MAX.cues));
  console.log('characters: 28 foes', small.length, ' worst case', worst.length);
  assert.ok(small.length < 800 && worst.length < 1650);
  const back = openSnapshot(worst);
  assert.equal(back.heroes[1].x, -600.25);
  assert.equal(back.foes[9].kind, FOES[9]);
  assert.equal(back.cues[3].foe, 3);
  assert.equal(back.cues[2].foe, null);
  assert.equal(openSnapshot('damaged'), null);
});
test('enum lists fit their bits and the data tables cover them', () => {
  assert.ok(ACTS.length <= 32 && CUES.length <= 32 && FOES.length <= 16 && FOE_STATES.length <= 8 && SHOTS.length <= 8 && ZONES.length <= 16 && THINGS.length <= 16);
  for (const id of HEROES) assert.ok(HERO_KITS[id], id);
  for (const id of WEAPONS) assert.ok(WEAPON_KITS[id], id);
  for (const id of GIFTS) assert.ok(GIFT_KITS[id], id);
  for (const id of FOES) assert.ok(FOE_KITS[id] && (!FOE_KITS[id].damage || FOE_KITS[id].warn >= 600), id);
  for (const f of Object.values(FUSIONS)) f.of.forEach((g) => assert.ok(GIFTS.includes(g)));
  assert.equal(Object.keys(BOSSES).length, BOOKS.length);
  assert.ok(Object.keys(ARENAS).length >= 4 && Object.keys(AWARDS).length >= 20);
});
test('maps are complete', () => {
  assert.equal(MAPS.length, 24);
  for (const b of BOOKS) assert.deepEqual([b.openers.length, b.middles.length, Number.isInteger(b.finale)], [2, 3, true]);
  assert.deepEqual(DAWN_MAPS, [4, 10, 15, 22]);
  assert.equal(MAPS.reduce((n, m) => n + m.rocks.filter((r) => r.place).length, 0), 252);
  for (const m of MAPS) for (const p of [m.start, m.exit, ...m.stops]) assert.ok(Math.abs(p.x) <= 935 && Math.abs(p.y) <= 640, m.place);
});
test('nothing a guest sends can hurt', () => {
  for (const bad of [null, 7, 'x', {}, { x: NaN }, { x: 1, y: 1, px: 'a', py: 0, a: 0, t: 0 }, { x: 0, y: 0, px: 0, py: 0, a: Infinity, t: 1 }]) assert.equal(cleanInput(bad), undefined);
  const f = cleanInput({ x: 5, y: 5, px: 1e9, py: -1e9, a: 1, h: 99, t: 5, q: 3 });
  assert.ok(Math.hypot(f.x, f.y) <= 1.0001 && f.px === 1500 && f.h === 7);
  assert.deepEqual(cleanPress({ t: 10, a: 'x' }, 5000), { t: 4750, a: 0, v: 5000 });
  assert.ok(JSON.stringify(packInput({ ...f, t: 1798169564623 })).length < 130);
  assert.deepEqual(openPlace('map:12'), { kind: 'map', id: 12 });
  assert.equal(createViewState().foes.length, MAX.foes);
});
test('the walking skeleton plays a match with bots', () => {
  const t = table({ bots: 4 }).begin().run(240);
  assert.ok(t.results, 'match ends');
  assert.ok(t.world.heroes.some((h) => (h.deeds.beaten ?? 0) > 0), 'bots beat foes');
});
