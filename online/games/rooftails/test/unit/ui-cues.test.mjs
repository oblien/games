// Sounds: complete against EVENTS, playable names, hearing distances.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aliases, library, renderRecipe } from '../../../../shared/audio-library.js';
import { CLASSES, KINDS, TAUNTS } from '../../src/core/tables.js';
import { MOVER } from '../../src/core/space.js';
import { EVENTS, HITS } from '../../src/core/wire.js';
import { cuesFor, musicLevel, stepHear, stepRate } from '../../src/audio/cues.js';
import { createSound } from '../../src/audio/index.js';
import { AMBIENCE, RECIPES } from '../../src/audio/recipes.js';

const at = [1, 0, 2], hit = (n) => HITS.indexOf(n);
const me = { seat: 0, mover: 3, kind: 5, role: 'hider', x: 0, y: 0, z: 0 };
const ctx = { me, kindOf: (id) => (id >= MOVER ? 7 : id < 0 ? -1 : 4) };
/** One example per event. A new event without an example fails the first test. */
const EXAMPLES = {
  shot: { s: 1, q: 4, b: 0, from: at, to: [[3, 1, 2]], hits: [hit('prop')], target: 4, back: 1, soak: 0, c: 1 }, verdict: { q: 4, hits: [hit('hider')], to: [[3, 1, 2]], target: MOVER + 2, back: 0, soak: 25 },
  poof: { m: 2, at, from: -1, to: 6 }, settle: { m: 2, at }, burst: { s: 1, m: 2, at, kind: 3 }, bolt: { m: 2, at }, caught: { s: 1, by: 0, kind: 4, at, left: 2, assist: -1 }, soaked: { s: 1, at }, stomp: { s: 1, at, id: 1, when: 0, reach: 5 }, late: { m: 2 },
  haunt: { p: 4, how: 'twitch', n: 0, to: [1, 0, 2, 0] }, taunt: { at, n: 3, auto: 0, m: 2 }, swat: { s: 1, target: 4, from: at, to: [2, 0, 2, 1], hit: 2 }, hairball: { s: 1, m: 2, at, yaw: 0, who: [0] }, gadget: { s: 1, kind: 0, id: 1, at, until: 0 }, trip: { item: 1, s: 1, at }, decoyhit: { m: 2, at, by: 1 },
  say: { s: 1, n: 0, side: 'patrol' }, phase: { name: 'hunt' }, world: { id: 'dark', seconds: 8 }, tail: { s: 1, bell: 0 }, ring: { s: 1, p: 0.5 }, escape: { s: 1, at }, over: { winner: 'hiders' },
  'you.hit': { dry: 0.5, by: 1 }, 'you.near': {}, 'you.nerve': { n: 2, why: 'near' }, 'you.decoy': { m: 5 }, 'you.hat': {}, 'you.no': { action: 'become', why: 'far' },
};
const known = new Set([...Object.values(library).flatMap(Object.keys), ...Object.keys(aliases), ...Object.keys(RECIPES)]);

test('every event has a sound and every sound exists', () => {
  for (const type of Object.keys(EVENTS)) {
    assert.ok(EXAMPLES[type], 'no example for ' + type);
    const cues = cuesFor({ type, ...EXAMPLES[type] }, ctx);
    assert.ok(cues.length > 0, type + ' is silent');
    for (const c of cues) assert.ok(known.has(c.name), type + ' plays unknown ' + c.name);
  }
  for (const name of ['role', 'hide', 'hunt', 'tail', 'reveal', 'score', 'podium', 'lobby']) for (const c of cuesFor({ type: 'phase', name }, ctx)) assert.ok(known.has(c.name), name + ' plays unknown ' + c.name);
  for (const how of ['twitch', 'hop', 'whistle']) assert.ok(cuesFor({ type: 'haunt', p: 4, how, n: 3, to: at }, ctx).length > 1);
  for (const name of Object.values(AMBIENCE)) assert.ok(known.has(name), name);
});
test('all furniture has a knock and a scuff, all eight taunts exist', () => {
  for (const k of KINDS) for (const what of ['knock_', 'scuff_']) assert.ok(RECIPES[what + k.sound], what + k.sound);
  TAUNTS.forEach((t, i) => assert.ok(RECIPES['taunt' + i], t.id));
});
test('your own shot never tells whether it was a cat before the host has answered', () => {
  const first = cuesFor({ type: 'shot', ...EXAMPLES.shot, s: 0, sure: 0, back: 0, hits: [hit('hider')], target: MOVER + 2 }, ctx).map((c) => c.name);
  assert.ok(first.includes('thwip_drizzler') && first.some((n) => n.startsWith('knock_')) && !first.some((n) => n.startsWith('meow') || n === 'burp' || n === 'hitMark'));
  const answer = cuesFor({ type: 'verdict', ...EXAMPLES.verdict }, ctx).map((c) => c.name);
  assert.ok(answer.some((n) => n.startsWith('meow')) && answer.includes('hitMark'));
  assert.ok(cuesFor({ type: 'verdict', ...EXAMPLES.verdict, hits: [hit('prop')], back: 1 }, ctx).some((c) => c.name === 'burp'));
});
test('taunts are heard as far as the tables say', () => {
  TAUNTS.forEach((t, n) => assert.equal(cuesFor({ type: 'taunt', at, n, auto: 0, m: 2 }, ctx)[0].far, t.hear));
  assert.equal(cuesFor({ type: 'taunt', at, n: 0, auto: 1, m: 2 }, ctx)[0].far, 22);
});
test('steps: standing is silent, walking is half as far as running', () => {
  for (const [cls, c] of Object.entries(CLASSES)) {
    const kind = KINDS.find((k) => k.cls === cls).index;
    assert.equal(stepHear('cat', kind, 0), 0);
    assert.equal(stepRate('cat', kind, 0), 0);
    assert.equal(stepHear('cat', kind, c.run), c.hear);
    assert.equal(stepHear('cat', kind, c.walk * 0.9), c.hear / 2);
    assert.ok(stepRate('cat', kind, c.run) > stepRate('cat', kind, c.walk * 0.6));
  }
  assert.equal(stepHear('ghost', -1, 8), 0);
  assert.equal(stepHear('patrol', -1, 6.7), 9);
});
test('the song follows the round', () => {
  const m = (phase, left = 60, total = 120) => musicLevel({ phase, left, total }, me);
  assert.deepEqual([m('lobby'), m('hide'), m('tail'), m('podium')], [0.15, 0.3, 0.95, 0.3]);
  assert.ok(m('hunt', 120) >= 0.45 && m('hunt', 1) <= 0.7 && m('hunt', 1) > m('hunt', 120));
});

function fakeAudio() {
  const log = [], handle = { stop() {}, set() {}, fade() {} };
  return { log, play: (name, o = {}) => (log.push({ name, ...o }), handle), listener() {}, volume() {}, space() {}, muffle() {}, preload() {}, enabled() {}, dispose() {}, music: { play() {}, intensity() {} } };
}
const frame = (more = {}) => ({ dt: 0.05, clock: 1, time: 1000, round: { props: [{ kind: 4, x: 1, y: 0, z: 1 }], space: null }, match: { phase: 'hunt', world: 'a', left: 60, total: 120 }, me: { ...me, locked: false, tank: 0, reload: 1, nerve: 0, energy: 0, watched: 0, danger: 0, gliding: false }, actors: [], movers: [], moved: new Map(), drips: new Map(), crew: new Map(), seats: [], events: [], camera: { x: 0, y: 1, z: 2, yaw: 0 }, ...more });
test('locked furniture is silent, running furniture is heard only within its range', () => {
  const run = (mover) => {
    const audio = fakeAudio(), sound = createSound({ worlds: { a: { theme: {} } }, audio });
    for (let i = 0; i < 60; i++) sound.update(frame({ clock: 1 + i * 0.05, movers: [{ id: 9, kind: 4, color: 0, x: 0, y: 0, z: 0, yaw: 0, act: 'run', speed: 5, me: false, ...mover }] }));
    return audio.log.filter((l) => l.name === 'paw' || l.name === 'heavyPaw').length;
  };
  assert.ok(run({}) > 5);
  assert.equal(run({ act: 'still', speed: 0 }), 0);
  assert.equal(run({ x: 40 }), 0);
});
test('recipes render: not silent, not clipped, taunts about as long as the tables say', () => {
  const names = Object.keys(RECIPES).filter((n) => !RECIPES[n].loop);
  for (const name of names) {
    const { peak, seconds } = measure(name);
    assert.ok(peak > 0.02, name + ' is silent: ' + peak);
    assert.ok(peak <= 1.0001, name + ' clips: ' + peak);
    const i = /^taunt(\d)$/.exec(name)?.[1];
    if (i) assert.ok(Math.abs(seconds - TAUNTS[i].seconds) < Math.max(0.5, TAUNTS[i].seconds * 0.35), name + ' lasts ' + seconds.toFixed(2) + ' s, table says ' + TAUNTS[i].seconds);
  }
});
function measure(name) {
  const { channels, sampleRate } = renderRecipe(RECIPES[name], { sampleRate: 22050 });
  let peak = 0, last = 0;
  for (const ch of channels) for (let i = 0; i < ch.length; i++) {
    const v = Math.abs(ch[i]);
    if (v > peak) peak = v;
    if (v > 0.012) last = Math.max(last, i);
  }
  return { peak, seconds: last / sampleRate };
}
