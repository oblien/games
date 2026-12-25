// Every event is heard or silent on purpose, every name exists. node --test test/sound.test.mjs
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { soundNames } from '/home/games/online/shared/audio.js';
import { ABILITIES, SOURCES } from '/home/games/online/games/claudecraft-arena/src/data/abilities.js';
import { CLASS_IDS } from '/home/games/online/games/claudecraft-arena/src/data/classes.js';
import { MARK_IDS } from '/home/games/online/games/claudecraft-arena/src/data/marks.js';
import { emptyFrame, EVENTS, packEvent, readEvent } from '/home/games/online/games/claudecraft-arena/src/protocol.js';
import { MUSIC } from '/home/games/online/games/claudecraft-arena/src/sound/bank.js';
import LEVELS from '/home/games/online/games/claudecraft-arena/src/sound/levels.js';
import { allNames, cues, LOOPS, MUSIC_FOR, SILENT, STEPS, SYNTH } from '/home/games/online/games/claudecraft-arena/src/sound/map.js';

const read = (name) => JSON.parse(readFileSync(new URL('../art/export/sound/' + name, import.meta.url))), sfx = read('sfx.json'), loops = read('loops.json');
const library = new Set(Object.values(soundNames()).flat().concat(Object.keys(soundNames())).map((n) => String(n).toLowerCase()));
const frame = emptyFrame();
frame.units.forEach((u, i) => i < 10 && Object.assign(u, { on: true, slot: i, cls: CLASS_IDS[i % 5], team: i % 2, form: 'fighter' }));
frame.me = frame.watch = frame.units[0];
frame.target = frame.units[1];
frame.screen = 'play';
const known = (name) => name in sfx || name in loops || library.has(name.toLowerCase());
/** Every combination of the words an event can carry. */
function* variants(name) {
  const fields = Object.entries(EVENTS[name]), words = fields.filter(([key, type]) => type.values || key === 'what' || key === 'on' || key === 'ok');
  const options = words.map(([key, type]) => type.values ?? (key === 'what' ? [...Object.keys(ABILITIES), ...CLASS_IDS.map((c) => c + '.strike'), ...SOURCES] : [0, 1]));
  const walk = function* (i, data) {
    if (i === words.length) return yield data;
    for (const value of options[i]) yield* walk(i + 1, { ...data, [words[i][0]]: value });
  };
  for (const data of walk(0, {}))
    for (const [by, to] of [[0, 1], [1, 0], [2, 3], [3, 2], [4, 9]]) yield { by, to, owner: by, from: to, help: 2, slot: by, x: 1, z: 2, r: 4, yaw: 0, ms: 600, amount: 120, vx: 3, vz: 3, winner: 0, n: 1, team: 0, id: 1, angle: 1, ...data };
}

test('every event is heard, or silent on purpose', () => {
  const quiet = [];
  for (const name of Object.keys(EVENTS)) {
    let heard = 0, all = 0;
    for (const data of variants(name)) {
      const e = { ...readEvent(packEvent(name, data)), at: 0 }, list = cues(e, frame, () => 0);
      all++;
      if (list.length) heard++;
      for (const c of list) {
        assert.ok(known(c.s), `${name}: unknown sound ${c.s}`);
        assert.ok(Number.isFinite(c.v) && Number.isFinite(c.r) && c.r > 0 && c.d >= 0, name + ' ' + c.s);
      }
    }
    if (!heard) quiet.push(name);
    else if (name !== 'zone' && name !== 'boom' && name !== 'castEnd' && name !== 'hit') assert.ok(heard > all * 0.5, `${name}: only ${heard} of ${all} variants make a noise`);
  }
  assert.deepEqual(quiet.filter((n) => !SILENT[n]), []);
});

test('all buttons, blows and marks of all classes are heard', () => {
  for (const id of [...Object.keys(ABILITIES), ...CLASS_IDS.map((c) => c + '.strike')]) {
    const [cls, button] = id.split('.'), by = CLASS_IDS.indexOf(cls);
    if (button !== 'big') assert.ok(cues({ name: 'use', by, to: 6, what: id }, frame).length, id + ' use');
    if (button === 'strike' || ABILITIES[id].damage > 0) assert.ok(cues({ name: 'hit', by, to: 6, what: id, amount: 50, how: 'plain' }, frame).length, id + ' hit');
  }
  for (const mark of MARK_IDS) if (mark !== 'none') for (const name of ['mark', 'pop']) assert.ok(cues({ name, by: 0, to: 1, mark, owner: 0, how: 'own' }, frame).length, name + ' ' + mark);
  // A Big One of my target warns me, one of my friends does not.
  assert.ok(cues({ name: 'cast', by: 1, to: 0, what: 'shaman.big', ms: 1400 }, frame).some((c) => c.s === 'varsel_kort'));
  assert.ok(!cues({ name: 'cast', by: 2, to: 1, what: 'rogue.big', ms: 1000 }, frame).some((c) => c.s === 'varsel_kort'));
});

test('names, loops and music exist as files', () => {
  for (const name of allNames()) assert.ok(name in sfx || name in loops, name + ' is not in the pack');
  for (const name of SYNTH) assert.ok(library.has(name.toLowerCase()), name + ' is not in the synth library');
  for (const name of Object.keys(LEVELS)) assert.ok(name in sfx || name in loops, 'level for unknown sound ' + name);
  for (const list of Object.values(LOOPS)) for (const name of typeof list === 'string' ? [list] : Object.values(list)) if (name) assert.ok(name in loops, name);
  for (const pair of Object.values(STEPS)) for (const name of pair) assert.ok(name in sfx, name);
  for (const name of [...Object.keys(MUSIC), ...Object.values(MUSIC_FOR)]) assert.ok(statSync(new URL(`../art/export/sound/${name}.mp3`, import.meta.url)).size > 20000, name);
  const size = statSync(new URL('../art/export/sound/sfx.bin', import.meta.url)).size;
  for (const [name, takes] of Object.entries(sfx)) for (const [offset, bytes, seconds] of takes) assert.ok(offset + bytes <= size && bytes > 200 && seconds > 0.02, name);
});

test('a scripted match runs through the real mixer: every event starts a sound, loops begin and end', async () => {
  const { installAudio } = await import('/home/games/online/games/claudecraft-arena/test/helpers/fake-audio.mjs'), device = installAudio();
  const { createSound } = await import('/home/games/online/games/claudecraft-arena/src/sound/index.js'), { createMockSession } = await import('/home/games/online/games/claudecraft-arena/src/dev/mock.js');
  const file = (name) => readFileSync(new URL("file:///home/games/online/games/claudecraft-arena/art/export/" + name));
  const assets = { bytes: async (name) => new Uint8Array(file(name)), json: async (name) => JSON.parse(file(name)) };
  const session = createMockSession({}), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const ctx = { assets, session, settings: { music: 1, effects: 1 }, engine: { camera: { position: { x: 0, y: 6, z: -12 } } }, parts: { fx: { rig: { yaw: 0.3 } }, fighters: {} } }, sound = createSound(ctx);
  const errors = [], { audio, bank, loops } = sound.debug;
  session.onEvent((e, f) => {
    try {
      sound.onEvent(e, f);
    } catch (error) {
      errors.push(e.name + ': ' + error.message);
    }
  });
  await sound.preload();
  await audio.unlock();
  await bank.prepare(bank.names());
  session.demo.calm();
  const step = (n) => {
    for (let i = 0; i < n; i++) session.update(1 / 60), sound.update(session.frame, 1 / 60);
  };
  step(30);
  const silent = [];
  for (const name of Object.keys(EVENTS)) {
    await wait(130); // the mixer has a limited number of voices
    const before = device.log.length;
    session.demo.fire(name, { by: 0, to: 1, what: 'warrior.strike', amount: 120, ms: 400, x: 1, z: 1, vx: 6, vz: 3, on: 1, ok: 1, mark: 'cracked', owner: 2, r: 3 });
    step(2);
    await wait(1);
    if (device.log.length === before) silent.push(name);
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(silent.filter((n) => !SILENT[n] && !['castEnd', 'boom'].includes(n)), []); // the end of a spin and the landing of a strike have no sound of their own
  // A cast hums while it lasts.
  session.demo.play('mage.big');
  step(20);
  await wait(5);
  assert.ok([...loops.values()].some((l) => l.name === 'kast_forheks'), 'casting hums: ' + [...loops.values()].map((l) => l.name));
  step(130);
  assert.ok(![...loops.values()].some((l) => l.name === 'kast_forheks'), 'and stops');
  // Both tapes of the music run, the drums wait for a serious moment.
  await wait(20);
  step(2);
  assert.equal(sound.debug.music.name, 'kamp1');
  assert.ok(sound.debug.music.drums.volume < 0.01);
  session.frame.me.hp = 0.1;
  step(3);
  assert.ok(sound.debug.music.drums.volume > 0.5, 'drums');
  session.demo.screen('results');
  step(3);
  assert.ok(['seier', 'tap'].includes(sound.debug.music.name));
  sound.dispose();
  device.restore();
});
