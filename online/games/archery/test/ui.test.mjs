// The words of the interface: the sentence under the crosshair in every situation, feed, hints, best game, sounds. No browser.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { CFG, FLAG } from '../src/config.js';
import { HATS, HAT_INDEX } from '../src/data/hats.js';
import { HEROES } from '../src/data/heroes.js';
import { getMap } from '../src/data/maps.js';
import { EVENTS } from '../src/protocol.js';
import { HINTS, arrowComing, bestMode, boardRows, colorOf, createHints, crowdNote, defeatCard, feedLine, lootOf, phaseBanner, ranking, rematchLabel, sentence } from '../src/ui/logic.js';
import { LIBRARY, SILENT, SOUNDS } from '../src/ui/sound.js';
import { soundNames } from '../../../shared/audio.js';
import { openRoom } from './helpers.mjs';

const hat = (o, k = 0) => ({ k, o });
const archer = (i, team, more = {}) => ({ i, team, name: ['Mia', 'Tom', 'Wren', 'Ana', 'Leo', 'Eva'][i], hero: 'fox', hat: 0, x: 20, y: 0, z: 22, alive: true, out: false, hp: 100, flags: FLAG.ALIVE, ult: 0, cool: 5, hats: [hat(i)], ...more });
/** A ViewState with only what the interface reads. */
function view(more = {}) {
  const archers = more.archers ?? [archer(0, 0, { me: true }), archer(1, 1, { x: 50 }), archer(2, 0, { x: 24 }), archer(3, 1, { x: 52 })];
  return {
    ready: true, host: 100000, time: 99900, mode: 'heist', map: getMap('sunCourt'), rules: { teams: true, hp: 100, maxHats: 12 }, archers, me: archers.find((a) => a.me) ?? null, look: { yaw: 0, pitch: 0 }, body: archers[0],
    arrows: [], loose: [], movers: [], zones: [], pickups: [], board: [], events: [], holding: 0, armed: '',
    stands: [{ team: 0, x: 3, z: 22, open: false, hats: [] }, { team: 1, x: 61, z: 22, open: false, hats: [] }], status: { target: 20, ends: 200000, last: 0, score: [0, 0], by: 'hats', over: 0 }, ...more,
  };
}
const me = (more) => [archer(0, 0, { me: true, ...more }), archer(1, 1, { x: 50 }), archer(2, 0, { x: 24 }), archer(3, 1, { x: 52 })];
const says = (v) => sentence(v)?.text;

test('heist: one sentence per situation', () => {
  assert.equal(says(view()), 'Get some hats');
  const loaded = view({ archers: me({ hats: [hat(0), hat(1), hat(1), hat(3), hat(3)] }) });
  assert.equal(says(loaded), 'Take 4 hats home, 17 m');
  assert.deepEqual([sentence(loaded).at.x, sentence(loaded).at.z], [3, 22]);
  assert.equal(says(view({ archers: me({ hats: [hat(0), hat(1)] }) })), 'Take 1 hat home, 17 m');
  assert.equal(says(view({ archers: me({ hats: [hat(1)] }), status: { ...view().status, ends: 114000 } })), 'Bank it! 0:14');
  assert.equal(says(view({ archers: me({ x: 3, z: 22, hats: [hat(1)] }) })), 'Stay in the ring!');
  const open = view(), stands = [open.stands[0], { ...open.stands[1], open: true, hats: [[0, 1]] }];
  assert.equal(says({ ...open, stands }), 'Their stand is open. Rob it!');
  assert.equal(says({ ...open, stands, archers: me({ x: 61, z: 22 }), me: archer(0, 0, { me: true, x: 61, z: 22 }) }), 'Hold still. Hats are coming');
  assert.equal(says({ ...open, me: archer(0, 0, { me: true, x: 61, z: 22 }) }), 'Closed. Only leaders get robbed');
  const thief = [archer(0, 0, { me: true }), archer(1, 1, { x: 3.4, z: 22 })];
  assert.equal(says(view({ archers: thief, stands: [{ team: 0, x: 3, z: 22, open: true, hats: [[0, 1]] }, open.stands[1]] })), 'They are robbing us!');
  assert.equal(says(view({ loose: [{ id: 1, k: 0, o: 1, x: 22, y: 0, z: 22, f: 1, s: 1 }] })), 'Grab the hats!');
  assert.equal(says(view({ loose: [{ id: 1, k: 0, o: 2, x: 22, y: 0, z: 22, f: 2, s: 1 }] })), 'Save that hat!');
  assert.equal(says(view({ loose: [{ id: 1, k: HAT_INDEX.golden, o: 15, x: 32, y: 4, z: 22, f: 15, s: 1 }] })), 'Grab the crown!');
  assert.equal(says(view({ status: { ...open.status, over: 1 } })), 'Next hat banked wins!');
});

test('own hat and hats of mates are not loot', () => {
  assert.equal(lootOf(view({ archers: me({ hats: [hat(0), hat(2), hat(1), hat(1, HAT_INDEX.golden)] }) })), 6);
  assert.equal(lootOf(view({ me: null })), 0);
});

test('every mode, phase and event has a sentence', () => {
  const duel = (s, more) => says(view({ mode: 'showdown', stands: [], map: getMap('aqueduct'), status: { ends: 130000, round: 3, of: 8, stake: 1, hats: [6, 6], alive: [2, 2], onehit: 0, won: -1, ...s }, ...more }));
  assert.equal(duel({ phase: 'ready' }), '1 hat at stake');
  assert.equal(duel({ phase: 'ready', round: 8 }), 'Everything at stake');
  assert.equal(duel({ phase: 'fight' }), 'Knock them all out');
  assert.equal(duel({ phase: 'fight', onehit: 1 }), 'One hit wins!');
  assert.equal(duel({ phase: 'after', won: 0 }), 'Their hats are yours!');
  assert.equal(duel({ phase: 'after', won: 1 }), 'They take your hats');
  assert.equal(duel({ phase: 'fight' }, { shake: 1, archers: me({ x: -21, z: 0 }) }), 'The bridge is falling. Run in!');
  assert.equal(duel({ phase: 'fight' }, { zones: [{ k: 'rain', x: 0, z: 0, r: 12, r2: 12, from: 0, until: 1 }], archers: me({ x: 20, z: 0 }) }), 'Get into the circle!');
  assert.equal(says(view({ mode: 'showdown', archers: me({ alive: false, out: true }) })), 'Throw something!');
  for (const event of ['fair', 'last', 'king', 'rumble'])
    for (const phase of ['intro', 'play', 'podium']) {
      const text = says(view({ mode: 'festival', rules: { teams: false, hp: 100 }, stands: [], status: { phase, ends: 130000, event, i: 1, order: [], total: { 0: 3, 1: 5 }, now: { 0: 1, 1: 2 } } }));
      assert.ok(text && text.length < 46, event + ' ' + phase + ': ' + text);
    }
  assert.equal(says(view({ mode: 'festival', status: { phase: 'podium', event: 'fair', total: { 0: 3, 1: 5 } } })), 'Tom leads with 5 hats');
  assert.match(says(view({ mode: 'warmup', status: {} })), /Warm-up/);
  assert.equal(says(view({ archers: me({ alive: false }) })), undefined, 'the card of the defeat speaks');
  assert.equal(sentence(view({ me: null, archers: [] })), null);
  assert.equal(sentence({}), null);
});

test('nothing throws while half of the state is missing', () => {
  for (const mode of ['warmup', 'heist', 'showdown', 'festival', 'road', 'something new']) {
    const bare = { ready: true, mode, me: { i: 0, alive: true, out: false, hats: [], x: 0, z: 0, flags: 0 }, status: {} };
    assert.doesNotThrow(() => (sentence(bare), phaseBanner(bare), ranking(bare), boardRows(bare), arrowComing(bare)), mode);
  }
});

test('feed: who did what to whom', () => {
  const v = view(), line = feedLine({ name: 'defeat', i: 1, by: 0, how: 'arrow', h: 1, n: 3, time: 1 }, v);
  assert.deepEqual([line.a.name, line.icon, line.b.name, line.mine], ['Mia', 'head', 'Tom', true]);
  assert.equal(feedLine({ name: 'defeat', i: 1, by: -1, how: 'fall', time: 1 }, v).text, 'fell into the river');
  assert.equal(feedLine({ name: 'bank', i: 2, t: 0 }, v).key, feedLine({ name: 'bank', i: 2, t: 0 }, v).key, 'hats of one visit are one line');
  assert.equal(feedLine({ name: 'rob', i: 1, t: 0 }, v).text, 'robbed Blue');
  assert.equal(feedLine({ name: 'shot', i: 1 }, v), null);
  assert.equal(colorOf(v, 1), '#FF5A3C');
});

test('the defeat card names the thief of my hat', () => {
  const thief = [archer(0, 0, { me: true, alive: false, hats: [], hat: HAT_INDEX.chicken }), archer(1, 1, { hats: [hat(1), hat(0, HAT_INDEX.chicken)] })];
  const card = defeatCard(view({ archers: thief }), { i: 0, by: 1, how: 'arrow', n: 4 });
  assert.deepEqual([card.title, card.text, card.lost], ['Tom got you', 'Tom is wearing your Live Chicken', '4 hats lost']);
  assert.equal(defeatCard(view({ archers: me({ alive: false, hat: HAT_INDEX.pot, hats: [] }) }), { i: 0, by: -1, how: 'fall', n: 1 }).text, 'Your Cooking Pot is lying around');
});

test('hints: one at a time, danger first, gone after twice', () => {
  const done = {}, hints = createHints(done), all = Object.fromEntries(HINTS.map((h) => [h.id, false]));
  for (const h of HINTS) assert.ok((h.touch ?? h.text).split(' ').length <= 5 && h.text.replace(':', '').split(' ').length <= 5, h.text);
  assert.equal(hints.step({ ...all, shoot: true }, {}, 1000), 'shoot');
  assert.equal(hints.step({ ...all, shoot: true, roll: true }, {}, 1500), 'roll', 'an arrow interrupts');
  assert.equal(hints.step({ ...all, shoot: true, roll: true }, { roll: true }, 1700), null, 'obeyed: gone');
  assert.equal(done.roll, 1);
  assert.equal(hints.step({ ...all, shoot: true }, {}, 3000), 'shoot');
  hints.step({ ...all }, { shoot: true }, 3200);
  hints.step({ ...all }, { shoot: true }, 30000);
  assert.equal(done.shoot, 2);
  assert.equal(hints.step({ ...all, shoot: true }, {}, 60000), null, 'done twice: never again');
  assert.equal(hints.step({ ...all, grab: true }, {}, 61000), 'grab');
  assert.equal(hints.step({ ...all, grab: true }, {}, 71000), null, 'nobody is nagged for longer than nine seconds');
});

test('an arrow that comes close is seen, one that flies away is not', () => {
  const near = { i: 1, x: 40, y: 1, z: 22.6, vx: -100, vy: 0, vz: 0, landed: false };
  assert.equal(arrowComing(view({ arrows: [near] })), true);
  assert.equal(arrowComing(view({ arrows: [{ ...near, vx: 100 }] })), false);
  assert.equal(arrowComing(view({ arrows: [{ ...near, z: 26 }] })), false);
  assert.equal(arrowComing(view({ arrows: [{ ...near, i: 2 }] })), false, 'a mate');
});

test('the best game for a number of people', () => {
  assert.deepEqual([1, 2, 3, 5, 6, 8].map(bestMode), ['heist', 'showdown', 'festival', 'festival', 'heist', 'heist']);
  for (let n = 1; n < 9; n++) assert.ok(crowdNote(n));
});

test('losers want their hat back, winners defend', () => {
  const result = { win: 1, rows: [{ id: 'a', slot: 0, team: 0 }, { id: 'b', slot: 1, team: 1 }] };
  assert.deepEqual([rematchLabel(result, 'a').text, rematchLabel(result, 'b').text, rematchLabel({ ...result, win: -1 }, 'a').text], ['Win my hat back', 'Defend my hats', 'Once more']);
  assert.equal(rematchLabel({ win: 2, rows: [{ id: 'c', slot: 2, team: null }] }, 'c').kind, 'defend');
});

test('sounds: a decision for every event, every file and every library name exists', () => {
  const source = readFileSync(resolve(import.meta.dirname, '../src/ui/sound.js'), 'utf8'), names = Object.values(soundNames()).flat(), files = new Set(readdirSync(resolve(import.meta.dirname, '../art/export/audio')));
  for (const name in EVENTS) assert.ok(source.includes(`case '${name}'`) || SILENT[name], 'no sound and no reason: ' + name);
  for (const [name, s] of Object.entries(SOUNDS)) {
    for (const url of [s.url ?? []].flat()) assert.ok(files.has(url.split('/').pop()), name + ' needs ' + url);
    if (s.use) assert.ok(names.includes(s.use), name + ' uses unknown ' + s.use);
    assert.ok(s.url || s.use || s.layers?.length, name);
  }
  for (const name of LIBRARY) assert.ok(names.includes(name), name);
  for (const [, name] of source.matchAll(/play\('(\w+)'(?! \+)/g)) assert.ok(name in SOUNDS || LIBRARY.includes(name), 'played but not defined: ' + name);
  for (const h of HEROES) assert.ok('cast_' + h.ult.id in SOUNDS, 'no sting for ' + h.ult.name);
  for (const h of HATS) assert.ok('hat_' + h.sound in SOUNDS, 'no voice for ' + h.name);
  for (const kind of 'gust boom pop dragon rift snowball bolt sunbeam magnet falcon feathers monkey puff'.split(' ')) assert.ok('blast_' + kind in SOUNDS, 'no sound for blast ' + kind);
  assert.ok(existsSync(resolve(import.meta.dirname, '../art/export/audio/battle.mp3')));
});

test('real matches in a room: whoever plays or watches always reads a sentence, and nothing throws', async () => {
  for (const [mode, seconds] of [['heist', 24], ['showdown', 30], ['festival', 24]]) {
    const { all, play } = await openRoom({ seats: 2 }), said = new Set(), silent = [];
    await play(1500);
    await Promise.all([all[0].client.net.act('option', { key: 'mode', value: mode }), play(300)]);
    await Promise.all([all[0].client.net.act('start'), play(4500)]);
    assert.equal(all[1].view.mode, mode, 'the match has started');
    let frames = 0;
    for (const p of all)
      p.watch = (v) => {
        frames++;
        const s = sentence(v);
        for (const e of v.events) feedLine(e, v);
        phaseBanner(v), ranking(v), boardRows(v), arrowComing(v);
        if (s) said.add(s.id), assert.ok(s.text.length <= 46 && !/undefined|NaN|null/.test(s.text), s.text);
        else if (v.ready && v.me && (v.me.alive || v.me.out)) silent.push(v.status);
      };
    await play(4000);
    if (mode === 'heist') {
      // Somebody who stands still says "Get some hats". Give him three of the rivals' hats on the host: the way home has to appear on his own page.
      const w = all[0].client.net.state.w, a = w.archers[all[0].view.me.i], o = w.archers.find((x) => x.team !== a.team).slot;
      for (let k = 0; k < 3; k++) w.made++, a.hats.push({ id: w.nextHat++, k: 1, o });
      await play(700);
      assert.ok(said.has('home') || said.has('bank'), 'three stolen hats and no way home: ' + [...said]);
    }
    await play(seconds * 1000);
    assert.ok(frames > 1000, 'frames were looked at: ' + frames);
    assert.deepEqual(silent.slice(0, 1), [], mode + ' left somebody without a sentence');
    assert.ok(said.size >= 2, mode + ' only ever said ' + [...said]);
  }
});
