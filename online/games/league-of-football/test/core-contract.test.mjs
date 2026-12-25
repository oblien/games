// The contract between the packages. If one of these fails, somebody else's code is about to break. Owner: core.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ACTS, EVENTS, FLIGHTS, PHASES, STATUSES, ZONES, decodeSnapshot, encodeSnapshot, packInput, readInput, readPress } from '../src/protocol.js';
import { bodies, createWorld, fillTeams, results, snapshotOf, startMatch, step } from '../src/sim/index.js';
import { HEROES, KEEPER, readyHeroes } from '../src/data/heroes.js';
import { BOOSTS, readyBoosts } from '../src/data/boosts.js';
import { lobbyDef } from '../src/data/modes.js';
import { stepBall } from '../src/sim/ball.js';
import { createPoser, parseClips } from '../src/view/heroes/clips.js';

const match = (o = {}) => { const w = createWorld({ seed: 7, perTeam: 3, ...o }); fillTeams(w); startMatch(w, { first: true }); return w; };

test('ids stay in their bit widths', () => {
  assert.ok(ACTS.length <= 32 && STATUSES.length <= 8 && FLIGHTS.length <= 8 && ZONES.length <= 16 && PHASES.length <= 16);
});
test('a full bot match ends with a winner, only known events, small snapshots and no invalid numbers', () => {
  const w = match({ half: 60 }), names = new Set(EVENTS);
  let end = null, most = 0;
  for (let i = 0; i < 60 * 60 * 10 && !end; i++) {
    end = step(w, 1 / 60);
    for (const [name, data] of w.events.splice(0)) { assert.ok(names.has(name), 'unknown event ' + name); assert.ok(JSON.stringify(data).length < 600, name); }
    if (i % 60 === 0) { const text = encodeSnapshot(snapshotOf(w)), back = decodeSnapshot(text); most = Math.max(most, text.length); bodies(w).forEach((b) => { const v = back.b[b.slot]; assert.ok(Math.hypot(v.x - b.x, v.z - b.z) < 0.05, 'position survives'); }); }
  }
  assert.equal(end, 'end');
  assert.notEqual(w.score[0], w.score[1]);
  assert.ok(most < 700, 'snapshot ' + most);
  const r = results(w);
  assert.equal(r.awards.length, bodies(w).length - 1, 'everybody but the MVP gets one award');
  assert.ok(JSON.stringify(r).length < 5000);
});
test('the same seed plays the same match', () => {
  const run = () => { const w = match(); for (let i = 0; i < 1800; i++) { step(w, 1 / 60); w.events.length = 0; } return encodeSnapshot(snapshotOf(w)); };
  assert.equal(run(), run());
});
test('nothing a guest sends can break the host', () => {
  for (const bad of [null, 5, 'x', {}, { m: 1 }, { m: [NaN, 1e9], f: 'a', a: {} }]) { const i = readInput(bad); if (i) assert.ok(Math.hypot(i.x, i.z) <= 1.001 && Number.isFinite(i.aim)); }
  const w = match();
  for (let i = 0; i < 600; i++) step(w, 1 / 60);
  for (const name of ['kick', 'pass', 'tackle', 'hop', 'skill', 'ult', 'call', 'mash', 'emote', 'nonsense']) for (const bad of [null, 3, { p: Infinity, a: NaN, to: 99, h: -5, d: 'x', id: 1e9 }]) { const d = readPress(name, bad); if (d) for (const v of Object.values(d)) assert.ok(v === null || typeof v === 'boolean' || Number.isFinite(v), name); }
  const i = readInput(packInput({ x: 0.6, z: -0.8, sprint: true, load: false, aim: 1 }));
  assert.ok(Math.abs(i.x - 0.6) < 0.02 && i.sprint && !i.load && Math.abs(i.aim - 1) < 0.03);
});
test('host and client fly the same ball', () => {
  const env = { arena: 'colosseum', gravity: 1, goalW: 6.4, goalH: 2.45, goalX: 0, wind: [0, 0], zones: [], time: 0 }, a = { x: 0, y: 0.22, z: 0, vx: 7, vy: 5, vz: -24, spin: 3, r: 0.22, flight: 0 }, b = { ...a };
  for (let i = 0; i < 60; i++) stepBall(a, 1 / 60, env);
  for (let i = 0; i < 30; i++) stepBall(b, 1 / 30, env);
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 0.35, 'step size does not matter much');
});
test('every ready hero and card is complete', () => {
  for (const id of [...readyHeroes().map((h) => HEROES[h]), KEEPER]) assert.ok(id.skill.cooldown > 0 && id.ult.windup > 0 && id.skill.text && id.ult.text, id.id);
  assert.ok(readyBoosts().length >= 4 && readyBoosts(true).length >= 1);
  for (const b of Object.values(BOOSTS)) assert.ok(b.mods || b.rule, b.id);
  const def = lobbyDef();
  assert.ok(def.picks.length >= 3 && def.options.every((o) => o.key && o.label));
});
test('baked clips fit the skeleton and stay normalised', () => {
  const dir = new URL('../art/export/heroes/', import.meta.url), file = readFileSync(new URL('clips.bin', dir)), bank = parseClips(JSON.parse(readFileSync(new URL('clips.json', dir))), file.buffer.slice(file.byteOffset, file.byteOffset + file.length));
  const bones = bank.joints.map((name) => ({ name, position: { set() {} }, quaternion: { set(x, y, z, w) { this.n = Math.hypot(x, y, z, w); } } })), p = createPoser(bones, bank, 'kira');
  for (const name of Object.keys(p.clips)) { p.start(); p.add('idle', 0.1); p.add(name, 0.2, 0.5); p.apply(); assert.ok(bones.every((b) => Math.abs(b.quaternion.n - 1) < 1e-3), name); }
});
