// Keys, thumbs and wheels to Controls, buttons per role, places of the thumb buttons on every phone.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RAW, STEP, VERBS, createHoldWheel, createLockSlide, keyFor, toControls, verbsOf, wheelAngle, wheelIndex } from '../../src/ui/mapping.js';
import { thumbLayout } from '../../src/ui/layout.js';
import { toolset } from '../../src/ui/tools.js';
import { bearing } from '../../src/ui/hud.js';
import { ICON_NAMES } from '../../src/ui/icons.js';

const PEOPLE = { yard: { role: 'yard', kind: -1 }, yardProp: { role: 'yard', kind: 3 }, bare: { role: 'hider', kind: -1 }, prop: { role: 'hider', kind: 3 }, patrol: { role: 'patrol', kind: -1 }, ghost: { role: 'ghost', kind: -1 }, watch: { role: 'watch', kind: -1 } };
const input = (o = {}) => ({ move: { x: 0, y: 0, mag: 0 }, look: { dx: 0, dy: 0 }, wheel: 0, device: 'keyboard', pressed: (n) => !!o.pressed?.includes(n), down: (n) => !!(o.down ?? o.pressed)?.includes(n), released: (n) => !!o.released?.includes(n), ...o.frame });
const go = (who, o, more) => toControls(input(o), { locked: false, hopCue: null, ...PEOPLE[who], ...more?.me }, { dt: 0.1, ...more });

test('desktop keys mean what the design says, for every role', () => {
  assert.ok(go('bare', { pressed: ['m1'] }).main);
  assert.ok(go('prop', { pressed: ['f'] }).lock && go('prop', { pressed: ['m2'] }).lock && go('prop', { pressed: ['lt'] }).lock);
  assert.ok(go('patrol', { pressed: ['f'] }).stomp && !go('patrol', { pressed: ['f'] }).lock);
  assert.ok(go('patrol', { down: ['m2'] }).zoom && go('patrol', { down: ['m1'] }).mainHeld);
  assert.ok(go('patrol', { pressed: ['e'] }).swat && go('bare', { pressed: ['e'] }).swat && !go('prop', { pressed: ['e'] }).swat);
  assert.ok(go('patrol', { pressed: ['g'] }).gadget && go('patrol', { pressed: ['r'] }).reload);
  assert.ok(go('prop', { pressed: ['c'] }).decoy && go('prop', { pressed: ['x'] }).hairball);
  assert.ok(go('ghost', { pressed: ['m1'] }).main && go('ghost', { pressed: ['m2'] }).hop && go('ghost', { pressed: ['t'] }).whistle && go('ghost', { pressed: ['f'] }).follow);
  assert.ok(go('yard', { pressed: ['m2'] }).stomp && !go('yard', { pressed: ['m2'] }).lock && go('yardProp', { pressed: ['f'] }).lock);
  assert.ok(go('prop', { down: ['shift'] }).run && go('prop', { pressed: ['space'] }).jump);
});
test('turning: wheel in steps of 15 degrees, Q and E smooth, only as furniture', () => {
  assert.ok(Math.abs(go('prop', { frame: { wheel: 1 } }).turn + STEP) < 1e-9);
  assert.ok(go('prop', { down: ['q'] }).turn > 0 && go('prop', { down: ['e'] }).turn < 0);
  assert.equal(go('patrol', { down: ['q'], frame: { wheel: 3 } }).turn, 0);
});
test('the jump key is the hop while the closing ring is up', () => {
  assert.ok(!go('prop', { pressed: ['space'] }).hop);
  const c = go('prop', { pressed: ['space'] }, { me: { hopCue: { at: 0.2, seconds: 0.7 } } });
  assert.ok(c.hop && c.jump);
});
test('sensitivity, invert and zoom change the look, an open wheel owns it', () => {
  const look = { frame: { look: { dx: 1, dy: 1 } } };
  assert.deepEqual(go('patrol', look, { sensitivity: 2, invert: true }).look, { dx: 2, dy: -2 });
  assert.ok(go('patrol', { ...look, down: ['m2'] }).look.dx < 1);
  assert.deepEqual(go('prop', look, { wheel: true }).look, { dx: 0, dy: 0 });
});
test('every key used exists, thumb buttons exist for every verb', () => {
  for (const [who, me] of Object.entries(PEOPLE)) for (const [verb, list] of Object.entries(verbsOf(me))) for (const raw of list) assert.ok(RAW[raw] || raw === 'b_' + verb, who + ' ' + verb + ' ' + raw);
  assert.equal(keyFor('main', PEOPLE.bare), 'Click');
  assert.equal(keyFor('lock', PEOPLE.prop), 'F');
  assert.equal(keyFor('stomp', PEOPLE.patrol, 'gamepad'), 'X');
  assert.equal(keyFor('main', PEOPLE.patrol, 'gamepad'), 'RT');
  assert.equal(VERBS.length, new Set(VERBS).size);
});

test('LOCK: a tap freezes, a slide turns and does not freeze', () => {
  const s = createLockSlide();
  s.down(100);
  s.move(104);
  assert.equal(s.up(), true);
  s.down(100);
  let turn = 0;
  for (let x = 100; x <= 174; x += 2) turn += s.move(x);
  assert.equal(s.up(), false);
  assert.ok(turn > STEP * 4 && turn < STEP * 6, 'about 15 degrees per 13 px, got ' + turn / STEP);
  assert.equal(s.move(300), 0);
});
test('wheels: slice under the thumb, nothing in the middle, tap and hold differ', () => {
  for (const count of [6, 8]) for (let i = 0; i < count; i++) {
    const a = wheelAngle(i, count);
    assert.equal(wheelIndex(Math.sin(a) * 80, -Math.cos(a) * 80, count), i);
  }
  assert.equal(wheelIndex(5, 5, 8), -1);
  const w = createHoldWheel({ count: 8 });
  w.press();
  assert.deepEqual(w.release(), { tap: true, index: -1 });
  w.press();
  w.step(0.3);
  assert.ok(w.open);
  w.move(90, 0);
  assert.deepEqual(w.release(), { tap: false, index: 2 });
  w.press();
  w.move(0, -70); // a flick is faster than the delay
  assert.deepEqual(w.release(), { tap: false, index: 0 });
});

const tool = (show = true) => ({ ready: true, wait: 0, of: 1, left: 1, max: 1, show });
const ME = (o) => ({ role: 'hider', kind: -1, locked: false, target: null, gear: { blaster: 0, gadget: 0, perk: 0 }, tank: 5, tankMax: 8, reload: 1, energy: 3, soaked: 0, hopCue: null, tools: Object.fromEntries(['become', 'bolt', 'burst', 'decoy', 'hairball', 'taunt', 'fire', 'stomp', 'gadget', 'swat', 'twitch', 'hop', 'whistle'].map((n) => [n, tool()])), ...o });
const SCREENS = [[390, 780, { top: 52, bottom: 22 }], [780, 390, { top: 44, left: 40, right: 40, bottom: 16 }], [320, 568, { top: 48 }], [360, 640, { top: 48 }], [844, 390, { top: 40, left: 47, right: 47, bottom: 21 }], [430, 932, { top: 59, bottom: 34 }]];
test('thumb buttons never overlap each other, the stick, the bars, the crosshair or ONVO, on any phone, left- and right-handed', () => {
  const situations = [ME(), ME({ kind: 3 }), ME({ kind: 3, locked: true }), ME({ role: 'yard' }), ME({ role: 'yard', kind: 3 }), ME({ role: 'yard', kind: 3, locked: true }), ME({ role: 'patrol' }), ME({ role: 'ghost', target: { ok: true, name: 'stool' } })];
  for (const [width, height, insets] of SCREENS) for (const mirror of [false, true]) for (const me of situations) {
    const l = thumbLayout({ width, height, insets, mirror }), list = toolset(me, { phase: 'hunt' }), spots = list.map((t) => ({ name: t.verb, ...l.slots[t.slot] })), where = width + 'x' + height + (mirror ? ' mirrored ' : ' ') + me.role + me.kind + me.locked;
    assert.equal(new Set(list.map((t) => t.slot)).size, list.length, 'two buttons in one place ' + where);
    for (const a of spots) {
      assert.ok(a.x - a.r >= l.safe.left - 0.5 && a.x + a.r <= l.safe.right + 0.5 && a.y - a.r >= l.safe.top - 0.5 && a.y + a.r <= l.safe.bottom + 0.5, a.name + ' outside ' + where);
      assert.ok(a.r * 2 >= 44, a.name + ' too small ' + where);
      assert.ok(Math.hypot(a.x - width / 2, a.y - height / 2) > a.r + 30, a.name + ' on the crosshair ' + where);
      assert.ok(Math.hypot(a.x - l.stick.x, a.y - l.stick.y) > a.r + l.stick.r, a.name + ' on the stick ' + where);
      for (const b of spots) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r + 5, a.name + ' touches ' + b.name + ' ' + where);
    }
    assert.ok(l.bars.x >= l.safe.left && l.bars.x + l.bars.w <= l.safe.right && l.bars.y > l.safe.top + 40, 'bars ' + where);
  }
});
test('buttons follow the situation', () => {
  const verbs = (me, o) => toolset(me, { phase: 'hunt', ...o }).map((t) => t.verb).sort().join(' ');
  assert.equal(verbs(ME(), { newcomer: true }), 'jump main');
  assert.equal(verbs(ME({ kind: 3 }), { newcomer: true }), 'jump lock main');
  assert.equal(verbs(ME({ kind: 3, locked: true }), { newcomer: true }), 'jump lock');
  const become = toolset(ME({ target: { ok: true, name: 'stool' } }), { phase: 'hide' })[0];
  assert.deepEqual([become.label, become.name, become.slot], ['Become', 'stool', 'A']);
  assert.ok(verbs(ME({ role: 'yard' })).includes('stomp'));
  assert.ok(!verbs(ME({ role: 'patrol', tools: { ...ME().tools, gadget: tool(false), swat: tool(false) } })).match(/gadget|swat/));
  assert.equal(verbs(ME({ role: 'patrol' }), { phase: 'reveal' }), '');
  for (const t of [ME(), ME({ kind: 2 }), ME({ role: 'patrol' }), ME({ role: 'ghost' }), ME({ role: 'yard' })].flatMap((me) => toolset(me, { phase: 'hunt' }))) assert.ok(ICON_NAMES.includes(t.icon) && t.label && t.key, t.verb + ' ' + t.icon);
});
test('sound arcs point the right way, in steps of 20 degrees', () => {
  const cam = { x: 0, z: 0, yaw: 0 }; // looks along -z
  assert.equal(bearing(cam, 0, -5), 0);
  assert.ok([80, 100].includes(bearing(cam, 5, 0)));
  assert.equal(bearing(cam, 0, 5), 180);
  assert.ok([260, 280].includes(bearing(cam, -5, 0)));
  assert.equal(bearing({ ...cam, yaw: Math.PI / 2 }, -5, 0), 0);
  for (let i = 0; i < 50; i++) assert.equal(bearing(cam, Math.sin(i) * 5, Math.cos(i * 2) * 5) % 20, 0);
});
