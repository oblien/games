// The contract every package relies on: tables fit together, packed formats survive the trip and stay inside the network budget.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { library } from '../../../shared/build.mjs';
import { ABILITIES, BUTTONS, SOURCES, sourceCode, sourceName } from '../src/data/abilities.js';
import { ARENAS } from '../src/data/arenas.js';
import { AWARDS } from '../src/data/awards.js';
import { BOONS } from '../src/data/boons.js';
import { CLASSES, CLASS_IDS } from '../src/data/classes.js';
import { COMBOS, MARKS } from '../src/data/marks.js';
import { ROUND } from '../src/data/rules.js';
import { fighters, lobbyDef, teamSize } from '../src/lobby.js';
import { ACTS, bits, EVENTS, emptyFrame, has, packEvent, packInput, packPress, packSnapshot, readEvent, readInput, readPress, readSnapshot, STATUS, STAT_KEYS } from '../src/protocol.js';
import { collide, fireRadius, inside, sight } from '../src/sim/arena.js';
import { driveLength, makeDrive, stepBody } from '../src/sim/body.js';

const root = join(import.meta.dirname, '..');

test('every class has six buttons, a mark and five combo names', () => {
  for (const id of CLASS_IDS) {
    for (const b of BUTTONS) assert.ok(ABILITIES[id + '.' + b], id + '.' + b);
    assert.equal(MARKS[CLASSES[id].mark].cls, id);
  }
  const names = Object.values(COMBOS).flatMap((row) => CLASS_IDS.map((c) => row[c]));
  assert.equal(new Set(names).size, 25);
  for (const a of AWARDS) assert.ok(STAT_KEYS.includes(a.stat), a.id);
});
test('every icon exists in the captured set', () => {
  const icons = library('claudecraft-arena/assets/ui/icons');
  for (const x of [...Object.values(ABILITIES), ...BOONS, ...AWARDS]) assert.ok(existsSync(join(icons, x.icon + '.webp')), x.icon);
});
test('attack numbers survive the wire', () => {
  for (const what of [...Object.keys(ABILITIES), ...CLASS_IDS.map((c) => c + '.strike'), ...SOURCES]) assert.equal(sourceName(sourceCode(what)), what);
});
test('snapshot: 12 bodies and 31 things fit, values stay close, damaged text is refused', () => {
  const units = emptyFrame().units.map((u, i) => ({ ...u, form: 'fighter', x: i * 5.13 - 29, z: 47 - i * 8.01, yaw: i / 2 - 3, hp: 0.001 + i / 12, shield: 0.25, hype: i * 9, act: ACTS[i], actT: i * 0.2, status: bits(['ult', 'crown']), mark: 'judged', markT: 5.9, markBy: 11, target: i, cd: { mark: 6.9, smash: 1, big: 18, dash: 0, hush: 12, break: 30 } }));
  const things = Array.from({ length: 31 }, (_, id) => ({ id, kind: 'egg', x: id, z: -id, y: 0.2, yaw: 1, state: 3, team: 2 }));
  const text = packSnapshot({ clock: 61.4, fire: 22.5, dampen: 0.4, heat: 0.7, units, things }), back = readSnapshot(text);
  assert.ok(text.length < 640, 'full room: ' + text.length + ' characters');
  assert.ok(packSnapshot({ clock: 1, fire: 99, dampen: 0, heat: 0, units: units.slice(0, 8), things: things.slice(0, 8) }).length < 290);
  back.units.forEach((u, i) => {
    assert.ok(Math.abs(u.x - units[i].x) < 0.011 && Math.abs(u.z - units[i].z) < 0.011 && u.act === units[i].act && u.mark === 'judged' && u.cd.break === 30);
    assert.ok(u.hp > 0 && has(u, 'crown') && !has(u, 'stun'));
  });
  assert.equal(readSnapshot('###'), null);
});
test('events survive the trip and unknown ones are dropped', () => {
  for (const name of Object.keys(EVENTS)) assert.equal(readEvent(JSON.parse(JSON.stringify(packEvent(name, {})))).name, name);
  const hit = readEvent(packEvent('hit', { by: 0, to: 7, what: 'spikes', amount: 119.6, how: 'heavy' }));
  assert.deepEqual(hit, { name: 'hit', by: 0, to: 7, what: 'spikes', amount: 120, how: 'heavy' });
  assert.equal(readEvent([999]), null);
  assert.equal(readEvent('x'), null);
});
test('input from outside is never trusted', () => {
  const good = packInput({ x: 0.6, z: 0.8, yaw: 1, strike: true, flex: false, target: 4, px: 3, pz: -9 });
  assert.ok(JSON.stringify(good).length < 60);
  assert.equal(readInput(good).target, 4);
  const wild = readInput([1e9, 1e9, 1e9, 99, 7, 1e9, -1e9]);
  assert.ok(Math.hypot(wild.x, wild.z) <= 1.0001 && wild.target === null && wild.px <= 36 && wild.pz >= -50);
  for (const bad of [null, 'x', [], [1, 2], [NaN, 0, 0, 0, 0, 0, 0], [0, 0, '1', 0, 0, 0, 0], {}]) assert.equal(readInput(bad), undefined);
  assert.equal(readPress([9, 0, 0, 0, 0, 0]), null);
  assert.equal(readPress(packPress('hush', 100, 3, 0, 0, 1)).button, 'hush');
});
test('nobody is left out of a team and rooms fill up with bots', () => {
  const opts = { mode: 'arena', size: 0, bots: 'gladiator' };
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8].map((n) => teamSize(opts, n)), [2, 2, 2, 2, 3, 3, 4, 4]);
  assert.equal(teamSize({ ...opts, size: 1 }, 5), 3);
  assert.equal(fighters({ ...opts, mode: 'ring' }, 2), 5);
  assert.equal(lobbyDef.teams({ mode: 'ring' }), null);
});
test('bodies stay on the floor, stop at pillars, and walls report what was hit', () => {
  for (const arena of Object.keys(ARENAS)) {
    const b = { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, radius: 0.5, drive: null };
    for (let i = 0; i < 3000; i++) {
      stepBody(arena, b, { x: Math.sin(i / 90), z: Math.cos(i / 170), yaw: 0 }, 7.6, 1 / 30);
      assert.ok(inside(b.x, b.z, 0.45), arena + ' left the floor');
      for (const s of ARENAS[arena].solids) assert.ok(Math.hypot(b.x - s.x, b.z - s.z) > s.r + 0.4);
    }
  }
  const p = { x: -12.5, z: -10.6 }, v = { x: 0, z: -12 };
  const hit = collide('tusk', p, v, 0.5);
  assert.equal(hit.kind, 'pillar');
  assert.ok(hit.speed > 11 && v.z === 0);
  assert.equal(sight('tusk', -12.5, -20, -12.5, -8), false);
  assert.equal(sight('tusk', 0, -10, 0, 10), true);
});
test('a push covers the promised distance', () => {
  const b = { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0, radius: 0.5, drive: makeDrive('knock', 1, 0, 6, 0.5, { hop: 0.8 }) };
  assert.ok(Math.abs(driveLength(b.drive) - 6) < 1e-9);
  for (let i = 0; i < 30; i++) stepBody('lion', b, { x: 0, z: 0, yaw: null }, 7, 1 / 30);
  assert.ok(Math.abs(b.x - 6) < 0.6, 'flew ' + b.x);
});
test('the fire closes on time', () => {
  assert.equal(fireRadius(10), 99);
  assert.ok(Math.abs(fireRadius(ROUND.burnToRing) - ROUND.burnRing) < 1e-9);
  assert.equal(fireRadius(ROUND.burnEnd), 0);
  let last = 99;
  for (let t = 0; t < 130; t += 0.5) {
    assert.ok(fireRadius(t) <= last);
    last = fireRadius(t);
  }
});
test('no names of other games in anything we ship', () => {
  const banned = /world of|warcraft|blizzard|\bhorde\b|\balliance\b|polymorph|hearthstone|frostbolt|storm spirit|shadowstep|kidney shot/i;
  for (const file of readdirSync(join(root, 'src'), { recursive: true }).filter((f) => f.endsWith('.js') && !f.startsWith('dev'))) {
    const code = readFileSync(join(root, 'src', file), 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
    assert.ok(!banned.test(code), file + ': ' + (banned.exec(code) ?? [])[0]);
  }
});
