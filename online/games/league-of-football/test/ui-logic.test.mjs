// The big button, load and gold zone, pass / lob / call, automatic aim, coach line and the order of the first prompts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { LOB_HOLD, PROMPTS, bigMeaning, coachKey, createPrompts, createThumbs, dragShot, isPerfect, lateOffer, names, passMeaning, pointDistance, shotPower, shotWindow, smartAim, stickShot, volleyBall } from '../src/ui/logic.js';
import { TEXT, fill } from '../src/data/strings.js';
import { PLAY } from '../src/data/tuning.js';
import { STATUS } from '../src/protocol.js';
import { staticMods } from '../src/sim/body.js';

const me = (o = {}) => ({ slot: 0, team: 0, keeper: false, hero: 'kira', x: 0, y: 0, z: 0, yaw: Math.PI, status: 0, ...o });
const ball = (o = {}) => ({ id: 1, x: 0, y: 0.2, z: 0, vx: 0, vy: 0, vz: 0, owner: -1, charge: 0, fuse: 0, fake: false, ...o });
const frame = (o = {}) => { const b = o.ball === undefined ? ball() : o.ball; return { phase: 'play', replay: false, arena: 'colosseum', team: 0, goalX: 0, goalW: 8, goalH: 2.6, situation: 'loose', balls: b ? [b] : [], ball: b, bodies: [], info: {}, ...o }; };
const free = { pressed: false, released: false, cancelled: false }, down = { ...free, pressed: true }, up = { ...free, released: true };
const keys = (o = {}) => ({ shoot: free, pass: free, hop: free, skill: free, ult: free, ...o });
const ctx = (o = {}) => ({ live: true, status: 'none', big: 'shoot', pass: 'pass', win: shotWindow(), shot: { a: 1, h: null }, dir: 2, target: 4, yaw: 0.5, cast: () => ({ a: 0, d: 1 }), ...o });
function thumbs() { const log = [], denied = [], m = createThumbs((n, d) => log.push([n, d]), { denied: (w) => denied.push(w) }); return { m, log, denied }; }

test('the big button means the right thing in every situation', () => {
  assert.equal(bigMeaning(frame({ situation: 'mine' }), me()), 'shoot');
  assert.equal(bigMeaning(frame({ situation: 'incoming' }), me()), 'shoot');
  assert.equal(bigMeaning(frame({ situation: 'ours' }), me()), 'shoot');
  assert.equal(bigMeaning(frame({ situation: 'theirs' }), me()), 'tackle');
  assert.equal(bigMeaning(frame({ situation: 'loose', ball: ball({ y: 1.6, x: 1 }) }), me()), 'volley');
  assert.equal(bigMeaning(frame({ situation: 'loose', ball: ball({ y: 1.6, x: 9 }) }), me()), 'shoot');
  assert.equal(bigMeaning(frame({ situation: 'mine' }), me({ keeper: true })), 'punt');
  assert.equal(bigMeaning(frame({ situation: 'theirs' }), me({ keeper: true })), 'dive');
  assert.equal(bigMeaning(frame(), null), null);
  assert.equal(volleyBall(frame({ ball: ball({ y: 1.6, x: 1, fake: true }) }), me()), null, 'nobody volleys a fake ball');
});
test('PASS passes, throws or calls', () => {
  assert.equal(passMeaning(frame({ situation: 'mine' }), me()), 'pass');
  assert.equal(passMeaning(frame({ situation: 'incoming' }), me()), 'pass');
  assert.equal(passMeaning(frame({ situation: 'ours' }), me()), 'call');
  assert.equal(passMeaning(frame({ situation: 'theirs' }), me()), 'call');
  assert.equal(passMeaning(frame({ situation: 'loose', ball: ball({ x: 2 }) }), me()), 'pass');
  assert.equal(passMeaning(frame({ situation: 'loose', ball: ball({ x: 12 }) }), me()), 'call');
  assert.equal(passMeaning(frame({ situation: 'mine' }), me({ keeper: true })), 'throw');
});
test('load time and gold zone follow the numbers of the match and QUICK DRAW', () => {
  const w = shotWindow();
  assert.equal(w.time, PLAY.loadTime); assert.ok(Math.abs(w.from - PLAY.perfect[0]) < 1e-9 && Math.abs(w.to - PLAY.perfect[1]) < 1e-9);
  assert.equal(shotPower(0, w), 0); assert.equal(shotPower(w.time / 2, w), 0.5); assert.equal(shotPower(5, w), 1);
  assert.ok(isPerfect(0.83, w)); assert.ok(!isPerfect(0.7, w)); assert.ok(!isPerfect(1, w));
  const quick = shotWindow({ shotLoad: 0.5, perfect: 1.5 });
  assert.equal(quick.time, PLAY.loadTime / 2); assert.ok(quick.from < w.from && quick.to > w.to && quick.to <= 0.97);
  assert.ok(shotWindow(staticMods('kira', [])).time > 0);
});
test('tap shoots at once on release, hold loads, gold zone sends q', () => {
  const { m, log } = thumbs(), c = ctx();
  assert.equal(m.step(0, c, keys({ shoot: down })).load, true);
  m.step(30, c, keys({ shoot: up }));
  assert.equal(log[0][0], 'kick'); assert.ok(log[0][1].p < 0.1 && !log[0][1].q && log[0][1].a === 1);
  m.step(100, c, keys({ shoot: down }));
  assert.ok(Math.abs(m.step(500, c, keys()).power - 0.5) < 0.01);
  m.step(100 + 0.83 * c.win.time * 1000, c, keys({ shoot: up }));
  assert.equal(log[1][1].q, true);
});
test('press and release between two frames is still one shot', () => {
  const { m, log } = thumbs();
  m.step(10, ctx(), keys({ shoot: { ...free, pressed: true, released: true } }));
  assert.deepEqual(log.map((l) => l[0]), ['kick']);
});
test('rivals have it: tackle at once, a loaded shot dies quietly', () => {
  const { m, log } = thumbs();
  m.step(0, ctx({ big: 'tackle' }), keys({ shoot: down }));
  m.step(80, ctx({ big: 'tackle' }), keys({ shoot: up }));
  assert.deepEqual(log, [['tackle', { a: 2 }]]);
  m.step(1000, ctx(), keys({ shoot: down })); // loading ...
  m.step(1100, ctx({ big: 'tackle' }), keys()); // ... stolen ...
  assert.equal(m.step(1300, ctx({ big: 'tackle' }), keys()).power, 0);
  m.step(1400, ctx({ big: 'tackle' }), keys({ shoot: up }));
  assert.equal(log.length, 1);
});
test('a shot released right after the steal still goes out, the host decides', () => {
  const { m, log } = thumbs();
  m.step(0, ctx(), keys({ shoot: down })); m.step(300, ctx({ big: 'tackle' }), keys()); m.step(400, ctx({ big: 'tackle' }), keys({ shoot: up }));
  assert.equal(log.at(-1)[0], 'kick');
});
test('pass: tap on the ground, hold is a lob without waiting for the release, call without the ball', () => {
  const { m, log } = thumbs(), c = ctx();
  m.step(0, c, keys({ pass: down })); assert.equal(log.length, 0);
  m.step(60, c, keys({ pass: up }));
  assert.deepEqual(log[0], ['pass', { to: 4, a: 0.5, lob: false }]);
  m.step(1000, c, keys({ pass: down })); assert.ok(m.step(1100, c, keys()).lob > 0.4);
  m.step(1000 + LOB_HOLD, c, keys());
  assert.equal(log[1][1].lob, true, 'the lob leaves the foot as soon as the hold is long enough');
  m.step(1500, c, keys({ pass: up })); assert.equal(log.length, 2);
  m.step(2000, ctx({ pass: 'call' }), keys({ pass: down })); m.step(2050, ctx({ pass: 'pass' }), keys({ pass: up }));
  assert.deepEqual(log.slice(2), [['call', {}]], 'a call must not become a pass when the ball arrives meanwhile');
});
test('lost focus fires nothing', () => {
  const { m, log } = thumbs(), gone = { pressed: false, released: true, cancelled: true };
  m.step(0, ctx(), keys({ shoot: down, pass: down })); m.step(100, ctx(), keys({ shoot: gone, pass: gone }));
  assert.equal(log.length, 0); assert.equal(m.step(200, ctx(), keys()).load, false);
});
test('frozen: every button mashes. Knocked: one kick is tried, the rest says why', () => {
  const { m, log, denied } = thumbs();
  m.step(0, ctx({ status: 'frozen' }), keys({ shoot: down })); m.step(50, ctx({ status: 'frozen' }), keys({ hop: down })); m.step(90, ctx({ status: 'frozen' }), keys());
  assert.deepEqual(log.map((l) => l[0]), ['mash', 'mash']);
  m.step(200, ctx({ status: 'knocked' }), keys({ shoot: down })); assert.equal(log.at(-1)[0], 'kick');
  m.step(300, ctx({ status: 'knocked' }), keys({ pass: down })); assert.deepEqual(denied, ['knocked']);
  m.step(400, ctx({ status: 'none' }), keys({ pass: up })); assert.equal(log.length, 3, 'nothing is left over after standing up');
});
test('skill and ultimate ask for their direction and refuse politely', () => {
  const { m, log, denied } = thumbs();
  m.step(0, ctx({ cast: (k) => (k === 'skill' ? { a: 1.5, d: 0.7 } : null) }), keys({ skill: down, ult: down }));
  assert.deepEqual(log, [['skill', { a: 1.5, d: 0.7 }]]); assert.deepEqual(denied, ['ult']);
});
test('the stick picks the corner for both teams, straight or backwards leaves it to the match', () => {
  for (const team of [0, 1]) {
    const z = team ? 1 : -1, f = frame({ team }), body = me({ team });
    assert.equal(stickShot(f, body, null), null);
    assert.equal(stickShot(f, body, { x: 0, z }), null);
    assert.equal(stickShot(f, body, { x: 0, z: -z }), null);
    const a = stickShot(f, body, { x: 0.5, z: z * 0.8 }), b = stickShot(f, body, { x: -0.5, z: z * 0.8 });
    assert.ok(Math.sin(a) > 0.02 && Math.sin(b) < -0.02, `team ${team}: leaning to +x must aim at +x`);
    assert.ok(Math.cos(a) * z > 0, 'towards the goal');
    const right = dragShot(f, body, 1, -0.5);
    assert.ok(Math.sin(right.a) * (team ? -1 : 1) > 0, 'dragging right aims at the right corner on the screen'); assert.equal(right.h, 0.5);
  }
});
test('a power without aim goes where it helps', () => {
  const near = ball({ x: 0, z: -3, owner: 5 });
  const steal = smartAim({ aim: 'dir', range: 8 }, frame({ situation: 'theirs', ball: near }), me({ yaw: 0 }), 0);
  assert.ok(Math.abs(Math.abs(steal.a) - Math.PI) < 1e-6, 'at the carrier, even when running the other way');
  assert.equal(smartAim({ aim: 'dir', range: 8 }, frame({ situation: 'mine' }), me({ yaw: 1 }), 0.4).a, 0.4);
  assert.equal(smartAim({ aim: 'dir', range: 8 }, frame({ situation: 'mine' }), me({ yaw: 1 }), null).a, 1);
  const area = smartAim({ aim: 'point', range: 12 }, frame({ situation: 'loose', ball: ball({ x: 6, z: 0 }) }), me(), 0);
  assert.ok(Math.abs(area.a - Math.PI / 2) < 1e-6 && Math.abs(area.d - 0.5) < 1e-6);
  const d = pointDistance({ x: 0, z: 0 }, 0, 12, 60, 0, (x, y, z) => ({ x: z * 10, y: 0 }));
  assert.equal(d, 6);
});
test('one coach line for every moment, always a text that exists', () => {
  const say = (f, m = me()) => { const k = coachKey(f, m); assert.ok(k === null || TEXT.coach[k], 'missing text ' + k); return k; };
  assert.equal(say(frame({ situation: 'mine', ball: ball({ charge: 0 }) }), me({ z: 10 })), 'mine');
  assert.equal(say(frame({ situation: 'mine', ball: ball({ charge: 2 }) }), me({ z: 10 })), 'hot');
  assert.equal(say(frame({ situation: 'mine', ball: ball({ charge: 3, fuse: 4 }) })), 'bomb');
  assert.equal(say(frame({ situation: 'theirs', ball: ball({ charge: 3, fuse: 4, x: 3 }) })), 'theirBomb');
  assert.equal(say(frame({ situation: 'theirs', ball: ball({ charge: 3, fuse: 1, x: 3 }) })), 'run');
  assert.equal(say(frame({ situation: 'ours', ball: ball({ charge: 1 }) })), 'ours');
  assert.equal(say(frame({ phase: 'kickoff', info: { golden: true } })), 'goldenGoal');
  assert.equal(say(frame({ phase: 'goal' })), null);
  assert.equal(say(frame({ situation: 'mine' }), me({ keeper: true })), 'throw');
  assert.equal(say(frame({ situation: 'loose', ball: ball({ z: 20, vz: 18 }) }), me({ keeper: true, z: 24 })), 'dive');
  assert.equal(say(frame(), null), null);
});
test('prompts: right moment, one at a time, done means gone for ever', () => {
  const seen = {}, p = createPrompts(seen), x = { moved: 0, sprinted: 0, shots: 0, held: 0, passes: 0, tackles: 0, hops: 0, skills: 0, ults: 0, bent: 0, mine: false, theirs: false, near: false, charge: 0, slideNear: false, skillReady: true, ultReady: false, bending: false, mate: true };
  const wait = (s) => { let id; for (let t = 0; t < s; t += 0.1) id = p.step(0.1, x); return id; };
  assert.equal(wait(0.5), 'run');
  x.moved = 4; assert.equal(p.step(0.1, x), null); assert.ok(seen.run && p.changed);
  assert.equal(wait(2), null, 'nothing to say while the ball is far away');
  x.mine = true; assert.equal(wait(1), 'shoot');
  x.shots = 1; assert.equal(wait(1.2), 'pass');
  x.slideNear = true; assert.equal(p.step(0.1, x), 'hop', 'a slide is urgent'); x.slideNear = false;
  assert.notEqual(wait(1), 'hop');
  x.passes = 1; x.hops = 3; x.charge = 2; assert.equal(wait(3), 'more');
  const again = createPrompts({ ...seen });
  assert.notEqual(again.step(0.1, { ...x, moved: 0 }), 'run', 'learned prompts never come back');
  const all = createPrompts(Object.fromEntries(PROMPTS.map((q) => [q.id, true])));
  assert.equal(all.step(0.1, { ...x, slideNear: true, ultReady: true }), null);
  for (const q of PROMPTS) assert.ok(TEXT.prompts[q.id], 'text for ' + q.id);
});
test('a late guest goes to the smaller team and takes a hero before a Warden', () => {
  const row = (slot, seat, hero = 'nova') => ({ slot, team: slot >> 2, keeper: (slot & 3) === 3, seat, hero });
  assert.deepEqual(lateOffer([row(0, 1), row(1, -1), row(3, -1), row(4, -1), row(7, -1)]), { team: 1, slot: 4, keeper: false, hero: 'nova' });
  assert.equal(lateOffer([row(0, 1), row(3, -1), row(4, 2), row(7, -1)]).keeper, true);
  assert.equal(lateOffer([row(0, 1), row(4, 2)]), null);
});
test('texts', () => {
  assert.equal(names(['Mia']), 'Mia'); assert.equal(names(['Mia', 'Leo', 'Omar']), 'Mia, Leo and Omar');
  assert.equal(fill('PASS TO {name}', { name: 'MIA' }), 'PASS TO MIA');
  const all = JSON.stringify(TEXT);
  assert.ok(!/hextech|arcane|fifa|roblox|rocket league|undefined/i.test(all));
  assert.ok(STATUS.frozen !== undefined && Object.keys(TEXT.status).length >= 5);
});
