// Pure parts of input.js: node --test test/input.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Edges, controlLayout, flick, icons, keyCodes, keyLabel, padCode, padVector, stickVector, toWorld, wheelNotches } from '../input.js';

const near = (a, b, tol = 1e-9, message) => assert.ok(Math.abs(a - b) <= tol, (message || '') + ' got ' + a + ', want ' + b);

test('importing has no side effects and needs no DOM', () => {
  assert.equal(typeof globalThis.document, 'undefined');
  assert.ok(Object.keys(icons).length > 40);
  for (const [name, body] of Object.entries(icons)) assert.match(body, /^<(path|circle) /, name);
});

test('stickVector: dead zone, analog range, full speed, ring with hysteresis', () => {
  assert.deepEqual(stickVector(0, 0, 40), { x: 0, y: 0, mag: 0, ring: false });
  assert.equal(stickVector(5, 0, 40).mag, 0);
  const half = stickVector(23.2, 0, 40);
  near(half.x, 0.5);
  assert.equal(half.y, 0);
  const full = stickVector(0, -40, 40);
  near(full.y, -1);
  assert.equal(full.ring, false);
  const far = stickVector(300, 400, 40);
  near(Math.hypot(far.x, far.y), 1);
  near(far.x, 0.6);
  assert.equal(far.ring, true);
  assert.equal(stickVector(48, 0, 40).ring, false);
  assert.equal(stickVector(48, 0, 40, { inRing: true }).ring, true);
  assert.equal(stickVector(43, 0, 40, { inRing: true }).ring, false);
  for (const bad of [stickVector(NaN, 0, 40), stickVector(3, 3, 0)]) assert.ok(Number.isFinite(bad.x) && Number.isFinite(bad.y));
});

test('stickVector never jumps: the vector grows smoothly from the dead zone', () => {
  let last = 0;
  for (let d = 0; d <= 60; d += 0.25) {
    const { mag } = stickVector(d, 0, 40);
    assert.ok(mag >= last && mag - last < 0.02, 'step at ' + d);
    last = mag;
  }
  assert.equal(last, 1);
});

test('padVector: radial dead zone, worn sticks reach 1, diagonals are not faster', () => {
  assert.equal(padVector(0.1, 0.1).mag, 0);
  assert.equal(padVector(0.95, 0).mag, 1);
  const d = padVector(1, 1);
  near(Math.hypot(d.x, d.y), 1);
  assert.ok(padVector(0.25, 0).mag < 0.15);
});

test('toWorld follows a three.js camera', () => {
  const at = (x, y, yaw) => toWorld({ x, y }, yaw);
  near(at(0, -1, 0).z, -1); // forward at yaw 0 is -z
  near(at(0, -1, Math.PI / 2).x, -1); // turned left, forward is -x
  near(at(1, 0, Math.PI / 2).z, -1); // right of -x is -z
  near(at(1, 0, 0).x, 1);
  const out = { x: 9, z: 9 };
  assert.equal(toWorld({ x: 0, y: 0 }, 1, out), out);
  near(Math.abs(out.x) + Math.abs(out.z), 0);
});

test('key names', () => {
  assert.deepEqual(keyCodes('w'), ['KeyW']);
  assert.deepEqual(keyCodes('W'), ['KeyW']);
  assert.deepEqual(keyCodes('KeyW'), ['KeyW']);
  assert.deepEqual(keyCodes('1'), ['Digit1']);
  assert.deepEqual(keyCodes(' '), ['Space']);
  assert.deepEqual(keyCodes('Space'), ['Space']);
  assert.deepEqual(keyCodes('Shift'), ['ShiftLeft', 'ShiftRight']);
  assert.deepEqual(keyCodes('ShiftLeft'), ['ShiftLeft']);
  assert.deepEqual(keyCodes('RMB'), ['Mouse2']);
  assert.deepEqual(keyCodes('Esc'), ['Escape']);
  assert.deepEqual(keyCodes('F1'), ['F1']);
  assert.equal(padCode('rt'), 'Pad7');
  assert.equal(padCode(3), 'Pad3');
  assert.equal(padCode('A'), 'Pad0');
  for (const [code, label] of [['KeyE', 'E'], ['Digit4', '4'], ['ShiftLeft', 'Shift'], ['ControlRight', 'Ctrl'], ['ArrowUp', '↑'], ['Space', 'Space'], ['Pad1', 'B'], ['Mouse0', 'Click'], ['Numpad5', '5'], ['Escape', 'Esc'], ['', '']])
    assert.equal(keyLabel(code), label);
});

test('Edges: a tap between two polls is pressed, then released', () => {
  const e = new Edges();
  e.push(true);
  e.push(false);
  e.next();
  assert.deepEqual([e.pressed, e.down, e.released], [true, true, false]);
  e.next();
  assert.deepEqual([e.pressed, e.down, e.released], [false, false, true]);
  e.next();
  assert.deepEqual([e.pressed, e.down, e.released], [false, false, false]);
});

test('Edges: order always alternates, repeats are ignored, the queue is bounded', () => {
  const e = new Edges();
  e.push(true);
  e.push(true);
  assert.equal(e.queue.length, 1);
  for (let i = 0; i < 200; i++) e.push(i % 2 === 1);
  assert.ok(e.queue.length <= 6);
  let last = e.down,
    n = 0;
  while (e.queue.length) {
    e.next();
    assert.notEqual(e.down, last);
    assert.equal(e.pressed, e.down);
    last = e.down;
    n++;
  }
  assert.ok(n > 0);
  assert.equal(e.down, true); // the final state is always right
});

test('Edges: random sequences always end in the real state', () => {
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let round = 0; round < 300; round++) {
    const e = new Edges();
    let held = false;
    for (let i = 0; i < 40; i++) {
      const r = random();
      if (r < 0.5) e.push((held = !held));
      else if (r < 0.55) (e.cancel(), (held = false));
      else if (r < 0.6) e.settle(held);
      else e.next();
      assert.ok(!(e.pressed && e.released));
    }
    for (let i = 0; i < 8; i++) e.next();
    assert.equal(e.down, held);
  }
});

test('Edges: cancel lets go once and drops presses nobody saw', () => {
  const e = new Edges();
  e.push(true);
  e.cancel();
  e.next();
  assert.deepEqual([e.pressed, e.released, e.down], [false, false, false]);
  e.push(true);
  e.next();
  e.cancel();
  e.next();
  assert.deepEqual([e.released, e.cancelled, e.down], [true, true, false]);
  e.push(true);
  e.next();
  assert.equal(e.pressed, true);
});

test('Edges: after a long pause only the current state counts', () => {
  const e = new Edges();
  e.push(true);
  e.push(false);
  e.settle(false);
  e.next();
  assert.equal(e.pressed, false);
  e.push(true);
  e.settle(true);
  e.next();
  assert.equal(e.pressed, true);
});

test('Edges carry the aim vector of a cast', () => {
  const e = new Edges();
  e.push(true, false, { x: 1, y: 0, mag: 1 });
  e.push(false);
  assert.deepEqual(e.next().aim, { x: 1, y: 0, mag: 1 });
  e.next();
  assert.equal(e.aim, null);
});

test('wheel modes', () => {
  near(wheelNotches({ deltaY: 100 }), 1);
  near(wheelNotches({ deltaY: -3, deltaMode: 1 }), -1);
  near(wheelNotches({ deltaY: 1, deltaMode: 2 }), 1);
  near(wheelNotches({ deltaY: 5000 }), 6);
  near(wheelNotches({}), 0);
  // Firefox: lines only when deltaMode is read first, otherwise pixels.
  let asked = false;
  const firefox = {
    get deltaMode() {
      asked = true;
      return 1;
    },
    get deltaY() {
      return asked ? 3 : 48;
    },
  };
  near(wheelNotches(firefox), 1);
});

test('flick: direction, threshold and speed', () => {
  const trail = (...p) => p.map(([t, x, y]) => ({ t, x, y }));
  assert.equal(flick([]), null);
  assert.equal(flick(trail([0, 0, 0], [50, 20, 0])), null);
  assert.equal(flick(trail([0, 0, 0], [50, 60, 10])).dir, 'right');
  assert.equal(flick(trail([0, 0, 0], [50, -60, 10])).dir, 'left');
  assert.equal(flick(trail([0, 0, 0], [50, 10, -60])).dir, 'up');
  assert.equal(flick(trail([0, 0, 0], [50, 10, 60])).dir, 'down');
  near(flick(trail([0, 0, 0], [100, 100, 0])).speed, 1000, 1e-6);
  // Slow drags are not swipes, even when they are long.
  assert.equal(flick(trail([0, 0, 0], [100, 20, 0], [200, 40, 0], [300, 60, 0], [400, 80, 0])), null);
  // A finger that rested first and flicks later is one.
  assert.equal(flick(trail([0, 0, 0], [900, 2, 0], [940, 40, 0])).dir, 'right');
});

const all = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'la', 'lb', 'lc', 'ta', 'tb'];
const phones = [
  [320, 568], [360, 640], [375, 667], [390, 844], [412, 915], [430, 932], [568, 320], [640, 360], [667, 375], [844, 390], [915, 412], [932, 430],
  [768, 1024], [1024, 768], [1366, 1024], [1920, 1080], [800, 600], [600, 600],
];
const bars = [
  { top: 0, right: 0, bottom: 0, left: 0 },
  { top: 64, right: 0, bottom: 0, left: 0 },
  { top: 56, right: 0, bottom: 34, left: 0 },
  { top: 64, right: 44, bottom: 21, left: 44 },
  { top: 100, right: 0, bottom: 20, left: 0 },
];
function verify(options, name) {
  const { width, height, insets } = options;
  const out = controlLayout(options);
  const list = Object.entries(out.buttons).map(([slot, b]) => ({ slot, x: b.x, y: b.y, r: b.d / 2 }));
  for (const side of ['left', 'right']) if (out.sticks[side]) list.push({ slot: side + ' stick', x: out.sticks[side].x, y: out.sticks[side].y, r: out.sticks[side].r });
  assert.equal(Object.keys(out.buttons).length, options.slots.length, name + ' has every slot');
  for (const c of list) {
    assert.ok(c.r * 2 >= 48 - 1e-9, name + ' ' + c.slot + ' is at least 48 px: ' + c.r * 2);
    assert.ok(c.x - c.r >= insets.left && c.x + c.r <= width - insets.right && c.y - c.r >= insets.top && c.y + c.r <= height - insets.bottom, name + ' ' + c.slot + ' is inside: ' + JSON.stringify(c));
  }
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i],
        b = list[j];
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r + 4.9, name + ' ' + a.slot + ' touches ' + b.slot);
    }
  return out;
}

test('layout: 320 x 568 and up, both orientations, every inset, no control touches another', () => {
  let count = 0;
  for (const [width, height] of phones)
    for (const insets of bars)
      for (const [slots, left, right] of [
        [['a'], true, false],
        [all.slice(0, 5), true, false],
        [['a', 'b', 'c', 'd', 'e', 'la', 'lb'], true, false],
        [['a', 'b', 'la', 'lb'], false, false],
        [['a', 'b', 'c', 'd', 'la', 'lb', 'lc', 'ta'], false, false],
        [['a', 'b', 'c'], true, true],
        [['a', 'b', 'c', 'd', 'e', 'ta', 'tb'], true, false],
      ])
        for (const mirror of [false, true]) {
          verify({ width, height, insets, slots, left, right, mirror }, [width, height, JSON.stringify(insets), slots.join(''), left, right, mirror].join(' '));
          count++;
        }
  assert.equal(count, 18 * 5 * 7 * 2);
});

test('layout: all 13 slots with a stick on normal phones', () => {
  for (const [width, height] of phones.filter(([w, h]) => Math.min(w, h) >= 375)) verify({ width, height, insets: bars[1], slots: all, left: true }, width + 'x' + height);
});

test('layout: square buttons never touch at their corners', () => {
  for (const [width, height] of phones)
    for (const [slots, left] of [[['a', 'b', 'c', 'd', 'e'], true], [['a', 'b', 'c', 'd', 'e', 'f', 'la', 'lb'], true], [['a', 'b', 'la', 'lb', 'lc', 'ld'], false]]) {
      const { buttons, sticks } = controlLayout({ width, height, insets: bars[1], slots, left, square: true });
      const list = [...Object.entries(buttons).map(([slot, b]) => ({ slot, x: b.x, y: b.y, r: b.d / 2 })), ...(sticks.left ? [{ slot: 'stick', ...sticks.left }] : [])];
      assert.equal(Object.keys(buttons).length, slots.length);
      for (const c of list) assert.ok(c.x - c.r >= 0 && c.x + c.r <= width && c.y - c.r >= 64 && c.y + c.r <= height, width + 'x' + height + ' ' + c.slot + ' is inside');
      for (let i = 0; i < list.length; i++)
        for (let j = i + 1; j < list.length; j++) {
          const p = list[i],
            q = list[j];
          assert.ok(Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y)) >= p.r + q.r + 4.9, width + 'x' + height + ' ' + p.slot + ' touches ' + q.slot);
        }
    }
});

test('layout: mirror swaps the hands exactly', () => {
  const o = { width: 844, height: 390, insets: { top: 60, right: 30, bottom: 10, left: 0 }, slots: ['a', 'b', 'c'], left: true };
  const normal = controlLayout(o),
    swapped = controlLayout({ ...o, mirror: true });
  for (const slot of o.slots) {
    near(normal.buttons[slot].x + swapped.buttons[slot].x, 844 - 30, 1e-6);
    near(normal.buttons[slot].y, swapped.buttons[slot].y);
  }
  assert.ok(normal.sticks.left && !normal.sticks.right && swapped.sticks.right && !swapped.sticks.left);
});

test('layout: the main button is the biggest and sits in the corner', () => {
  const { buttons } = controlLayout({ width: 390, height: 844, slots: ['a', 'b', 'c', 'd', 'e'] });
  assert.ok(buttons.a.main && !buttons.b.main);
  for (const slot of ['b', 'c', 'd', 'e']) assert.ok(buttons.a.d > buttons[slot].d && buttons.a.x >= buttons[slot].x - 1e-9 && buttons.a.y >= buttons[slot].y - 1e-9);
});

test('layout: without a stick the left side is an even pair', () => {
  const { buttons } = controlLayout({ width: 844, height: 390, slots: ['a', 'la', 'lb', 'lc'], left: false });
  assert.equal(buttons.la.d, buttons.lb.d);
  assert.equal(buttons.la.y, buttons.lb.y);
  assert.ok(buttons.la.x < buttons.lb.x && !buttons.la.main);
  assert.ok(buttons.lc.y < buttons.la.y && buttons.lc.x === buttons.la.x);
});

test('layout: a tiny preview does not throw and stays inside', () => {
  const { buttons } = controlLayout({ width: 200, height: 120, slots: ['a', 'b', 'c'] });
  for (const b of Object.values(buttons)) assert.ok(Number.isFinite(b.x) && b.x >= 0 && b.x <= 200 && b.y >= 0 && b.y <= 120);
});
