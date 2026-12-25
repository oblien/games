// One input layer for keyboard, mouse, gamepad and multitouch.
//
//   const input = createInput(canvas, {
//     actions: { jump: { keys: ['Space'], pad: 'A', button: { slot: 'a', icon: 'jump', label: 'Jump' } } },
//     axes: { move: {}, look: { mouse: 'lock' } },
//   });
//   const f = input.poll(dt);              // once per frame
//   if (f.pressed('jump')) jump();
//
// Directions are the same everywhere: +x is right and +y is DOWN / towards the player, like the DOM, a 2D canvas and
// the +z axis of three.js. Pushing the stick up gives y = -1. Only pointer.ny points up, ready for a Raycaster.
// Full documentation: docs/input.md

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const list = (v) => (v == null || v === false ? [] : Array.isArray(v) ? v : [v]);
const now = () => performance.now();

/* ------------------------------------------------------------------------------------------------------------------ *
 * Pure parts. No DOM, covered by test/input.test.mjs
 * ------------------------------------------------------------------------------------------------------------------ */

/**
 * Turn a finger offset into an analog vector with a dead zone, full speed before the rim and an outer sprint ring.
 * @param {number} dx offset from the stick origin in px, +x right
 * @param {number} dy offset in px, +y down
 * @param {number} radius finger travel in px that means full speed
 * @param {{dead?: number, ring?: number, inRing?: boolean}} [options] dead and ring are multiples of radius.
 *   Pass the previous ring state as inRing so that the ring does not flicker at its edge.
 * @returns {{x: number, y: number, mag: number, ring: boolean}} x and y are inside the unit circle
 */
export function stickVector(dx, dy, radius, { dead = 0.16, ring = 1.3, inRing = false } = {}) {
  const length = Math.hypot(dx, dy),
    travel = length / (radius || 1);
  if (!(travel > dead)) return { x: 0, y: 0, mag: 0, ring: false };
  const mag = Math.min(1, (travel - dead) / (1 - dead)),
    k = mag / length;
  return { x: dx * k, y: dy * k, mag, ring: travel >= (inRing ? ring - 0.18 : ring) };
}

/**
 * Radial dead zone for a gamepad stick. Reaches 1 slightly before the physical edge because worn sticks never get there.
 * @param {number} x
 * @param {number} y
 * @param {number} [dead]
 * @returns {{x: number, y: number, mag: number}}
 */
export function padVector(x, y, dead = 0.18) {
  const amount = Math.hypot(x, y);
  if (!(amount > dead)) return { x: 0, y: 0, mag: 0 };
  const mag = Math.min(1, (amount - dead) / (0.94 - dead));
  return { x: (x / amount) * mag, y: (y / amount) * mag, mag };
}

/**
 * Rotate a move vector into the world for a three.js camera with the given yaw (camera.rotation.y, order 'YXZ').
 * @param {{x: number, y: number}} move frame.move
 * @param {number} yaw 0 looks along -z, positive turns left
 * @param {{x: number, z: number}} [out] reused result
 * @returns {{x: number, z: number}} direction on the ground plane
 */
export function toWorld(move, yaw, out = { x: 0, z: 0 }) {
  const sin = Math.sin(yaw),
    cos = Math.cos(yaw),
    { x, y } = move;
  out.x = x * cos + y * sin;
  out.z = y * cos - x * sin;
  return out;
}

const names = {
  ' ': ['Space'],
  spacebar: ['Space'],
  esc: ['Escape'],
  enter: ['Enter', 'NumpadEnter'],
  return: ['Enter', 'NumpadEnter'],
  up: ['ArrowUp'],
  down: ['ArrowDown'],
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
  shift: ['ShiftLeft', 'ShiftRight'],
  ctrl: ['ControlLeft', 'ControlRight'],
  control: ['ControlLeft', 'ControlRight'],
  alt: ['AltLeft', 'AltRight'],
  '-': ['Minus'],
  '+': ['Equal'],
  '=': ['Equal'],
  ',': ['Comma'],
  '.': ['Period'],
  '/': ['Slash'],
  mouse: ['Mouse0'],
  mouseleft: ['Mouse0'],
  lmb: ['Mouse0'],
  mousemiddle: ['Mouse1'],
  mmb: ['Mouse1'],
  mouseright: ['Mouse2'],
  rmb: ['Mouse2'],
};
const padNames = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Back', 'Start', 'L3', 'R3', 'Up', 'Down', 'Left', 'Right', 'Home'];

/**
 * Normalise a key name to physical key codes. Accepts codes ('KeyW', 'ShiftLeft'), characters ('w', '1', ' '),
 * short names ('Shift', 'Esc', 'Enter') and the mouse ('Mouse0', 'LMB', 'RMB', 'WheelUp', 'WheelDown').
 * @param {string} name
 * @returns {string[]}
 */
export function keyCodes(name) {
  const text = String(name);
  if (/^[a-z]$/i.test(text)) return ['Key' + text.toUpperCase()];
  if (/^\d$/.test(text)) return ['Digit' + text];
  return names[text.toLowerCase()] || [text];
}

/**
 * Normalise a gamepad button (index or 'A','B','X','Y','LB','RB','LT','RT','Back','Start','L3','R3','Up',...) to 'Pad<n>'.
 * @param {number|string} button
 * @returns {string}
 */
export function padCode(button) {
  if (typeof button === 'number') return 'Pad' + button;
  const index = padNames.findIndex((n) => n.toLowerCase() === String(button).toLowerCase());
  return index >= 0 ? 'Pad' + index : String(button);
}

const labels = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Escape: 'Esc',
  Control: 'Ctrl',
  Backspace: '⌫',
  Mouse0: 'Click',
  Mouse1: 'Middle click',
  Mouse2: 'Right click',
  WheelUp: 'Scroll up',
  WheelDown: 'Scroll down',
  Minus: '-',
  Equal: '+',
  Comma: ',',
  Period: '.',
  Slash: '/',
};

/**
 * Short text for a key cap: 'KeyE' -> 'E', 'ShiftLeft' -> 'Shift', 'Pad0' -> 'A', 'Mouse0' -> 'Click'.
 * @param {string} code
 * @returns {string}
 */
export function keyLabel(code) {
  if (!code) return '';
  if (/^Pad\d+$/.test(code)) return padNames[code.slice(3)] || code;
  const short = code.replace(/^(Key|Digit|Numpad(?=.))/, '').replace(/^(Shift|Control|Alt|Meta)(Left|Right)$/, '$1');
  return labels[short] || short;
}

const maxEdges = 6;

/**
 * Remembers presses and releases of one action and hands them out in order, at most one change per poll.
 * A tap that is shorter than a frame is pressed + down in one poll and released in the next, so it is never lost and
 * a state machine never sees a release before its press.
 */
export class Edges {
  constructor() {
    this.queue = [];
    this.down = this.pressed = this.released = this.cancelled = false;
    this.aim = null;
  }
  /** Record a change. Repeating the current state does nothing. */
  push(down, cancelled = false, aim = null) {
    const { queue } = this;
    if ((queue.length ? queue[queue.length - 1].down : this.down) === down) return;
    queue.push({ down, cancelled, aim });
    // Somebody mashes faster than the game polls. Forget the oldest tap, keep the order.
    if (queue.length > maxEdges) queue.splice(0, 2);
  }
  /** Let go now and forget presses the game has not seen yet. */
  cancel() {
    this.queue.length = 0;
    if (this.down) this.queue.push({ down: false, cancelled: true, aim: null });
  }
  /** Skip old taps after a long pause and continue with the current state. */
  settle(held) {
    this.queue.length = 0;
    if (this.down !== held) this.queue.push({ down: held, cancelled: !held, aim: null });
  }
  /** Advance by at most one change. */
  next() {
    const edge = this.queue.shift();
    this.pressed = !!edge && edge.down;
    this.released = !!edge && !edge.down;
    this.cancelled = !!edge && edge.cancelled;
    this.aim = edge ? edge.aim : null;
    if (edge) this.down = edge.down;
    return edge;
  }
}

/**
 * Wheel movement in notches of a normal mouse wheel. Positive scrolls down / zooms out.
 * @param {{deltaY: number, deltaMode?: number}} event
 * @returns {number}
 */
export function wheelNotches({ deltaMode = 0, deltaY = 0 }) {
  // The order matters: Firefox answers in pixels instead of lines when deltaMode is not the first thing it is asked for.
  return clamp(deltaMode === 1 ? deltaY / 3 : deltaMode === 2 ? deltaY : deltaY / 100, -6, 6);
}

/**
 * Direction of a flick, or null while it is too short or too slow.
 * @param {{t: number, x: number, y: number}[]} trail recent positions, oldest first, t in ms
 * @param {number} [distance] px that count as a flick
 * @param {number} [window] ms in which the distance must be covered
 * @returns {{dir: 'left'|'right'|'up'|'down', dx: number, dy: number, speed: number}|null} speed in px per second
 */
export function flick(trail, distance = 36, window = 130) {
  const end = trail[trail.length - 1];
  if (!end) return null;
  const start = trail.find((p) => end.t - p.t <= window);
  const dx = end.x - start.x,
    dy = end.y - start.y,
    length = Math.hypot(dx, dy);
  if (length < distance) return null;
  const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  return { dir, dx, dy, speed: (length / Math.max(8, end.t - start.t)) * 1000 };
}

// Angle 0 points away from the screen edge, 90 points up. Ring 1 touches the main control, ring 2 is outside of it.
const arcs = {
  landscape: { a: [0, 0], b: [1, 0], c: [1, 45], d: [1, 90], e: [2, 12], f: [2, 38], g: [2, 64], h: [2, 90] },
  portrait: { a: [0, 0], b: [1, 0], c: [1, 45], d: [1, 90], e: [2, 62], f: [2, 90], g: [2, 36], h: [3, 74] },
  // Slots around a stick instead of a main button.
  stickLandscape: { a: [1, 0], b: [1, 45], c: [1, 90], d: [2, 10], e: [2, 37], f: [2, 64], g: [2, 90], h: [3, 90] },
  stickPortrait: { a: [1, 90], b: [1, 45], c: [2, 90], d: [2, 62], e: [3, 90], f: [3, 72], g: [2, 36], h: [3, 54] },
};

/**
 * Place sticks and buttons for two thumbs. Slots a-h are arcs around the right thumb, la-lh around the left thumb and
 * ta-td a row under the top edge. Controls stay inside the insets, keep at least `min` px and never touch each other.
 * @param {object} o
 * @param {number} o.width
 * @param {number} o.height
 * @param {{top?: number, right?: number, bottom?: number, left?: number}} [o.insets]
 * @param {string[]} [o.slots] slots in use
 * @param {Record<string, number>} [o.sizes] size factor per slot, 1 is normal
 * @param {boolean} [o.left] a stick sits under the left thumb
 * @param {boolean} [o.right] a stick sits under the right thumb
 * @param {number} [o.size] overall size factor
 * @param {boolean} [o.mirror] swap the hands
 * @param {boolean} [o.square] the buttons are squares, so their corners need room too
 * @param {number} [o.min] smallest button in px
 * @returns {{scale: number, safe: {left: number, top: number, right: number, bottom: number}, portrait: boolean,
 *   sticks: {left: {x: number, y: number, r: number}|null, right: {x: number, y: number, r: number}|null},
 *   buttons: Record<string, {x: number, y: number, d: number, main: boolean}>}} centre points, r radius and d diameter in px
 */
export function controlLayout({ width, height, insets = {}, slots = [], sizes = {}, left = true, right = false, size = 1, mirror = false, square = false, min = 48 }) {
  const safe = {
    left: insets.left || 0,
    top: insets.top || 0,
    right: width - (insets.right || 0),
    bottom: height - (insets.bottom || 0),
  };
  const w = safe.right - safe.left,
    h = safe.bottom - safe.top,
    portrait = h > w,
    scale = clamp(Math.min(w / 360, h / 300), 0.86, 1.2) * size,
    edge = 18 * scale,
    gap = 8,
    small = Math.max(min / 2, 28 * scale),
    r = 56 * scale;
  const flip = (x) => (mirror ? safe.left + safe.right - x : x);
  const placed = [];
  const buttons = {};
  const apart = (dx, dy) => (square ? Math.max(Math.abs(dx), Math.abs(dy)) : Math.hypot(dx, dy));
  const free = (x, y, radius) =>
    x - radius >= safe.left + 4 &&
    x + radius <= safe.right - 4 &&
    y - radius >= safe.top + 4 &&
    y + radius <= safe.bottom - 4 &&
    placed.every((p) => apart(p.x - x, p.y - y) >= p.r + radius + 5);
  const stick = (side) => {
    const inward = edge + r + (portrait ? 0 : 8 * scale);
    const s = { x: side < 0 ? safe.left + inward : safe.right - inward, y: safe.bottom - edge * 0.8 - r, r };
    placed.push(s);
    return s;
  };
  const sticks = { left: left ? stick(-1) : null, right: right ? stick(1) : null };

  // One thumb: a main control in the corner and rings around it. side 1 is the right hand, -1 the left.
  const hand = (side, wanted) => {
    if (!wanted.length) return;
    const around = side > 0 ? sticks.right : sticks.left;
    const pairs = side < 0 && !around; // no stick: two equal columns, right for left / right / up / down
    const main = around ? r : Math.max(min / 2, (pairs ? 33 : 38) * scale * (sizes[wanted[0]] || 1));
    const x0 = around ? around.x : side > 0 ? safe.right - edge - main : safe.left + edge + main;
    const y0 = around ? around.y : safe.bottom - edge - main;
    const rings = [0, Math.max(main + small + gap + 2, (2 * small + gap) / 0.765)];
    for (let i = 2; i < 6; i++) rings[i] = rings[i - 1] + 2 * small + gap;
    const arc = arcs[(around ? 'stick' : '') + (around ? (portrait ? 'Portrait' : 'Landscape') : portrait ? 'portrait' : 'landscape')];
    const spot = (ring, angle) => {
      const a = (angle * Math.PI) / 180,
        cos = Math.cos(a),
        sin = Math.sin(a),
        d = rings[ring] / (square ? apart(cos, sin) : 1);
      return { x: x0 - side * cos * d, y: y0 - sin * d };
    };
    for (const slot of wanted) {
      const key = slot.slice(-1);
      const isMain = key === 'a' && !around && !pairs;
      const radius = isMain ? main : Math.max(min / 2, (pairs ? 33 : 28) * scale * (sizes[slot] || 1));
      const [ring, angle] = arc[key];
      let at = spot(ring, angle);
      if (pairs) {
        const i = 'abcdefgh'.indexOf(key),
          step = 2 * Math.max(main, radius) + gap;
        at = { x: x0 + (i % 2) * step, y: y0 - (i >> 1) * step };
      }
      if (!free(at.x, at.y, radius)) {
        // The designed place is taken or outside. Walk along the arcs and take the closest free one.
        let best = null,
          cost = Infinity;
        for (let i = 1; i < 6; i++)
          for (let a = 0; a <= 110; a += 5) {
            const p = spot(i, a),
              c = Math.hypot(p.x - at.x, p.y - at.y) + i * 6;
            if (c < cost && free(p.x, p.y, radius)) [best, cost] = [p, c];
          }
        at = best || { x: clamp(at.x, safe.left + radius, safe.right - radius), y: clamp(at.y, safe.top + radius, safe.bottom - radius) };
      }
      placed.push({ x: at.x, y: at.y, r: radius });
      buttons[slot] = { x: at.x, y: at.y, d: radius * 2, main: isMain };
    }
  };
  const pick = (test) => slots.filter((s) => test.test(s)).sort();
  hand(1, pick(/^[a-h]$/));
  hand(-1, pick(/^l[a-h]$/));
  const top = Math.max(min / 2, 24 * scale);
  let x = safe.right - edge * 0.7 - top;
  for (const slot of pick(/^t[a-h]$/)) {
    const y = safe.top + 8 + top;
    while (x > safe.left + top && !free(x, y, top)) x -= 4;
    placed.push({ x, y, r: top });
    buttons[slot] = { x, y, d: top * 2, main: false };
    x -= 2 * top + gap;
  }
  for (const c of [...Object.values(buttons), sticks.left, sticks.right]) if (c) c.x = flip(c.x);
  if (mirror) [sticks.left, sticks.right] = [sticks.right, sticks.left];
  return { scale, safe, portrait, sticks, buttons };
}

/* ------------------------------------------------------------------------------------------------------------------ *
 * Icons. 24 x 24, drawn for this module.
 * ------------------------------------------------------------------------------------------------------------------ */

const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
const ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const path = (d) => `<path d="${d}"/>`;
const solid = (d) => `<path d="${d}" fill="currentColor"/>`;

/** Built-in icons by name, as SVG content for a 24 x 24 view box. Use them with button: { icon: 'jump' }. */
export const icons = /* @__PURE__ */ (() => ({
  up: path('M12 19.5V5M5.5 11.5 12 5l6.5 6.5'),
  down: path('M12 4.5V19M5.5 12.5 12 19l6.5-6.5'),
  left: path('M19.5 12H5M11.5 5.5 5 12l6.5 6.5'),
  right: path('M4.5 12H19M12.5 5.5 19 12l-6.5 6.5'),
  jump: path('M12 15.5V4M6.3 9.5 12 3.8l5.7 5.7M5.5 20.2h13'),
  dash: path('M4.5 5.5 11 12l-6.5 6.5M12.5 5.5 19 12l-6.5 6.5'),
  sprint: path('M3 7.5h6M2 12h5.5M3 16.5h6M12.5 5.5 19 12l-6.5 6.5'),
  crouch: path('M5.5 5 12 11l6.5-6M5.5 12.5 12 18.5l6.5-6'),
  aim: ring(12, 12, 6.5) + path('M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5'),
  shoot: solid('M12 2.5c2.6 2.1 3.7 4.7 3.7 7.7v5.3H8.3v-5.3c0-3 1.1-5.6 3.7-7.7z') + path('M8.3 19.8h7.4'),
  bow: path('M8 3.2c8.6 2.6 8.6 15 0 17.6M8 3.2v17.6M2.5 12H21M17.3 8.3 21 12l-3.7 3.7'),
  sword: path('M20 4l-1 5.2-8.8 8.8-4.2-4.2L14.8 5zM4.8 12.8l6.4 6.4M7.3 16.7 3.8 20.2'),
  shield: path('M12 3.2 19 5.8v5.5c0 4.5-2.9 7.8-7 9.5-4.1-1.7-7-5-7-9.5V5.8z'),
  fist: path('M6 10.5V8.2a1.9 1.9 0 0 1 3.8 0M9.8 9V6.7a1.9 1.9 0 0 1 3.8 0V9M13.6 9V7.2a1.9 1.9 0 0 1 3.8 0v5.6c0 4.2-2.2 6.7-5.7 6.7S6 17.3 6 13.8v-3.3M6 13h5.5'),
  bomb: solid('M10.3 8.2a6.3 6.3 0 1 0 .01 0z') + path('M14.7 9.6l2-2.3c1-1.2 2.4-1.4 3.3-.4M20 3.2v.6'),
  fire: solid('M12.8 1.8c.4 3 1.7 4.5 3 6.1.5-.7.8-1.5.9-2.4 2 2.3 3 5 3 8.2 0 4.7-3.4 8-7.7 8s-7.7-3.2-7.7-7.8c0-3.2 1.5-5.5 3.4-7.5.2 1.7.7 2.9 1.5 3.7.2-3.4 1.3-6.2 3.6-8.3z') + '<path d="M12.2 12.3c1.9 1.7 2.9 3 2.9 4.8a3 3 0 0 1-6 0c0-1.9 1.1-3.2 3.1-4.8z" fill="#10141e" stroke="none" opacity=".6"/>',
  bolt: solid('M13.8 2.5 5 13.7h5.9L9.7 21.5l9.3-11.7h-6.2z'),
  snow: path('M12 2.8v18.4M4 7.4l16 9.2M20 7.4 4 16.6M9.5 4.3 12 6.5l2.5-2.2M9.5 19.7l2.5-2.2 2.5 2.2'),
  star: solid('M12 2.9l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3-5.6-3-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z'),
  heart: solid('M12 20.3S3.7 15.3 3.7 9.2A4.5 4.5 0 0 1 12 6.8a4.5 4.5 0 0 1 8.3 2.4c0 6.1-8.3 11.1-8.3 11.1z'),
  heal: path('M9.3 4h5.4v5.3H20v5.4h-5.3V20H9.3v-5.3H4V9.3h5.3z'),
  potion: path('M9.5 3h5M10.3 3v5.2L5.7 16a3.3 3.3 0 0 0 2.9 5h6.8a3.3 3.3 0 0 0 2.9-5l-4.6-7.8V3') + solid('M7.6 14.8h8.8l1 1.9a2 2 0 0 1-1.8 2.9H8.4a2 2 0 0 1-1.8-2.9z'),
  use: path('M9.3 12.8V5.3a1.8 1.8 0 0 1 3.6 0V10l4.3.9c1.4.3 2.2 1.4 2 2.8l-.6 3.7c-.3 2-1.7 3.3-3.7 3.3h-2.3c-1.4 0-2.6-.6-3.4-1.7l-3.4-4.5c-.6-.8-.4-1.8.3-2.3.7-.5 1.7-.4 2.3.3z'),
  grab: path('M7.5 12.5V7.3a1.6 1.6 0 0 1 3.2 0M10.7 10.5V5.4a1.6 1.6 0 0 1 3.2 0v5.1M13.9 10.5V6.7a1.6 1.6 0 0 1 3.2 0v6.5c0 4.6-2.1 7.3-5.5 7.3-2.7 0-4.2-1.2-5.4-3.5l-2-3.7c-.4-.8-.1-1.7.6-2.1.8-.4 1.6-.1 2.1.6l.6.9'),
  reload: path('M19.5 12a7.5 7.5 0 1 1-2.3-5.4M19.7 3.2v4.6h-4.6'),
  swap: path('M4 8.3h14.5M15 4.8l3.5 3.5L15 11.8M20 15.7H5.5M9 12.2l-3.5 3.5L9 19.2'),
  kick: ring(12, 12, 8.8) + solid('M12 8.2l3.7 2.7-1.4 4.3H9.7l-1.4-4.3z') + path('M12 8V3.6M15.8 10.8l4.3-1.5M14.4 15.4l2.7 3.6M9.6 15.4 6.9 19M8.2 10.8 3.9 9.3'),
  pass: ring(5.8, 12, 2.8) + path('M11.5 12h9M16.3 7.5l4.5 4.5-4.5 4.5'),
  hammer: solid('M5 6.6 9.6 3.5h7l3 3.7-3.2 2.6-2.1-1.7h-2.7L9.7 9.8z') + path('M12.2 9.5 11 20.5'),
  bag: path('M5.5 8.5h13l1 11.5h-15zM8.8 8.5V7a3.2 3.2 0 0 1 6.4 0v1.5'),
  coin: ring(12, 12, 8.8) + solid('M12 7.6l1.4 2.8 3.1.5-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.5z'),
  flag: path('M6 21V3.5') + solid('M6 4.3c4-2 7 1.8 12.5 0v8.5C13 14.6 10 10.8 6 12.8z'),
  map: path('M9 4.5 3.8 6.8v12.7L9 17.2l6 2.3 5.2-2.3V4.5L15 6.8zM9 4.5v12.7M15 6.8v12.7'),
  trophy: path('M8 4h8v5.5a4 4 0 0 1-8 0zM8 5.5H4.5c0 3.5 1.2 5 3.8 5.3M16 5.5h3.5c0 3.5-1.2 5-3.8 5.3M12 13.5V17M8.3 20.2h7.4M10 17h4'),
  smile: ring(12, 12, 8.8) + path('M8 14.2c1 1.5 2.3 2.2 4 2.2s3-.7 4-2.2') + dot(9, 9.7, 1.3) + dot(15, 9.7, 1.3),
  chat: path('M4 5.5h16v11h-8.5L7 20.3v-3.8H4z'),
  horn: path('M4 9.8v4.4h3.5l8.5 4.3v-13L7.5 9.8zM19 9.5c1 1.6 1 3.4 0 5'),
  eye: path('M2.8 12c2.3-4 5.4-6 9.2-6s6.9 2 9.2 6c-2.3 4-5.4 6-9.2 6s-6.9-2-9.2-6z') + dot(12, 12, 2.8),
  wing: path('M3.5 17.5C4 9.5 9.5 5 20.5 4.5c0 3-1.2 5-3.2 6 .2 2.2-1.2 3.7-3.3 4.2-.7 2.2-4.8 3.8-10.5 2.8zM3.5 20.5 9 13'),
  magnet: path('M5 4.5h4.3v7.3a2.7 2.7 0 0 0 5.4 0V4.5H19v7.3a7 7 0 0 1-14 0zM5 8.5h4.3M14.7 8.5H19'),
  skull: path('M12 3.5c4.5 0 7.7 3 7.7 7 0 2.6-1.2 4.5-3.2 5.7v3.3h-9v-3.3c-2-1.2-3.2-3.1-3.2-5.7 0-4 3.2-7 7.7-7zM10.5 19.5V17M13.5 19.5V17') + dot(9, 11, 1.7) + dot(15, 11, 1.7),
  crown: path('M4.3 17 2.8 7.3l5.1 4L12 4.8l4.1 6.5 5.1-4L19.7 17zM5 20.6h14'),
  wind: path('M3 9h11.2a2.9 2.9 0 1 0-2.7-3.9M3 13.4h15a2.9 2.9 0 1 1-2.7 3.9M3 17.8h7'),
  boot: path('M7 3.5h6v7.3l5 2.2c1.6.7 2.5 1.9 2.5 3.5V20H7zM7 16.5h13.4M9.5 7H13'),
  gem: path('M7.5 4h9L21 9.4 12 20.5 3 9.4zM3 9.4h18M9.3 9.4 12 20l2.7-10.6L12 4z'),
  clock: ring(12, 12, 8.8) + path('M12 7v5.3l3.4 2.1'),
  lock: path('M5.8 10.5h12.4v10H5.8zM8.4 10.5V7.7a3.6 3.6 0 0 1 7.2 0v2.8M12 14.5v2'),
  key: ring(7.5, 12, 4.2) + path('M11.7 12H21M17.3 12v3.4M20.7 12v2.6'),
  box: path('M12 3.3l8 4.1v9.2l-8 4.1-8-4.1V7.4zM4 7.4l8 4.1 8-4.1M12 11.5v9.2'),
  axe: path('M13.2 7 4.6 20.6M10 5.4C12.6 2.5 17 2 20.3 4c-1 2.5-.7 4.2.2 7-3.7.7-7.3-.7-9.3-3.7z'),
  rocket: path('M13.3 4.7c2.4-1.4 4.7-1.7 7-1.2.5 2.3.2 4.6-1.2 7L13 16.6 7.4 11zM8.6 9.6l-4 .4-2 3.2 4.3.9M14.4 15.4l-.4 4-3.2 2-.9-4.3M6.5 17.5 3.5 20.5') + dot(15.6, 8.4, 1.4),
  drop: path('M12 3c3 4 6.3 7.2 6.3 11.3a6.3 6.3 0 0 1-12.6 0C5.7 10.2 9 7 12 3z'),
  leaf: path('M20 4C10 4.3 4.5 7.8 4.5 13.8c0 3.2 2.2 5.4 5.4 5.4C16.7 19.2 20 13 20 4zM3.8 21c2-4.7 5.3-8.2 9.7-10.3'),
  paw: dot(5.6, 11, 1.9) + dot(9.6, 6.6, 2) + dot(14.4, 6.6, 2) + dot(18.4, 11, 1.9) + solid('M12 12c2.8 0 5 3 5 5.3 0 1.9-1.5 2.8-3 2.5-1.5-.3-2.5-.3-4 0-1.5.3-3-.6-3-2.5C7 15 9.2 12 12 12z'),
  sun: ring(12, 12, 4.2) + path('M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6'),
  moon: path('M20 14.3A8.5 8.5 0 1 1 9.7 4a6.9 6.9 0 0 0 10.3 10.3z'),
  sparkle: solid('M11 4l1.9 6.1L19 12l-6.1 1.9L11 20l-1.9-6.1L3 12l6.1-1.9zM18.5 3l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z'),
  wave: path('M2.5 9c3.2-3.2 6.3 3.2 9.5 0s6.3 3.2 9.5 0M2.5 15.5c3.2-3.2 6.3 3.2 9.5 0s6.3 3.2 9.5 0'),
  gear: ring(12, 12, 6) + dot(12, 12, 2) + path('M12 6V2.8M12 21.2V18M6 12H2.8M21.2 12H18M7.8 7.8 5.5 5.5M18.5 18.5l-2.3-2.3M16.2 7.8l2.3-2.3M5.5 18.5l2.3-2.3'),
  home: path('M3.8 11.5 12 4l8.2 7.5M6.3 9.5V20h11.4V9.5M10 20v-5.5h4V20'),
  menu: path('M4.5 6.5h15M4.5 12h15M4.5 17.5h15'),
  pause: path('M8.5 5.5v13M15.5 5.5v13'),
  play: solid('M7.5 4.5 19 12 7.5 19.5z'),
  check: path('M4.5 12.8 9.8 18 19.5 6.5'),
  close: path('M6 6l12 12M18 6 6 18'),
  plus: path('M12 5v14M5 12h14'),
  minus: path('M5 12h14'),
}))();
// Other names for the same picture, so that the icon names of stage.js work here too.
const same = { hand: 'grab', tap: 'use', target: 'aim', ball: 'kick', refresh: 'reload', arrow: 'right', x: 'close', list: 'menu', sound: 'horn', boost: 'sprint', run: 'sprint', punch: 'fist', attack: 'sword', block: 'shield', heavy: 'hammer' };

/* ------------------------------------------------------------------------------------------------------------------ *
 * Look of the touch controls. Lives in a shadow root, so the CSS of the game cannot break it. Theme with variables.
 * ------------------------------------------------------------------------------------------------------------------ */

const css = `
:host{
  --ink:var(--in-ink,var(--k-ink,var(--st-hud-ink,#fff)));--accent:var(--in-accent,var(--st-accent,#ffd257));--on-accent:var(--in-on-accent,var(--st-on,#1c1408));
  --fill:var(--in-fill,var(--k-fill,var(--st-hud,rgb(13 16 25/.6))));--line:var(--in-line,var(--k-line,rgb(255 255 255/.36)));--shadow:var(--in-shadow,rgb(0 0 0/.34));
  --radius:var(--in-radius,var(--st-rab,50%));
  all:initial;position:absolute!important;inset:0!important;width:auto!important;height:auto!important;margin:0!important;padding:0!important;border:0!important;
  display:block!important;overflow:hidden!important;pointer-events:none!important;z-index:var(--in-z,5);direction:ltr!important;contain:layout style;
  transform:none!important;background:none!important;box-sizing:border-box!important;
  opacity:0!important;visibility:hidden!important;transition:opacity .2s,visibility 0s .2s;color:var(--ink)!important;
  font:600 14px/1 var(--in-font,var(--st-body,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif))!important;letter-spacing:0!important;word-spacing:0!important;
  text-align:center!important;text-transform:none!important;text-indent:0!important;white-space:normal!important;text-shadow:none!important;
  -webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
:host(.on){opacity:var(--in-opacity,1)!important;visibility:visible!important;transition:opacity .2s}
:host(.on.idle){opacity:.45!important}
*{box-sizing:border-box}
[hidden]{display:none!important}
button{all:unset;box-sizing:border-box;position:absolute;left:0;top:0;width:var(--d);height:var(--d);
  transform:translate(calc(var(--x) - 50%),calc(var(--y) - 50%));border-radius:var(--radius);pointer-events:auto;touch-action:none;cursor:pointer;
  color:var(--tint-ink,var(--ink));-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
:host(:not(.on)) button{pointer-events:none}
.face{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--d)*.035);
  border-radius:var(--radius);border:max(1.5px,calc(var(--d)*.028)) solid var(--tint-line,var(--line));
  background:radial-gradient(110% 90% at 50% 0%,rgb(255 255 255/.17),rgb(255 255 255/0) 60%),var(--tint,var(--fill));
  box-shadow:0 calc(var(--d)*.06) calc(var(--d)*.2) var(--shadow),inset 0 1px 0 rgb(255 255 255/.22),inset 0 calc(var(--d)*-.08) calc(var(--d)*.16) rgb(0 0 0/.16);
  transition:transform .16s cubic-bezier(.3,1.8,.5,1),filter .16s,opacity .2s;overflow:hidden}
.main .face{--tint-line:var(--in-main-line,var(--k-main-line,rgb(255 255 255/.55)));background:linear-gradient(180deg,rgb(255 255 255/.28),rgb(255 255 255/0) 58%),var(--tint,var(--accent))}
.main{color:var(--tint-ink,var(--on-accent))}
.icon{display:flex;align-items:center;justify-content:center;width:calc(var(--d)*.46);height:calc(var(--d)*.46);
  font-size:calc(var(--d)*.4);filter:drop-shadow(0 1px 1.5px var(--icon-shadow,rgb(0 0 0/.35)))}
.main .icon{--icon-shadow:rgb(255 255 255/.25)}
.icon:empty,.label:empty{display:none}
.icon svg,.icon img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none;-webkit-user-drag:none}
.icon svg{overflow:visible}
.label{max-width:calc(var(--d)*.94);font-size:clamp(9px,calc(var(--d)*var(--fit,.17)),15px);font-weight:750;letter-spacing:.01em;white-space:nowrap;
  text-shadow:0 1px 2px var(--label-shadow,rgb(0 0 0/.45))}
.main .label{--label-shadow:rgb(255 255 255/.2)}
.icon:empty+.label{font-size:clamp(11px,calc(var(--d)*var(--fit-alone,.24)),20px)}
.icon:not(:empty)+.label:not(:empty){margin-bottom:calc(var(--d)*-.02)}
.has-both .icon{width:calc(var(--d)*.4);height:calc(var(--d)*.4)}
.ripple{position:absolute;inset:0;border-radius:var(--radius);border:2px solid var(--tint-line,var(--ink));opacity:0;pointer-events:none}
.down .face{--tint-line:var(--accent);transform:scale(.9);filter:brightness(1.28) saturate(1.1);transition-duration:.05s}
.main.down .face{--tint-line:#fff}
.down .ripple{animation:ripple .42s ease-out}
.off .face{opacity:.42;filter:grayscale(.8)}
.nope .face{animation:nope .26s}
.cool{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg) scaleY(-1);border-radius:var(--radius);overflow:hidden;opacity:0;pointer-events:none}
.cooling .cool{opacity:1;background:rgb(5 7 12/.38)}
.cool circle{fill:none;stroke:rgb(5 7 12/.66);stroke-width:72;stroke-dasharray:100 100}
.cooling .icon,.cooling .label{opacity:.5}
.ready .face{animation:ready .45s ease-out}
.secs{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:calc(var(--d)*.36);font-weight:800;color:#fff;
  text-shadow:0 1px 3px #000,0 0 8px rgb(0 0 0/.7);font-variant-numeric:tabular-nums;pointer-events:none}
.secs:empty{display:none}
.charge{position:absolute;inset:calc(var(--d)*-.09);width:calc(var(--d)*1.18);height:calc(var(--d)*1.18);opacity:0;pointer-events:none;transition:opacity .15s}
.charge rect{fill:none;stroke:var(--accent);stroke-width:7;stroke-linecap:round;stroke-dasharray:100 100;filter:drop-shadow(0 0 3px var(--accent))}
.main .charge rect{stroke:var(--ink);filter:drop-shadow(0 0 3px var(--ink))}
.charging .charge{opacity:1}
.count{position:absolute;right:calc(var(--d)*-.04);top:calc(var(--d)*-.04);min-width:max(18px,calc(var(--d)*.34));height:max(18px,calc(var(--d)*.34));
  padding:0 5px;display:flex;align-items:center;justify-content:center;border-radius:99px;background:var(--accent);color:var(--on-accent);
  font-size:max(11px,calc(var(--d)*.2));font-weight:800;font-variant-numeric:tabular-nums;box-shadow:0 0 0 1.5px rgb(10 12 18/.55),0 1px 4px var(--shadow);pointer-events:none}
.main .count{background:#fff;color:#10131a}
.count:empty{display:none}
.glow::before{content:'';position:absolute;inset:-5px;border-radius:var(--radius);box-shadow:0 0 0 2.5px var(--accent),0 0 18px 5px var(--accent);animation:glow 1.1s ease-in-out infinite alternate;pointer-events:none}
.aimpad{position:absolute;left:50%;top:50%;width:var(--range);height:var(--range);margin:calc(var(--range)/-2);border-radius:50%;pointer-events:none;opacity:0;transform:scale(.6);
  background:radial-gradient(circle,rgb(255 255 255/.03) 30%,rgb(255 255 255/.13));border:2px solid rgb(255 255 255/.55);
  box-shadow:0 0 0 1.5px rgb(10 12 18/.2),inset 0 0 0 1px rgb(10 12 18/.14);transition:opacity .12s,transform .16s cubic-bezier(.3,1.5,.5,1)}
.aiming{z-index:3}
.aiming .aimpad{opacity:1;transform:none}
.aimknob{position:absolute;left:50%;top:50%;width:calc(var(--d)*.62);height:calc(var(--d)*.62);margin:calc(var(--d)*-.31);border-radius:50%;pointer-events:none;opacity:0;
  background:radial-gradient(circle at 50% 25%,#fff,rgb(226 232 242));box-shadow:0 3px 12px rgb(0 0 0/.42);transform:translate(var(--ax,0),var(--ay,0))}
.aimed .aimknob{opacity:.96}
.aimed .face{filter:brightness(.72)}
.aimed .icon,.aimed .label{opacity:0}
.cross{position:absolute;inset:26%;opacity:0;pointer-events:none;color:#fff}
.aimed .cross{opacity:.92}
.cancelling .face{--tint:rgb(214 48 49/.92);--tint-line:#fff;filter:none}
.cancelling .aimknob{opacity:0}
.cancelling .aimpad{border-color:rgb(255 96 88/.8)}
.stick{position:absolute;left:0;top:0;width:calc(var(--r)*2);height:calc(var(--r)*2);margin:calc(var(--r)*-1);pointer-events:none;
  transform:translate(var(--x),var(--y));transition:opacity .2s;opacity:.74}
.stick.back{transition:transform .22s cubic-bezier(.2,.9,.3,1),opacity .2s}
.stick.held{opacity:1;z-index:2;transition:opacity .08s}
.base{position:absolute;inset:0;box-sizing:border-box;border-radius:50%;border:1.5px solid var(--line);
  background:radial-gradient(circle,rgb(255 255 255/.02) 40%,rgb(255 255 255/.12) 100%),var(--in-stick-fill,rgb(14 17 24/.36));
  box-shadow:0 4px 18px var(--shadow),inset 0 0 0 calc(var(--r)*.17) rgb(255 255 255/.045)}
.base svg{position:absolute;inset:4%;width:92%;height:92%;opacity:.6}
.beam{position:absolute;inset:0;border-radius:50%;opacity:0;transform:rotate(var(--turn,0rad));
  background:radial-gradient(circle at 50% -6%,var(--ink),transparent 46%);-webkit-mask:radial-gradient(circle closest-side,transparent 78%,#000 80%);mask:radial-gradient(circle closest-side,transparent 78%,#000 80%)}
.stick.held .beam{opacity:calc(var(--mag,0)*.85)}
.stick.ringed .beam{opacity:1;background:radial-gradient(circle at 50% -6%,var(--accent) 30%,transparent 62%)}
.stick.ringed .base{border-color:var(--accent);box-shadow:0 4px 18px var(--shadow),0 0 16px -2px var(--accent)}
.knob{position:absolute;left:50%;top:50%;width:calc(var(--r)*.86);height:calc(var(--r)*.86);margin:calc(var(--r)*-.43);border-radius:50%;
  background:var(--in-knob,radial-gradient(circle at 50% 18%,rgb(255 255 255/.98),rgb(214 221 233/.94) 72%));
  box-shadow:0 4px 12px rgb(0 0 0/.4),inset 0 -3px 6px rgb(20 30 50/.16);transform:translate(var(--kx,0px),var(--ky,0px));transition:transform .16s cubic-bezier(.3,1.6,.5,1)}
.stick:not(.held) .knob{opacity:.8}
.stick.held,.stick.held .knob{will-change:transform}
.stick.held .knob{transition:none}
.stick.ringed .knob{box-shadow:0 0 0 3px var(--accent),0 4px 14px rgb(0 0 0/.4)}
/* The skins of stage.js. Without a stage none of this applies. */
:host([data-skin=comic]){--k-line:#17131f;--k-main-line:#17131f}
:host([data-skin=comic]) .face{border-width:max(2.5px,calc(var(--d)*.045));background:var(--tint,var(--fill));box-shadow:calc(var(--d)*.04) calc(var(--d)*.055) 0 rgb(23 19 31/.85)}
:host([data-skin=comic]) .main .face,:host([data-skin=comic]) .down .face{background:var(--tint,var(--accent))}
:host([data-skin=comic]) .base{border:3px solid #17131f;background:rgb(255 255 255/.5);box-shadow:none}
:host([data-skin=comic]) .knob{border:3px solid #17131f;background:#fff;box-shadow:2px 3px 0 rgb(23 19 31/.85)}
:host([data-skin=comic]) .count{border:2px solid #17131f;box-shadow:none}
:host([data-skin=parchment]){--k-fill:radial-gradient(circle at 40% 28%,#8d6234,#4a2f15 75%);--k-ink:#fbe7b8;--k-line:#d9ac58;--k-main-line:#efcf8a}
:host([data-skin=parchment]) .face{border-width:max(2px,calc(var(--d)*.04));box-shadow:0 0 0 max(1.5px,calc(var(--d)*.028)) #2f1a08,0 calc(var(--d)*.09) calc(var(--d)*.2) rgb(0 0 0/.5),inset 0 0 0 1.5px rgb(47 26 8/.8)}
:host([data-skin=parchment]) .base{border:3px solid #d9ac58;background:radial-gradient(circle,rgb(60 36 14/.3),rgb(60 36 14/.62));box-shadow:0 0 0 2px #2f1a08,0 6px 16px rgb(0 0 0/.4),inset 0 0 0 1.5px rgb(47 26 8/.8)}
:host([data-skin=parchment]) .knob{background:radial-gradient(circle at 42% 28%,#fbe7b8,#c9963f 62%,#8a5d1f);box-shadow:0 0 0 2px #2f1a08,0 4px 10px rgb(0 0 0/.5)}
:host([data-skin=arcade]){--k-fill:#4a50bd;--k-ink:#fff;--k-line:#0b0a24;--k-main-line:#0b0a24}
:host([data-skin=arcade]) .face{border-width:3px;background:var(--tint,var(--fill));box-shadow:inset -4px -4px 0 rgb(8 6 50/.42),inset 4px 4px 0 rgb(255 255 255/.32)}
:host([data-skin=arcade]) .main .face{background:var(--tint,var(--accent))}
:host([data-skin=arcade]) .down .face{transform:translateY(4px)}
:host([data-skin=arcade]) :is(.base,.knob,.count){border-radius:0}
:host([data-skin=arcade]) .base{border:4px solid #0b0a24;background:rgb(21 21 58/.66);box-shadow:inset 0 0 0 3px rgb(127 134 242/.55)}
:host([data-skin=arcade]) .beam{display:none}
:host([data-skin=arcade]) .knob{border:3px solid #0b0a24;background:#e6e8ff;box-shadow:inset -4px -4px 0 #9aa0d8,inset 4px 4px 0 #fff}
:host([data-skin=soft]){--k-fill:linear-gradient(#fff,#eee6ff);--k-line:rgb(255 255 255/.95);--k-main-line:rgb(255 255 255/.8)}
:host([data-skin=soft]) .face{box-shadow:inset 0 calc(var(--d)*-.08) 0 rgb(122 92 200/.2),0 calc(var(--d)*.08) calc(var(--d)*.2) rgb(90 60 170/.38)}
:host([data-skin=soft]) :not(.main)>.face>.icon{color:var(--accent);filter:none}
:host([data-skin=soft]) .label{text-shadow:none}
:host([data-skin=soft]) .base{border:3px solid rgb(255 255 255/.95);background:rgb(255 255 255/.42);box-shadow:0 6px 16px rgb(90 60 170/.28)}
:host([data-skin=soft]) .knob{background:linear-gradient(#fff,#ffe6f1);box-shadow:inset 0 -5px 0 rgb(122 92 200/.2),0 5px 12px rgb(90 60 170/.38)}
:host([data-skin=neon]) .face{border:0;border-radius:0;clip-path:polygon(28% 0,72% 0,100% 28%,100% 72%,72% 100%,28% 100%,0 72%,0 28%);background:linear-gradient(160deg,var(--accent),var(--st-accent2,#ff2bd1))}
:host([data-skin=neon]) .face::before{content:'';position:absolute;inset:max(2px,calc(var(--d)*.035));clip-path:inherit;background:var(--tint,radial-gradient(circle,#24105e,#0c0528))}
:host([data-skin=neon]) .main .face::before{background:var(--tint,linear-gradient(160deg,var(--accent),color-mix(in srgb,var(--accent) 62%,#0c0528)))}
:host([data-skin=neon]) :is(.icon,.label){position:relative}
:host([data-skin=neon]) button{filter:drop-shadow(0 0 5px color-mix(in srgb,var(--accent) 45%,transparent))}
:host([data-skin=neon]) .base{border:2px solid var(--accent);background:radial-gradient(circle,rgb(36 16 94/.35),rgb(12 5 40/.72));box-shadow:0 0 14px -2px var(--accent)}
:host([data-skin=neon]) .knob{border:2px solid var(--accent);background:radial-gradient(circle,#3a1c8c,#140936);box-shadow:0 0 12px var(--accent)}
@keyframes ripple{0%{opacity:.9;transform:scale(.92)}to{opacity:0;transform:scale(1.42)}}
@keyframes ready{0%{filter:brightness(2.2)}to{filter:none}}
@keyframes nope{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
@keyframes glow{0%{opacity:.35;transform:scale(.97)}to{opacity:.95;transform:scale(1.03)}}
@media(prefers-reduced-motion:reduce){*,*::before{animation:none!important;transition:none!important}.glow::before{opacity:.8}}
`;

const ticks =
  '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M45.5 14.5 50 10l4.5 4.5M45.5 85.5 50 90l4.5-4.5M14.5 45.5 10 50l4.5 4.5M85.5 45.5 90 50l-4.5 4.5"/></svg>';
const has = (table, key) => typeof key === 'string' && !!table && Object.prototype.hasOwnProperty.call(table, key);
const svg = (body) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';

/* ------------------------------------------------------------------------------------------------------------------ *
 * The input layer
 * ------------------------------------------------------------------------------------------------------------------ */

/**
 * @typedef {object} ButtonOptions
 * @property {string} [slot] a-h around the right thumb (a is the big main button), la-lh left, ta-td top row
 * @property {string} [label] short text, best under 8 letters
 * @property {string|Node} [icon] a name from `icons` or options.icons, SVG markup, an image URL (data:, blob: or a file path)
 *   or an emoji
 * @property {boolean|'toggle'} [hold] true: made to be kept pressed (charge, fire, block). Dragging from it also turns
 *   the camera. 'toggle': tap on, tap off
 * @property {boolean} [aim] drag from the button to choose a direction, lift to use it, drag back to cancel
 * @property {(x: number, y: number, cancel: boolean, done: boolean) => void} [onAim] live direction of an aim button
 * @property {boolean} [look] force dragging from the button to turn the camera on or off
 * @property {string} [color] CSS background of this button
 * @property {number} [size] 1 is normal
 * @property {boolean} [visible]
 * @property {boolean} [disabled] dimmed, a tap only fires the 'denied' event
 * @property {boolean} [glow] pulsing ring: "use me now"
 * @property {number|string|null} [count] small badge, for ammo or charges
 * @property {number|[number, number]} [cooldown] seconds left, or [left, total]. Counts down by itself, 0 clears it
 * @property {number} [charge] 0..1 ring around the button
 */

/**
 * @typedef {object} ActionOptions
 * @property {string|string[]} [keys] 'Space', 'KeyE', 'e', 'Shift', 'Mouse0', 'RMB', 'WheelUp', ...
 * @property {number|number[]} [mouse] mouse button, same as the key 'Mouse<n>': 0 left, 1 middle, 2 right
 * @property {number|string|(number|string)[]} [pad] gamepad button index or name: 'A', 'RT', 'L3', ...
 * @property {ButtonOptions} [button] on-screen button for touch
 */

/**
 * @typedef {object} Frame What happened since the previous poll. The object is reused, copy what you keep.
 * @property {number} dt seconds
 * @property {'keyboard'|'touch'|'gamepad'} device last used device. The mouse counts as keyboard
 * @property {{x: number, y: number, mag: number, ring: boolean}} move unit circle, y down. ring: stick pushed to the rim
 * @property {{dx: number, dy: number, px: number, py: number}} look radians to turn (yaw -= dx, pitch -= dy) with
 *   sensitivity and inversion applied, and the raw drag in CSS px for panning a map
 * @property {{x: number, y: number, mag: number, action: string|null, cancel: boolean}} aim direction from an aim
 *   button, the right stick or the mouse around aimFrom(). mag 0: no direction, use auto aim or the facing
 * @property {{x: number, y: number, nx: number, ny: number, down: boolean, pressed: boolean, released: boolean,
 *   dx: number, dy: number, over: boolean, type: string}} pointer free cursor or finger in px on the surface, nx/ny for a
 *   Raycaster, dx/dy offset from where it went down
 * @property {number} wheel notches, positive is down
 * @property {number} zoom factor from wheel, trackpad and pinch. Above 1 zooms in
 * @property {{x: number, y: number, nx: number, ny: number, count: number, type: string, zone: string}|null} tap
 * @property {{dir: 'left'|'right'|'up'|'down', dx: number, dy: number, speed: number, x: number, y: number}|null} swipe
 * @property {(action: string) => boolean} down held now, or tapped since the last poll
 * @property {(action: string) => boolean} pressed went down
 * @property {(action: string) => boolean} released went up
 * @property {(action: string) => boolean} cancelled released because focus was lost or the touch was cancelled
 */

/**
 * Create the input layer. Listeners start at once, nothing runs before this call.
 * @param {HTMLElement} surface play area, normally the canvas. Drags, taps and floating sticks start here
 * @param {object} [options]
 * @param {HTMLElement} [options.layer] parent of the touch controls. Default: the parent of the surface
 * @param {Record<string, ActionOptions>} [options.actions]
 * @param {{move?: object|boolean, look?: object|boolean, aim?: object|boolean}} [options.axes] default { move: {} }.
 *   move: { keys: {up,down,left,right}, stick: 'left'|'right'|'full'|false, pad: 'left', fixed, ring: action, mouse }.
 *   look: { mouse: 'drag'|'lock'|'none', stick: 'drag'|'right'|false, pad: 'right', keys, sensitivity, button }.
 *   aim: { stick: 'right', pad: 'right', mouse: true, fire: action }
 * @param {{x?: boolean|number, y?: boolean|number}} [options.invert] start values for lookSign
 * @param {'auto'|'always'|'never'} [options.touch] when to show the touch controls
 * @param {{accent?: string, ink?: string, fill?: string, line?: string, onAccent?: string, radius?: string, font?: string}} [options.theme]
 * @param {Record<string, string>} [options.icons] more icons by name, 24 x 24 SVG content that is filled by default. Made for
 *   `ICONS` of stage.js
 * @param {string} [options.css] extra CSS inside the shadow root of the controls
 * @param {number} [options.size] size of the touch controls, 1 is normal
 * @param {boolean} [options.mirror] left-handed layout
 * @param {boolean} [options.haptics] short vibration on touch presses, default true
 */
export function createInput(surface, options = {}) {
  if (!surface?.addEventListener) throw new TypeError('createInput(surface): pass the canvas or the play area element');
  const doc = surface.ownerDocument,
    win = doc.defaultView,
    nav = win.navigator;
  let layer = options.layer || (surface === doc.body ? surface : surface.parentElement) || doc.body;
  if (/^(canvas|img|video)$/.test(layer.localName)) layer = layer.parentElement || doc.body; // these cannot show children
  const axes = options.axes || { move: {} };
  const config = (value, base) => (value ? { ...base, ...(value === true ? {} : value) } : null);
  const move = config(axes.move, { stick: 'left', pad: 'left' });
  const look = config(axes.look, { mouse: 'drag', stick: 'drag', pad: 'right', sensitivity: 1 });
  const aim = config(axes.aim, { stick: false, pad: look?.pad ? false : 'right', mouse: true }) || { stick: false, pad: look?.pad ? false : 'right', mouse: true };
  if (look && look.sensitivity > 0 && look.sensitivity < 0.05)
    console.warn('input: look.sensitivity is a factor and 1 is normal. ' + look.sensitivity + ' is almost nothing.');

  const stop = new AbortController();
  const on = (target, types, fn, extra) => {
    for (const type of types.split(' ')) target.addEventListener(type, fn, { signal: stop.signal, ...extra });
  };
  const listeners = new Map();
  const emit = (type, ...args) => {
    for (const fn of [...(listeners.get(type) || [])])
      try {
        fn(...args);
      } catch (error) {
        // A bug in one listener must not leave a key or a finger stuck.
        if (win.reportError) win.reportError(error);
        else console.error(error);
      }
  };

  let enabled = true,
    focused = true,
    disposed = false,
    device = 'keyboard',
    touchAt = -1e9;
  const active = () => enabled && focused && !disposed;

  /* ---- actions ---- */

  const acts = new Map();
  const readers = new Set();
  const bound = new Map(); // code -> action names
  const steer = {}; // axis -> { up: [codes], ... }
  const steering = new Set(); // codes used by an axis
  const held = new Map(); // code -> order. Physical state, also tracked while the input is disabled
  let order = 0;

  function addAction(name, config = {}) {
    const action = { name, config, codes: [], sources: new Set(), els: new Set(), button: null, toggled: false };
    for (const key of [...list(config.keys), ...list(config.mouse).map((b) => 'Mouse' + b)]) action.codes.push(...keyCodes(key));
    for (const button of list(config.pad)) action.codes.push(padCode(button));
    for (const code of action.codes) {
      if (!bound.has(code)) bound.set(code, []);
      bound.get(code).push(action);
    }
    acts.set(name, action);
    for (const r of readers) r.edge(name);
    return action;
  }
  for (const [name, config] of Object.entries(options.actions || {})) addAction(name, config || {});
  const defaults = { up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'] };
  const pads = { up: 'Pad12', down: 'Pad13', left: 'Pad14', right: 'Pad15' };
  function addSteering(axis, keys, dpad) {
    steer[axis] = {};
    for (const dir of ['up', 'down', 'left', 'right']) {
      const codes = keys === undefined ? defaults[dir].filter((c) => !bound.has(c)) : list(keys && keys[dir]).flatMap(keyCodes);
      if (dpad && !bound.has(pads[dir])) codes.push(pads[dir]);
      steer[axis][dir] = codes;
      for (const code of codes) steering.add(code);
    }
  }
  if (move) addSteering('move', move.keys, move.pad);
  if (look?.keys) addSteering('look', look.keys, false);

  function change(action, down, cancelled, vector) {
    for (const r of readers) {
      const edges = r.edge(action.name);
      if (cancelled) edges.cancel();
      else edges.push(down, false, vector);
    }
    // Whatever pressed it, also a key: every element of the action shows it.
    for (const el of action.els) {
      el.classList.toggle('down', down);
      if (down) el.setAttribute('aria-pressed', 'true');
      else el.removeAttribute('aria-pressed');
    }
    emit(down ? 'press' : 'release', action.name, { action: action.name, device, cancelled: !!cancelled, aim: vector || currentAim() });
  }
  function press(action, source, vector = null) {
    if (!active()) return false;
    const first = !action.sources.size;
    action.sources.add(source);
    if (first) change(action, true, false, vector);
    return first;
  }
  function release(action, source, cancelled = false, vector = null) {
    if (!action.sources.delete(source) || action.sources.size) return;
    change(action, false, cancelled, vector);
  }
  function codeDown(code) {
    if (!held.has(code)) held.set(code, ++order);
    for (const action of bound.get(code) || []) press(action, code);
  }
  function codeUp(code) {
    held.delete(code);
    for (const action of bound.get(code) || []) release(action, code);
  }

  // Both directions held: the newer one wins, so changing direction never causes a dead stop.
  function direction(axis, out) {
    const dirs = steer[axis];
    const newest = (codes) => {
      let best = 0;
      for (const c of codes) best = Math.max(best, held.get(c) || 0);
      return best;
    };
    const l = newest(dirs.left),
      r = newest(dirs.right),
      u = newest(dirs.up),
      d = newest(dirs.down);
    out.x = l === r ? 0 : r > l ? 1 : -1;
    out.y = u === d ? 0 : d > u ? 1 : -1;
    if (out.x && out.y) {
      out.x *= Math.SQRT1_2;
      out.y *= Math.SQRT1_2;
    }
  }

  /* ---- shared pointer state ---- */

  const pointer = { x: 0, y: 0, down: false, sx: 0, sy: 0, over: false, type: 'mouse' };
  let signX = 1,
    signY = 1,
    origin = null, // set by aimFrom
    rect = null, // surface box
    hostRect = null,
    hostScale = 1;
  const sign = (v) => (v === true || v < 0 ? -1 : 1);
  signX = sign(options.invert?.x);
  signY = sign(options.invert?.y);

  function measure() {
    rect = surface.getBoundingClientRect();
    hostRect = host.getBoundingClientRect();
    hostScale = hostRect.width / host.offsetWidth || 1;
  }
  const surfaceSize = () => (rect || measure(), rect);
  function addLook(px, py, scale) {
    if (!look) return;
    const k = scale * look.sensitivity;
    for (const r of readers) {
      r.look.px += px;
      r.look.py += py;
      r.look.dx += px * k * signX;
      r.look.dy += py * k * signY;
    }
  }
  const lockScale = 0.0022,
    dragScale = 0.005;
  // One swipe over the short side of the screen turns about 150 degrees on every phone size.
  const touchScale = () => clamp(2.6 / Math.min(surfaceSize().width, surfaceSize().height), 0.0035, 0.0085);
  function place(clientX, clientY) {
    const r = surfaceSize();
    pointer.x = clientX - r.left;
    pointer.y = clientY - r.top;
  }
  const normal = (p) => {
    const r = surfaceSize();
    p.nx = r.width ? (p.x / r.width) * 2 - 1 : 0;
    p.ny = r.height ? 1 - (p.y / r.height) * 2 : 0;
    return p;
  };
  function pointerEdge(down, cancelled) {
    pointer.down = down;
    if (down) {
      pointer.sx = pointer.x;
      pointer.sy = pointer.y;
    }
    for (const r of readers) cancelled ? r.pointer.cancel() : r.pointer.push(down);
  }
  function addZoom(factor) {
    for (const r of readers) r.zoom *= factor;
  }
  function gesture(type, value) {
    for (const r of readers) {
      r[type].push(value);
      if (r[type].length > 4) r[type].shift();
    }
    emit(type, value);
  }
  let lastTap = null;
  function tap(x, y, type, zone) {
    const t = now();
    const again = lastTap && t - lastTap.t < 400 && Math.hypot(lastTap.x - x, lastTap.y - y) < 32; // release to release
    lastTap = { t, x, y, count: again ? lastTap.count + 1 : 1 };
    gesture('tap', normal({ x, y, count: lastTap.count, type, zone }));
  }
  // Interactive and scrollable children of the surface keep their own events.
  function isUi(e, starting) {
    for (const el of e.composedPath()) {
      if (el === host) return true;
      if (el === surface) return false;
      if (el.matches?.('button,a,input,textarea,select,label,summary,[role=button],[contenteditable],[data-ui]')) return true;
      if (starting && el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(win.getComputedStyle(el).overflowY)) return true;
    }
    return true; // outside of the surface
  }

  /* ---- device in use ---- */

  const touchMode = options.touch || 'auto';
  function used(next) {
    if (device === next || (next !== 'touch' && touching())) return;
    device = next;
    showDevice();
    emit('device', next);
  }
  // The HUD of a stage is a sibling of the layer, so the stage gets the same hints.
  const marks = [...new Set([layer, layer.closest('.st') || layer])];
  function showDevice() {
    for (const el of marks) el.dataset.input = device;
    refresh();
  }

  /* ---- touch controls ---- */

  const host = doc.createElement('div');
  host.className = 'onvo-input';
  host.dataset.ui = '';
  const root = host.attachShadow({ mode: 'open' });
  const sheet = doc.createElement('style');
  sheet.textContent = css + (options.css || '');
  root.append(sheet);
  const theme = options.theme || {};
  for (const [key, name] of Object.entries({ accent: 'accent', ink: 'ink', fill: 'fill', line: 'line', onAccent: 'on-accent', radius: 'radius', font: 'font' }))
    if (theme[key]) host.style.setProperty('--in-' + name, theme[key]);

  const owners = new Map(); // pointerId -> { id, type, el, move(e), end(cancelled, e) }
  const touching = () => [...owners.values()].some((o) => o.type === 'touch');
  const free = []; // touches on the open play area, oldest first
  const buttons = [];
  const sticks = [];
  let view = null, // last ONVO viewport
    layout = null,
    mirror = !!options.mirror,
    shown = false;

  const local = (e) => ({ x: (e.clientX - hostRect.left) / hostScale, y: (e.clientY - hostRect.top) / hostScale });
  function capture(el, id) {
    try {
      el.setPointerCapture(id);
    } catch {
      // The pointer is already gone, or the page holds a pointer lock.
    }
  }
  function own(e, el, owner) {
    owner.type = e.pointerType || 'mouse';
    owner.el = el;
    owner.at = now();
    owners.set(e.pointerId, owner);
  }
  function finish(id, cancelled, e) {
    const owner = owners.get(id);
    if (!owner) return;
    owners.delete(id);
    owner.end(cancelled, e);
  }
  function dropOwners(test) {
    for (const [id, owner] of [...owners]) if (!test || test(owner)) finish(id, true);
  }
  const isTouch = (owner) => owner.type === 'touch';
  // A browser can lose a finger without telling: system gestures, alerts, an app switch. Touch events list the fingers that
  // are really there, so a stick can never stay pushed by a finger that is gone.
  let fingers = 0;
  function sweep() {
    const mine = [...owners].filter(([, owner]) => isTouch(owner)).sort((a, b) => b[1].at - a[1].at);
    for (const [id] of mine.slice(fingers)) finish(id, true);
  }
  function newFinger(e) {
    touchAt = now();
    if (e.pointerType === 'touch' && e.isPrimary && !fingers) dropOwners(isTouch);
  }

  function makeStick(axis, side, config) {
    const el = doc.createElement('div');
    el.className = 'stick';
    el.setAttribute('part', 'stick');
    el.innerHTML = `<div class="base" part="stick-base">${ticks}</div><div class="beam"></div><div class="knob" part="stick-knob"></div>`;
    root.append(el);
    const full = side === 'full';
    const stick = {
      axis,
      side: full ? 'left' : side,
      full,
      fixed: !!config.fixed,
      hidden: false,
      el,
      owner: null,
      value: { x: 0, y: 0, mag: 0, ring: false },
      ox: 0,
      oy: 0,
      reach: 40,
      home: null,
      action: axis === 'aim' ? config.fire : config.ring,
    };
    sticks.push(stick);
    return stick;
  }
  const moveStick = move?.stick ? makeStick('move', move.stick === true ? 'left' : move.stick, move) : null;
  const lookStick = look && (look.stick === 'right' || look.stick === 'left') ? makeStick('look', look.stick, look) : null;
  const aimStick = !lookStick && aim.stick ? makeStick('aim', aim.stick === true ? 'right' : aim.stick, aim) : null;

  function drawStick(stick, x, y) {
    const { el, value, home } = stick;
    if (!home) return;
    el.style.setProperty('--x', x + 'px');
    el.style.setProperty('--y', y + 'px');
    const travel = value.ring ? 1.24 : 1;
    el.style.setProperty('--kx', value.x * stick.reach * travel + 'px');
    el.style.setProperty('--ky', value.y * stick.reach * travel + 'px');
    el.style.setProperty('--turn', (value.mag ? Math.atan2(value.x, -value.y) : 0) + 'rad');
    el.style.setProperty('--mag', value.mag.toFixed(2));
    el.classList.toggle('held', stick.owner !== null);
    el.classList.toggle('ringed', value.ring);
  }
  function setRing(stick, on, cancelled) {
    const action = stick.action && acts.get(stick.action);
    if (!action) return;
    if (on) press(action, 'stick');
    else release(action, 'stick', cancelled);
  }
  function stickAt(p) {
    if (!layout || !shown) return null; // no invisible sticks with touch: 'never'
    const { safe, portrait } = layout;
    for (const stick of sticks) {
      if (stick.owner !== null || stick.hidden || !stick.home) continue;
      if (stick.full) return stick;
      if (stick.fixed) {
        if (Math.hypot(p.x - stick.home.x, p.y - stick.home.y) < stick.home.r * 1.5) return stick;
        continue;
      }
      const w = safe.right - safe.left,
        h = safe.bottom - safe.top;
      const onLeft = stick.home.x < (safe.left + safe.right) / 2;
      const wide = portrait ? w * 0.5 : Math.min(w * 0.42, 460);
      const inside = onLeft ? p.x < safe.left + wide : p.x > safe.right - wide;
      if (inside && p.y > safe.top + h * (portrait ? 0.42 : 0.12)) return stick;
    }
    return null;
  }
  function engage(stick, e, type) {
    const p = local(e),
      r = stick.home.r,
      { safe } = layout,
      started = now();
    stick.owner = e.pointerId;
    stick.el.classList.remove('back');
    stick.ox = stick.fixed ? stick.home.x : p.x;
    stick.oy = stick.fixed ? stick.home.y : p.y;
    let far = 0,
      sx = p.x,
      sy = p.y;
    const steerTo = (q) => {
      let dx = q.x - stick.ox,
        dy = q.y - stick.oy;
      const d = Math.hypot(dx, dy),
        lead = stick.reach * 1.6;
      far = Math.max(far, Math.hypot(q.x - sx, q.y - sy));
      if (d > lead && !stick.fixed) {
        // The base follows a thumb that wandered off, so turning around is immediate.
        const k = (d - lead) / d;
        stick.ox += dx * k;
        stick.oy += dy * k;
        dx -= dx * k;
        dy -= dy * k;
      }
      const was = stick.value.ring;
      stick.value = stickVector(dx, dy, stick.reach, { inRing: was });
      const engaged = stick.axis === 'aim' ? stick.value.mag > 0.35 : stick.value.ring;
      setRing(stick, engaged && active(), false);
      const x = clamp(stick.ox, safe.left + r, safe.right - r),
        y = clamp(stick.oy, safe.top + r, safe.bottom - r);
      drawStick(stick, stick.fixed ? stick.home.x : x, stick.fixed ? stick.home.y : y);
    };
    own(e, stick.el, {
      move: (event) => steerTo(local(event)),
      end(cancelled, event) {
        stick.owner = null;
        stick.value = { x: 0, y: 0, mag: 0, ring: false };
        stick.el.classList.add('back'); // glide home. Everywhere else it is placed without an animation
        setRing(stick, false, cancelled);
        drawStick(stick, stick.home.x, stick.home.y);
        if (!cancelled && far < 10 && now() - started < 260 && event) {
          place(event.clientX, event.clientY);
          tap(pointer.x, pointer.y, type, 'stick');
        }
      },
    });
    steerTo(p);
  }

  /* ---- open play area: look, pan, tap, swipe, long press and pinch ---- */

  let pinch = null;
  function startPinch() {
    const [a, b] = free;
    pinch = { d: Math.max(24, Math.hypot(a.x - b.x, a.y - b.y)), scale: 1 };
    a.multi = b.multi = true;
    if (pointer.down) pointerEdge(false, true);
  }
  function openTouch(e, type) {
    const touch = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: now(), far: 0, multi: false, swiped: null, trail: [{ t: now(), x: e.clientX, y: e.clientY }], timer: 0 };
    free.push(touch);
    if (free.length === 1) {
      pointer.type = type;
      pointer.over = true;
      place(e.clientX, e.clientY);
      pointerEdge(true);
      if (listeners.get('longpress')?.size)
        touch.timer = setTimeout(() => {
          if (touch.far > 10 || touch.multi || !free.includes(touch)) return;
          touch.long = true;
          const p = surfaceSize();
          emit('longpress', normal({ x: touch.x - p.left, y: touch.y - p.top, type }));
        }, 450);
    } else if (free.length === 2) startPinch();
    own(e, surface, {
      move(event) {
        const dx = event.clientX - touch.x,
          dy = event.clientY - touch.y;
        if (!dx && !dy) return;
        touch.x = event.clientX;
        touch.y = event.clientY;
        touch.far = Math.max(touch.far, Math.hypot(touch.x - touch.sx, touch.y - touch.sy));
        const index = free.indexOf(touch);
        if (free.length >= 2) {
          if (index > 1) return;
          const [a, b] = free,
            d = Math.max(24, Math.hypot(a.x - b.x, a.y - b.y)),
            factor = d / pinch.d;
          pinch.d = d;
          pinch.scale *= factor;
          addZoom(factor);
          addLook(dx / 2, dy / 2, touchScale());
          const p = surfaceSize();
          emit('pinch', normal({ x: (a.x + b.x) / 2 - p.left, y: (a.y + b.y) / 2 - p.top, dx: dx / 2, dy: dy / 2, factor, scale: pinch.scale }));
          return;
        }
        place(touch.x, touch.y);
        if (look?.stick === 'drag') addLook(dx, dy, touchScale());
        const { trail } = touch,
          t = now();
        trail.push({ t, x: touch.x, y: touch.y });
        while (trail.length > 2 && t - trail[0].t > 160) trail.shift();
        if (touch.multi) return;
        // One flick is one swipe. A new direction, or a short rest, allows the next one without lifting the finger.
        const s = flick(trail, 34);
        if (s && s.dir !== touch.swiped) {
          touch.swiped = s.dir;
          gesture('swipe', { ...s, x: pointer.x, y: pointer.y, type });
        } else if (!s && !flick(trail, 8, 90)) touch.swiped = null;
      },
      end(cancelled, event) {
        clearTimeout(touch.timer);
        const index = free.indexOf(touch);
        free.splice(index, 1);
        if (index > 1) return;
        if (free.length >= 2) {
          startPinch();
          return;
        }
        pinch = null;
        if (touch.multi) return; // the other finger goes on looking around without a jump
        if (event) place(event.clientX, event.clientY);
        pointerEdge(false, cancelled);
        pointer.over = false;
        if (!cancelled && !touch.long && touch.far <= 10 && now() - touch.t < 380) tap(pointer.x, pointer.y, type, 'open');
      },
    });
  }

  on(
    surface,
    'pointerdown',
    (e) => {
      if (e.pointerType === 'mouse' || !active() || isUi(e, true)) return;
      const visible = shown;
      newFinger(e);
      if (e.pointerType === 'touch' || touchMode === 'always') used('touch');
      e.preventDefault();
      if (editable(doc.activeElement)) doc.activeElement.blur(); // closes the on-screen keyboard
      win.focus();
      measure();
      const p = local(e);
      const beside = visible && nearButton(p);
      if (beside) return beside.begin(e);
      capture(surface, e.pointerId);
      const stick = stickAt(p);
      if (stick) engage(stick, e, e.pointerType);
      else openTouch(e, e.pointerType);
    },
    { passive: false },
  );
  // iOS shows a magnifier and scrolls unless the touch itself is cancelled.
  on(surface, 'touchstart', (e) => e.cancelable && active() && !isUi(e, true) && e.preventDefault(), { passive: false });
  on(surface, 'contextmenu gesturestart gesturechange', (e) => !isUi(e) && e.preventDefault());
  // Safari on a Mac reports trackpad pinches this way. iOS does it for any two fingers, also for a stick and a button, so it
  // only counts while no finger is owned.
  let grown = 1;
  on(surface, 'gesturestart', () => (grown = 1));
  on(surface, 'gesturechange', (e) => {
    if (!active() || owners.size || isUi(e) || !(e.scale > 0)) return;
    addZoom(e.scale / grown);
    grown = e.scale;
  });
  on(host, 'contextmenu gesturestart', (e) => e.preventDefault());
  on(host, 'touchstart', (e) => e.cancelable && e.preventDefault(), { passive: false });

  on(
    win,
    'pointermove',
    (e) => {
      const owner = owners.get(e.pointerId);
      if (!owner) return;
      owner.at = now();
      owner.move(e);
    },
    { capture: true },
  );
  on(
    win,
    'pointerup',
    (e) => {
      if (e.pointerType !== 'mouse') touchAt = now();
      finish(e.pointerId, false, e);
    },
    { capture: true },
  );
  on(win, 'pointercancel lostpointercapture', (e) => finish(e.pointerId, true, e), { capture: true });
  on(
    win,
    'touchstart touchend touchcancel',
    (e) => {
      fingers = e.touches.length;
      if (e.type === 'touchstart') sweep();
      else setTimeout(sweep); // the pointer event of the same finger may still be on its way
    },
    { capture: true, passive: true },
  );

  /* ---- on-screen buttons ---- */

  function makeButton(action, given) {
    const el = doc.createElement('button');
    el.type = 'button';
    el.tabIndex = -1;
    el.dataset.action = action.name;
    el.setAttribute('part', 'button');
    el.innerHTML =
      '<span class="aimpad"></span><span class="face" part="face"><span class="icon" part="icon"></span><span class="label" part="label"></span>' +
      '<svg class="cool" viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" pathLength="100"/></svg></span>' +
      '<svg class="charge" viewBox="0 0 118 118"><rect x="5" y="5" width="108" height="108" rx="54" pathLength="100"/></svg>' +
      `<span class="ripple"></span><span class="cross">${svg(icons.close)}</span><span class="secs"></span><span class="count" part="count"></span><span class="aimknob"></span>`;
    root.append(el);
    const find = (name) => el.querySelector('.' + name);
    const b = {
      el,
      action,
      given: { visible: true, ...given },
      parts: { icon: find('icon'), label: find('label'), cool: find('cool').firstChild, secs: find('secs'), count: find('count'), charge: find('charge').firstChild },
      cool: { until: 0, total: 0 },
    };
    if (!b.given.slot) b.given.slot = nextSlot();
    action.button = b;
    buttons.push(b);
    b.begin = bindButton(el, action, () => b.given, stop.signal);
    paint(b, b.given, true);
    return b;
  }
  const nextSlot = () => 'abcdefgh'.split('').find((s) => !buttons.some((b) => b.given.slot === s)) || 'ta';

  // A thumb that lands right beside a button meant the button, not the camera. A stick at rest keeps its own neighbourhood.
  function nearButton(p) {
    let best = null,
      gap = 11 * (layout?.scale || 1);
    const nearer = (at, r, b) => {
      const d = Math.hypot(p.x - at.x, p.y - at.y) - r;
      if (d < gap) [best, gap] = [b, d];
    };
    for (const b of buttons) if (b.at && b.given.visible !== false) nearer(b.at, b.at.d / 2, b);
    for (const s of sticks) if (s.home && !s.full && !s.hidden && s.owner === null) nearer(s.home, s.home.r, null);
    return best;
  }

  // Touch, mouse and assistive activation of one element. Also used for elements that belong to the game.
  function bindButton(el, action, settings, signal) {
    action.els.add(el);
    const begin = (e) => {
      const o = settings();
      if (e.button > 0 || !active()) return;
      e.preventDefault();
      if (e.pointerType !== 'mouse') {
        newFinger(e);
        used('touch');
      }
      measure();
      capture(el, e.pointerId);
      if (o.disabled) {
        own(e, el, { move() {}, end() {} });
        el.classList.remove('nope');
        void el.offsetWidth; // restarts the animation
        el.classList.add('nope');
        emit('denied', action.name);
        return;
      }
      if (options.haptics !== false) vibrate(8);
      const source = 'touch' + e.pointerId;
      const start = local(e);
      if (o.aim) return aimWith(e, el, action, o, source);
      if (o.hold === 'toggle') {
        action.toggled = !action.toggled;
        if (action.toggled) press(action, 'toggle');
        else release(action, 'toggle');
        own(e, el, { move() {}, end() {} });
        return;
      }
      press(action, source);
      const turns = look && look.stick === 'drag' && (o.look ?? o.hold === true);
      let x = e.clientX,
        y = e.clientY,
        turning = false;
      own(e, el, {
        move(event) {
          if (!turns) return;
          const p = local(event);
          if (!turning && Math.hypot(p.x - start.x, p.y - start.y) < 8) return;
          if (turning) addLook(event.clientX - x, event.clientY - y, touchScale());
          turning = true;
          x = event.clientX;
          y = event.clientY;
        },
        end: (cancelled) => release(action, source, cancelled),
      });
    };
    el.addEventListener('pointerdown', begin, { signal });
    // Screen readers and voice control send a click without a pointer.
    el.addEventListener(
      'click',
      (e) => {
        if (e.detail || !active() || settings().disabled) return;
        press(action, 'click');
        release(action, 'click');
      },
      { signal },
    );
    return begin;
  }

  let aiming = null; // { action, x, y, mag, cancel }
  function aimWith(e, el, action, o, source) {
    const box = el.getBoundingClientRect(),
      cx = (box.left + box.width / 2 - hostRect.left) / hostScale,
      cy = (box.top + box.height / 2 - hostRect.top) / hostScale,
      reach = 58 * (layout?.scale || 1);
    let out = false;
    const state = (aiming = { action: action.name, x: 0, y: 0, mag: 0, cancel: false });
    const tell = (done) => {
      if (o.onAim)
        try {
          o.onAim(state.x, state.y, state.cancel, done);
        } catch (error) {
          win.reportError ? win.reportError(error) : console.error(error);
        }
      emit('aim', action.name, { x: state.x, y: state.y, mag: state.mag, cancel: state.cancel, done });
    };
    el.style.setProperty('--range', reach * 2 + 'px');
    el.classList.add('aiming');
    if (o.hold) press(action, source);
    tell(false);
    own(e, el, {
      move(event) {
        const p = local(event),
          v = stickVector(p.x - cx, p.y - cy, reach, { dead: 0.24 });
        out ||= v.mag > 0.12;
        state.x = v.x;
        state.y = v.y;
        state.mag = v.mag;
        state.cancel = out && v.mag === 0;
        el.style.setProperty('--ax', v.x * reach + 'px');
        el.style.setProperty('--ay', v.y * reach + 'px');
        el.classList.toggle('aimed', out);
        el.classList.toggle('cancelling', state.cancel);
        tell(false);
      },
      end(cancelled) {
        el.classList.remove('aiming', 'aimed', 'cancelling');
        if (cancelled) state.cancel = true;
        const vector = { x: state.x, y: state.y, mag: state.mag };
        if (aiming === state) aiming = null;
        if (o.hold) release(action, source, state.cancel, vector);
        else if (!state.cancel) {
          press(action, source, vector);
          release(action, source, false, vector);
        }
        tell(true);
      },
    });
  }

  function paint(b, next, all) {
    const { el, parts, given } = b;
    if (all || 'icon' in next) {
      const { icon } = given,
        own = has(icons, icon) ? icon : has(same, icon) ? same[icon] : '';
      if (icon?.nodeType) parts.icon.replaceChildren(icon);
      else if (!icon) parts.icon.replaceChildren();
      else if (has(options.icons, icon)) parts.icon.innerHTML = /^\s*<svg/i.test(options.icons[icon]) ? options.icons[icon] : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' + options.icons[icon] + '</svg>';
      else if (own) parts.icon.innerHTML = svg(icons[own]);
      else if (/^\s*<svg/i.test(icon)) parts.icon.innerHTML = icon;
      else if (/^\s*</.test(icon)) parts.icon.innerHTML = svg(icon);
      else if (/^(data:|blob:|\.{0,2}\/)|\.(png|jpe?g|webp|svg|gif|avif)$/i.test(icon)) {
        const img = doc.createElement('img');
        img.alt = '';
        img.draggable = false;
        img.src = icon;
        parts.icon.replaceChildren(img);
      } else if (/^[a-z][\w-]+$/i.test(icon)) {
        console.warn('input: unknown icon "' + icon + '" for "' + b.action.name + '". Known: ' + Object.keys(icons).join(' ') + '. More with the option icons, for example ICONS of stage.js.');
        parts.icon.replaceChildren();
        if (!given.label) next = { ...next, label: (given.label = icon) };
      } else parts.icon.textContent = icon;
    }
    if (all || 'label' in next) {
      const text = given.label == null ? '' : String(given.label);
      parts.label.textContent = text;
      el.setAttribute('aria-label', text || b.action.name);
      // Long words shrink instead of leaving the button.
      el.style.setProperty('--fit', Math.min(0.17, 1.42 / Math.max(1, text.length)).toFixed(3));
      el.style.setProperty('--fit-alone', Math.min(0.26, 1.42 / Math.max(1, text.length)).toFixed(3));
    }
    if (all || 'icon' in next || 'label' in next) el.classList.toggle('has-both', !!given.icon && !!given.label);
    if (all || 'slot' in next) el.dataset.slot = given.slot;
    if (all || 'visible' in next) {
      el.hidden = given.visible === false;
      if (el.hidden) letGo(b);
    }
    if (all || 'disabled' in next) {
      el.classList.toggle('off', !!given.disabled);
      el.setAttribute('aria-disabled', String(!!given.disabled));
      if (given.disabled) letGo(b);
    }
    if (all || 'glow' in next) el.classList.toggle('glow', !!given.glow);
    if (all || 'count' in next) parts.count.textContent = given.count == null || given.count === false ? '' : String(given.count);
    if (all || 'color' in next) {
      if (given.color) el.style.setProperty('--tint', given.color);
      else el.style.removeProperty('--tint');
    }
    if (all || 'charge' in next) {
      const charge = clamp(Number(given.charge) || 0, 0, 1);
      el.classList.toggle('charging', charge > 0);
      parts.charge.style.strokeDashoffset = 100 - charge * 100;
    }
    if ('cooldown' in next) cool(b, next.cooldown);
  }
  function letGo(b) {
    dropOwners((owner) => owner.el === b.el);
    if (b.action.toggled) {
      b.action.toggled = false;
      release(b.action, 'toggle', true);
    }
  }

  // Seconds left. Works when it is set once at the start and when it is set again in every frame.
  let ticking = 0;
  function cool(b, value) {
    const [left, total] = Array.isArray(value) ? value : [value, 0];
    const t = now(),
      before = Math.max(0, b.cool.until - t) / 1000,
      seconds = Math.max(0, Number(left) || 0);
    if (!seconds && !before) return;
    if (total > 0) b.cool.total = total;
    else if (!before || seconds > b.cool.total) b.cool.total = seconds;
    b.cool.until = t + seconds * 1000;
    drawCool(b, t);
    if (seconds && !ticking) ticking = win.requestAnimationFrame(tick);
  }
  function drawCool(b, t) {
    const left = Math.max(0, b.cool.until - t) / 1000,
      { el, parts } = b,
      on = left > 0;
    if (el.classList.contains('cooling') !== on) {
      el.classList.toggle('cooling', on);
      el.classList.toggle('ready', !on);
    }
    parts.cool.style.strokeDashoffset = 100 - clamp(left / (b.cool.total || 1), 0, 1) * 100;
    // A fraction from 0 to 1 also works as a value. It has no meaning as a number of seconds, so no text then.
    const text = on && b.cool.total > 1.5 ? (left > 1 ? String(Math.ceil(left)) : left.toFixed(1)) : '';
    if (parts.secs.textContent !== text) parts.secs.textContent = text;
    return on;
  }
  function tick() {
    ticking = 0;
    if (disposed) return;
    const t = now();
    let more = false;
    for (const b of buttons) if (b.cool.until) more = drawCool(b, t) || ((b.cool.until = 0), more);
    if (more) ticking = win.requestAnimationFrame(tick);
  }

  /* ---- layout ---- */

  function refresh() {
    const show = enabled && !disposed && (touchMode === 'always' || (touchMode === 'auto' && device === 'touch'));
    host.classList.toggle('on', show);
    host.classList.toggle('idle', !focused);
    if (show !== shown) {
      shown = show;
      reserve();
    }
  }
  // Tell the game HUD how much room the thumbs need: var(--touch-bottom) and friends on the layer.
  function reserve() {
    const box = { left: 0, right: 0, bottom: 0 };
    if (shown && layout) {
      const middle = host.offsetWidth / 2,
        height = host.offsetHeight;
      const add = (x, y, r) => {
        if (y < height / 2) return;
        if (x < middle) box.left = Math.max(box.left, x + r);
        else box.right = Math.max(box.right, host.offsetWidth - x + r);
        box.bottom = Math.max(box.bottom, height - y + r);
      };
      for (const b of buttons) if (b.at && b.given.visible !== false) add(b.at.x, b.at.y, b.at.d / 2);
      for (const s of sticks) if (s.home && !s.full && !s.hidden) add(s.home.x, s.home.y, s.home.r);
    }
    for (const el of marks) for (const side of ['left', 'right', 'bottom']) el.style.setProperty('--touch-' + side, Math.ceil(box[side]) + 'px');
  }
  let lastWidth = 0,
    lastHeight = 0;
  function arrange() {
    if (disposed) return;
    const width = host.offsetWidth,
      height = host.offsetHeight;
    if (!width || !height) return;
    // Rotating the phone or resizing the window moves everything away from under the fingers.
    if (lastWidth && (width > height !== lastWidth > lastHeight || Math.abs(width - lastWidth) > 60)) clear();
    lastWidth = width;
    lastHeight = height;
    measure();
    const frameW = view?.width || win.innerWidth,
      frameH = view?.height || win.innerHeight,
      inset = view?.insets || {};
    const insets = {
      left: Math.max(0, (inset.left || 0) - hostRect.left) / hostScale,
      top: Math.max(0, (inset.top || 0) - hostRect.top) / hostScale,
      right: Math.max(0, (inset.right || 0) - (frameW - hostRect.right)) / hostScale,
      bottom: Math.max(0, (inset.bottom || 0) - (frameH - hostRect.bottom)) / hostScale,
    };
    const skin = layer.closest('[data-skin]')?.dataset.skin;
    if (skin) host.dataset.skin = skin;
    // 0 is a square button, 0.5 a round one.
    const corner = buttons.length ? win.getComputedStyle(buttons[0].el).borderTopLeftRadius : '50%',
      bend = Math.min(0.5, parseFloat(corner) / (corner.endsWith('%') ? 100 : 56) || 0),
      square = bend < 0.36;
    const sizes = {};
    for (const b of buttons) if (b.given.size) sizes[b.given.slot] = b.given.size;
    const onSide = (side) => sticks.some((s) => s.side === side && !s.full);
    layout = controlLayout({ width, height, insets, slots: buttons.map((b) => b.given.slot), sizes, left: onSide('left'), right: onSide('right'), size: options.size || 1, mirror, square });
    for (const b of buttons) {
      const at = (b.at = layout.buttons[b.given.slot]);
      if (!at) continue;
      b.el.style.setProperty('--x', at.x.toFixed(1) + 'px');
      b.el.style.setProperty('--y', at.y.toFixed(1) + 'px');
      b.el.style.setProperty('--d', at.d.toFixed(1) + 'px');
      b.el.classList.toggle('main', at.main);
      b.parts.charge.setAttribute('rx', 108 * bend);
    }
    for (const stick of sticks) {
      const side = mirror ? (stick.side === 'left' ? 'right' : 'left') : stick.side;
      const { safe, scale } = layout,
        r = 56 * scale;
      stick.home = stick.full ? { x: (safe.left + safe.right) / 2, y: safe.bottom - 34 * scale - r, r } : layout.sticks[side];
      stick.reach = 40 * scale;
      stick.el.style.setProperty('--r', r.toFixed(1) + 'px');
      stick.el.classList.remove('back');
      if (stick.owner === null) drawStick(stick, stick.home.x, stick.home.y);
    }
    reserve();
  }

  /* ---- mouse ---- */

  const mouse = { buttons: 0, held: new Set(), x: null, y: 0, sx: 0, sy: 0, far: 0, swallow: false, menuAt: -1e9 };
  const bits = [0, 2, 1, 3, 4]; // bit -> button number
  let locked = false,
    everLocked = false,
    refused = !(look && look.mouse === 'lock' && surface.requestPointerLock),
    asking = 0;
  const wantsLock = () => look?.mouse === 'lock' && !refused;
  function dragButtons() {
    if (!look || look.mouse === 'none') return [];
    if (look.button !== undefined) return list(look.button);
    // Buttons without an action turn the camera. A shooter without pointer lock needs all of them.
    const spare = [0, 2].filter((b) => !bound.has('Mouse' + b));
    return look.mouse === 'lock' || !spare.length ? [0, 1, 2] : [1, ...spare];
  }
  const turnButtons = dragButtons();

  // Works from the button mask, so pointer and mouse events may both arrive. During a lock some browsers only send the
  // second kind, and a second button never gets its own pointerdown.
  function onMouse(e) {
    if (e.pointerType !== undefined && e.pointerType !== 'mouse') return;
    if (e.pointerType === undefined && !locked && now() - touchAt < 800) return; // compatibility event after a touch
    const isDown = e.type === 'pointerdown' || e.type === 'mousedown';
    const dx = mouse.x === null ? 0 : e.clientX - mouse.x, // the first report is only a position
      dy = mouse.x === null ? 0 : e.clientY - mouse.y;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    if (touchMode !== 'always' && (isDown || (Math.abs(dx) + Math.abs(dy) > 2 && now() - touchAt > 800))) used('keyboard');
    const inside = locked || !isUi(e, isDown);
    // Autoscroll of the middle button and "back" on a side button.
    if (inside && e.type !== 'mousemove' && e.type.startsWith('mouse') && (e.button === 1 || (e.button > 2 && bound.has('Mouse' + e.button)))) e.preventDefault();

    if (!free.length) {
      if (locked) {
        const r = surfaceSize();
        pointer.x = r.width / 2;
        pointer.y = r.height / 2;
      } else if (inside || mouse.held.size) place(e.clientX, e.clientY);
      pointer.over = inside;
      pointer.type = 'mouse';
    }
    if (locked && e.type === 'mousemove') {
      const mx = e.movementX || 0,
        my = e.movementY || 0;
      // Some systems report one absurd jump when the cursor is warped.
      if (Math.abs(mx) < 700 && Math.abs(my) < 700 && active()) addLook(mx, my, lockScale);
    } else if (!locked && !asking && mouse.held.size && (dx || dy)) {
      // Not while a lock is pending: browsers report positions of the wrong space during the change.
      mouse.far = Math.max(mouse.far, Math.hypot(e.clientX - mouse.sx, e.clientY - mouse.sy));
      if (turnButtons.some((b) => mouse.held.has(b))) addLook(dx, dy, dragScale);
    }

    const gone = mouse.buttons & ~e.buttons;
    if (gone) {
      mouse.buttons &= e.buttons;
      bits.forEach((button, bit) => gone & (1 << bit) && mouseUp(button));
    }
    if (isDown) {
      const fresh = e.buttons & ~mouse.buttons;
      mouse.buttons |= fresh;
      if (inside && active()) bits.forEach((button, bit) => fresh & (1 << bit) && mouseDown(button, e));
    }
  }
  function mouseDown(button, e) {
    if (!locked) {
      win.focus();
      if (surface.tabIndex >= 0) surface.focus({ preventScroll: true });
      measure();
      if (button === 0 && wantsLock()) {
        mouse.swallow = true; // the click that captures the mouse is not a shot
        requestLock();
      } else if (e.pointerId !== undefined) {
        capture(surface, e.pointerId);
        if (button === 0 && move?.mouse && moveStick && moveStick.owner === null) return engage(moveStick, e, 'mouse');
      }
      if (!mouse.held.size) {
        mouse.far = 0;
        mouse.sx = e.clientX;
        mouse.sy = e.clientY;
      }
    }
    mouse.held.add(button);
    if (button === 0 && mouse.swallow) return;
    if (button === 0) pointerEdge(true);
    codeDown('Mouse' + button);
  }
  function mouseUp(button) {
    if (!mouse.held.delete(button)) return;
    if (button === 2) mouse.menuAt = now();
    if (button === 0) {
      const click = pointer.down && mouse.far <= 6;
      if (pointer.down) pointerEdge(false);
      if (mouse.swallow) mouse.swallow = false;
      else if (click && !locked && active()) tap(pointer.x, pointer.y, 'mouse', 'open');
    }
    codeUp('Mouse' + button);
  }
  on(win, 'pointerdown pointermove pointerup mousedown mousemove mouseup', onMouse, { capture: true });
  on(doc, 'mouseleave', () => (pointer.over = false));
  // Turning the camera with the right button may end above the HUD. No browser menu there.
  on(win, 'contextmenu', (e) => now() - mouse.menuAt < 400 && e.preventDefault(), { capture: true });

  on(
    surface,
    'wheel',
    (e) => {
      if (!active() || isUi(e)) return;
      e.preventDefault();
      if (now() - touchAt > 800) used('keyboard');
      const notches = wheelNotches(e);
      // Trackpad pinches arrive as a wheel with ctrl held.
      addZoom(e.ctrlKey ? Math.exp(-e.deltaY * 0.01) : Math.exp(-notches * 0.16));
      if (e.ctrlKey) return;
      for (const r of readers) r.wheel += notches;
      wheelSum = Math.sign(wheelSum) === Math.sign(notches) ? wheelSum + notches : notches;
      while (Math.abs(wheelSum) >= 0.9) {
        const code = wheelSum > 0 ? 'WheelDown' : 'WheelUp';
        wheelSum -= Math.sign(wheelSum);
        codeDown(code);
        codeUp(code);
      }
    },
    { passive: false },
  );
  let wheelSum = 0;

  let failures = 0;
  function requestLock() {
    if (locked || asking || !surface.requestPointerLock) return;
    if (nav.userActivation && !nav.userActivation.isActive) {
      console.warn('input: the mouse can only be captured from a click or key handler');
      return;
    }
    asking = setTimeout(lockFailed, 1500);
    try {
      surface.requestPointerLock()?.catch?.(lockFailed);
    } catch (error) {
      lockFailed(error);
    }
  }
  function lockFailed(error) {
    if (!asking) return;
    clearTimeout(asking);
    asking = 0;
    // Browsers also refuse for about a second after Escape. A frame that is not allowed to lock says SecurityError or fails
    // twice without any success. From then on dragging turns the camera.
    if (!everLocked && (error?.name === 'SecurityError' || ++failures > 1)) refused = true;
    emit('lock', false, { refused });
  }
  on(doc, 'pointerlockerror', () => setTimeout(lockFailed)); // after the promise, which knows the reason
  on(doc, 'pointerlockchange', () => {
    const mine = doc.pointerLockElement === surface;
    if (mine === locked) return;
    clearTimeout(asking);
    asking = 0;
    locked = mine;
    if (mine) {
      everLocked = true;
      refused = false;
    }
    if (mine && !active()) return unlock();
    if (!mine) releaseMouse();
    emit('lock', mine, { refused });
  });
  function unlock() {
    if (doc.pointerLockElement === surface) doc.exitPointerLock();
  }
  function releaseMouse() {
    for (const code of [...held.keys()]) if (code.startsWith('Mouse')) dropCode(code);
    if (pointer.down && pointer.type === 'mouse') pointerEdge(false, true);
    mouse.held.clear();
    mouse.swallow = false;
  }
  function dropCode(code) {
    held.delete(code);
    for (const action of bound.get(code) || []) release(action, code, true);
  }

  /* ---- keyboard ---- */

  const target = (e) => e.composedPath?.()[0] || e.target;
  const editable = (el) =>
    !!el &&
    (el.isContentEditable || /^(textarea|select)$/.test(el.localName) || (el.localName === 'input' && !/^(button|submit|reset|checkbox|radio|image|color|file)$/.test(el.type)));
  let clicked = null; // element that got its focus from a click, not from the Tab key
  on(win, 'pointerdown', (e) => (clicked = target(e)?.closest?.('button,a,summary,input,[role=button]') || null), { capture: true });
  const pressable = (el) => !!el?.matches?.('button,a[href],summary,input,[role=button],[role=option],[role=tab],[role=menuitem]');

  on(win, 'keydown', (e) => {
    const el = target(e);
    if (e.defaultPrevented || e.isComposing || disposed || editable(el)) return;
    const code = e.code || keyCodes(e.key)[0];
    const acting = bound.has(code),
      directing = steering.has(code);
    if (!acting && !directing) return;
    if (e.metaKey || (e.ctrlKey && !bound.has('ControlLeft') && !bound.has('ControlRight')) || (e.altKey && !bound.has('AltLeft') && !bound.has('AltRight'))) return;
    if (pressable(el) && /^(Space|Enter|NumpadEnter)$/.test(code)) {
      // Keyboard users activate the focused button. After a mouse click the key belongs to the game again.
      if (el !== clicked) return;
      el.blur();
    }
    // A direction held through a countdown starts working when the input is enabled.
    if (directing && !held.has(code)) held.set(code, ++order);
    if (!active()) return;
    e.preventDefault();
    if (e.repeat) return;
    used('keyboard');
    codeDown(code);
  });
  on(win, 'keyup', (e) => {
    // macOS sends no keyup for keys that were pressed together with Command.
    if (e.key === 'Meta') for (const code of [...held.keys()]) if (!/^(Mouse|Pad)/.test(code)) dropCode(code);
    const code = e.code || keyCodes(e.key)[0];
    if (held.has(code)) codeUp(code);
  });
  on(doc, 'focusin', (e) => {
    const el = target(e);
    if (el !== clicked) clicked = null; // focus moved by the Tab key or by code
    if (editable(el)) clear();
  });
  on(win, 'blur pagehide', () => clear());
  on(doc, 'visibilitychange', () => doc.hidden && clear());

  /* ---- gamepad ---- */

  const pad = { index: -1, down: new Set(), left: { x: 0, y: 0, mag: 0 }, right: { x: 0, y: 0, mag: 0 }, frame: 0, live: null, any: false, asked: -1e9 };
  function samplePads() {
    // Without a gamepad, asking once per second is enough.
    if (!pad.any && now() - pad.asked < 1000) return;
    pad.asked = now();
    let all;
    try {
      all = nav.getGamepads?.() || [];
    } catch {
      pad.asked = Infinity;
      return; // blocked by a permissions policy
    }
    pad.any = [...all].some((p) => p?.connected);
    const busy = (p) => p.buttons.some((b) => b.pressed || b.value > 0.5) || p.axes.some((a, i) => i < 4 && Math.abs(a) > 0.5);
    let current = null;
    for (const p of all) {
      if (!p || !p.connected) continue;
      if (p.index === pad.index) current ||= p;
      else if (busy(p) && !(current && busy(current))) current = p;
    }
    pad.live = current;
    if (!current) {
      if (pad.index >= 0) dropPad();
      return;
    }
    if (pad.index !== current.index) {
      dropPad();
      pad.index = current.index;
    }
    let touched = false;
    current.buttons.forEach((b, i) => {
      const was = pad.down.has(i),
        analog = i === 6 || i === 7,
        is = analog ? b.value > (was ? 0.25 : 0.45) : b.pressed || b.value > 0.5;
      if (is === was) return;
      touched = true;
      if (is) {
        pad.down.add(i);
        used('gamepad');
        codeDown('Pad' + i);
      } else {
        pad.down.delete(i);
        codeUp('Pad' + i);
      }
    });
    pad.left = padVector(current.axes[0] || 0, current.axes[1] || 0);
    pad.right = padVector(current.axes[2] || 0, current.axes[3] || 0);
    if (touched || pad.left.mag > 0.3 || pad.right.mag > 0.3) used('gamepad');
  }
  function dropPad() {
    for (const i of pad.down) dropCode('Pad' + i);
    pad.down.clear();
    pad.left = { x: 0, y: 0, mag: 0 };
    pad.right = { x: 0, y: 0, mag: 0 };
    pad.index = -1;
  }
  // Buttons have no events. Sample every frame while a gamepad exists, so a slow poll cannot miss a tap.
  function watchPads() {
    if (pad.frame || disposed) return;
    pad.asked = -1e9;
    const step = () => {
      pad.frame = 0;
      samplePads();
      if (pad.any && !disposed) pad.frame = win.requestAnimationFrame(step);
    };
    step();
  }
  on(win, 'gamepadconnected', watchPads);
  const padSide = (side) => (side === 'left' ? pad.left : side === 'right' ? pad.right : null);

  /* ---- reading ---- */

  function currentAim(out = { x: 0, y: 0, mag: 0 }) {
    out.x = out.y = out.mag = 0;
    const from = aiming || (aimStick?.value.mag ? aimStick.value : null) || (device === 'gamepad' && aim.pad && padSide(aim.pad)?.mag ? padSide(aim.pad) : null);
    if (from) {
      out.x = from.x;
      out.y = from.y;
      out.mag = from.mag;
    } else if (device === 'keyboard' && aim.mouse) {
      const r = surfaceSize(),
        dx = pointer.x - (origin ? origin.x : r.width / 2),
        dy = pointer.y - (origin ? origin.y : r.height / 2),
        d = Math.hypot(dx, dy);
      if (d > 2) {
        out.mag = Math.min(1, d / (Math.min(r.width, r.height) * 0.35 || 1));
        out.x = (dx / d) * out.mag;
        out.y = (dy / d) * out.mag;
      }
    }
    return out;
  }

  function createReader() {
    const edges = new Map();
    const known = new Set();
    const r = {
      edge(name) {
        let e = edges.get(name);
        if (!e) {
          edges.set(name, (e = new Edges()));
          if (acts.get(name)?.sources.size) e.push(true);
        }
        return e;
      },
      pointer: new Edges(),
      look: { dx: 0, dy: 0, px: 0, py: 0 },
      wheel: 0,
      zoom: 1,
      tap: [],
      swipe: [],
      at: now(),
    };
    for (const name of acts.keys()) r.edge(name);
    readers.add(r);
    const state = (key) => (name) => {
      const e = edges.get(name);
      if (e) return e[key];
      if (!known.has(name)) {
        known.add(name);
        console.warn('input: unknown action "' + name + '". Known: ' + [...acts.keys()].join(', '));
      }
      return false;
    };
    /** @type {Frame} */
    const frame = {
      dt: 0,
      device,
      move: { x: 0, y: 0, mag: 0, ring: false },
      look: { dx: 0, dy: 0, px: 0, py: 0 },
      aim: { x: 0, y: 0, mag: 0, action: null, cancel: false },
      pointer: { x: 0, y: 0, nx: 0, ny: 0, down: false, pressed: false, released: false, dx: 0, dy: 0, over: false, type: 'mouse' },
      wheel: 0,
      zoom: 1,
      tap: null,
      swipe: null,
      down: state('down'),
      pressed: state('pressed'),
      released: state('released'),
      cancelled: state('cancelled'),
    };
    const keys = { x: 0, y: 0 };
    r.poll = (dt) => {
      const t = now(),
        gap = (t - r.at) / 1000;
      r.at = t;
      samplePads();
      const seconds = Math.min(0.1, dt > 1 ? dt / 1000 : dt >= 0 ? dt : gap);
      frame.dt = seconds;
      frame.device = device;
      // After a loading screen nobody wants the taps from two seconds ago.
      if (gap > 1.5) {
        for (const [name, e] of edges) e.settle(!!acts.get(name)?.sources.size);
        r.pointer.settle(pointer.down);
        r.tap.length = r.swipe.length = 0;
        r.look.dx = r.look.dy = r.look.px = r.look.py = r.wheel = 0;
        r.zoom = 1;
      }
      let vector = null;
      for (const e of edges.values()) if (e.next()?.aim) vector = e.aim;

      const live = active(),
        m = frame.move;
      m.x = m.y = 0;
      m.ring = false;
      if (live && move) {
        if (steer.move) {
          direction('move', keys);
          m.x += keys.x;
          m.y += keys.y;
        }
        const s = moveStick?.value,
          p = padSide(move.pad);
        if (s) {
          m.x += s.x;
          m.y += s.y;
          m.ring = s.ring;
        }
        if (p) {
          m.x += p.x;
          m.y += p.y;
        }
      }
      m.mag = Math.hypot(m.x, m.y);
      if (m.mag > 1) {
        m.x /= m.mag;
        m.y /= m.mag;
        m.mag = 1;
      }

      const l = frame.look;
      Object.assign(l, r.look);
      r.look.dx = r.look.dy = r.look.px = r.look.py = 0;
      if (live && look) {
        const turn = (x, y, speed) => {
          l.dx += x * speed * seconds * look.sensitivity * signX;
          l.dy += y * speed * 0.7 * seconds * look.sensitivity * signY;
        };
        const p = padSide(look.pad);
        if (p?.mag) turn(p.x * p.mag ** 0.7, p.y * p.mag ** 0.7, 3.2);
        if (lookStick?.value.mag) turn(lookStick.value.x * lookStick.value.mag ** 0.6, lookStick.value.y * lookStick.value.mag ** 0.6, 3);
        if (steer.look) {
          direction('look', keys);
          turn(keys.x, keys.y, 2.4);
        }
      }

      const a = frame.aim;
      if (vector) {
        a.x = vector.x;
        a.y = vector.y;
        a.mag = vector.mag;
      } else currentAim(a);
      a.action = aiming ? aiming.action : null;
      a.cancel = !!aiming?.cancel;

      const q = frame.pointer;
      r.pointer.next();
      q.x = pointer.x;
      q.y = pointer.y;
      normal(q);
      q.down = r.pointer.down;
      q.pressed = r.pointer.pressed;
      q.released = r.pointer.released;
      q.dx = q.down || q.released ? pointer.x - pointer.sx : 0;
      q.dy = q.down || q.released ? pointer.y - pointer.sy : 0;
      q.over = pointer.over;
      q.type = pointer.type;

      frame.wheel = r.wheel;
      frame.zoom = r.zoom;
      r.wheel = 0;
      r.zoom = 1;
      frame.tap = r.tap.shift() || null;
      frame.swipe = r.swipe.shift() || null;
      return frame;
    };
    return r;
  }

  /* ---- lifecycle ---- */

  function clear() {
    dropOwners();
    for (const code of [...held.keys()]) if (!code.startsWith('Pad')) dropCode(code);
    for (const action of acts.values()) {
      action.toggled = false;
      if (action.sources.size) {
        action.sources.clear();
        change(action, false, true);
      } else for (const r of readers) r.edge(action.name).cancel();
    }
    if (pointer.down) pointerEdge(false, true);
    mouse.held.clear();
    mouse.swallow = false;
    for (const r of readers) {
      r.look.dx = r.look.dy = r.look.px = r.look.py = r.wheel = 0;
      r.zoom = 1;
      r.tap.length = r.swipe.length = 0;
    }
  }
  function vibrate(ms = 15) {
    try {
      if (device === 'gamepad') {
        const amount = clamp(ms / 60, 0.25, 1);
        pad.live?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: amount, weakMagnitude: amount })?.catch?.(() => {});
      } else if (device === 'touch' && nav.userActivation?.hasBeenActive !== false) nav.vibrate?.(ms);
    } catch {
      // Not every browser has it and some frames may not use it.
    }
  }

  const before = {};
  for (const [name, value] of Object.entries({ touchAction: 'none', userSelect: 'none', webkitUserSelect: 'none', webkitTouchCallout: 'none', webkitTapHighlightColor: 'transparent' })) {
    before[name] = surface.style[name];
    surface.style[name] = value;
  }
  for (const action of [...acts.values()]) if (action.config.button) makeButton(action, action.config.button);
  layer.append(host);
  const main = createReader();
  const coarse = win.matchMedia?.('(pointer: coarse)');
  if (touchMode === 'always' || coarse?.matches) device = 'touch';
  if (coarse?.addEventListener) on(coarse, 'change', () => coarse.matches && used('touch')); // a laptop folded into a tablet
  let observer;
  if (win.ResizeObserver) {
    observer = new win.ResizeObserver(arrange);
    observer.observe(host);
  }
  on(win, 'resize', arrange);
  on(win, 'scroll', () => (rect = null), { capture: true, passive: true });
  showDevice();
  arrange();
  watchPads();

  return {
    /** Read everything since the previous poll. Call it once per frame. dt in seconds. @returns {Frame} */
    poll: (dt) => main.poll(dt),
    /** An independent poller with its own presses, for a second loop such as a network tick. */
    reader() {
      const r = createReader();
      return { poll: r.poll, dispose: () => readers.delete(r) };
    },
    /**
     * Listen: 'press' / 'release' (action, {device, cancelled, aim}), 'aim' (action, {x, y, mag, cancel, done}), 'denied' (action),
     * 'tap', 'longpress', 'swipe', 'pinch' (event), 'device' (name), 'lock' (locked, {refused}). Returns a function that stops it.
     */
    on(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
      return () => listeners.get(type)?.delete(fn);
    },
    /** Turn the layer on or off, for menus, lobbies and results. Off hides the touch controls and frees the mouse. */
    enabled(value) {
      if (value === undefined) return enabled;
      value = !!value;
      if (value !== enabled) {
        if (!value) {
          clear();
          unlock();
        }
        enabled = value;
        refresh();
      }
      return enabled;
    },
    /** Forward ONVO's focus(active) handler. Losing focus lets go of everything. */
    focus(value) {
      value = value !== false;
      if (!value) {
        clear();
        unlock();
      }
      focused = value;
      refresh();
    },
    /** Forward ONVO's viewport(view) handler, so that no control sits under the ONVO bar or a notch. */
    viewport(next) {
      view = next || null;
      arrange();
    },
    /** Forward ONVO's look(xSign, ySign) handler. */
    lookSign(x, y) {
      signX = x < 0 ? -1 : 1;
      signY = y < 0 ? -1 : 1;
    },
    /** Change one on-screen button. Only pass what changes. Safe to call in every frame. @param {ButtonOptions} next */
    setButton(name, next) {
      const action = acts.get(name) || addAction(name);
      if (!action.button) {
        makeButton(action, next);
        arrange();
        return;
      }
      const b = action.button,
        diff = {};
      let any = false;
      for (const key in next)
        if (key === 'cooldown' || next[key] !== b.given[key]) {
          diff[key] = b.given[key] = next[key];
          any = true;
        }
      if (!any) return;
      paint(b, diff, false);
      if ('slot' in diff || 'size' in diff) arrange();
      else if ('visible' in diff) reserve();
    },
    /** Hide or show a touch stick ('move', 'look' or 'aim'). While hidden, its area belongs to the open play area. */
    setStick(axis, next) {
      const stick = sticks.find((s) => s.axis === axis);
      if (!stick || next.visible === undefined || stick.hidden === !next.visible) return;
      stick.hidden = stick.el.hidden = !next.visible;
      if (stick.hidden && stick.owner !== null) finish(stick.owner, true);
      reserve();
    },
    /** Let an element of the game act as a button for an action. Same behaviour as the built-in buttons. */
    attach(el, name, settings = {}) {
      const action = acts.get(name) || addAction(name);
      const bond = new AbortController();
      const old = el.style.touchAction,
        marked = 'ui' in el.dataset;
      el.style.touchAction = 'none';
      el.dataset.ui = ''; // inside the play area it must not steer as well
      bindButton(el, action, () => settings, bond.signal);
      const detach = () => {
        if (bond.signal.aborted) return;
        bond.abort();
        dropOwners((owner) => owner.el === el);
        action.els.delete(el);
        el.classList.remove('down');
        if (!marked) delete el.dataset.ui;
        el.style.touchAction = old;
      };
      stop.signal.addEventListener('abort', detach, { once: true });
      return detach;
    },
    /** Press an action from code: a HUD element, a tutorial, a test. */
    press(name) {
      const action = acts.get(name);
      return !!action && press(action, 'code');
    },
    /** Release an action pressed with press(). */
    release(name) {
      const action = acts.get(name);
      if (action) release(action, 'code');
    },
    /** Position of the player's character on the surface in CSS px. Mouse aim is measured from here. */
    aimFrom(x, y) {
      origin = { x, y };
    },
    /** Capture the mouse from a click handler of the game (a Play button), or free it with lock(false). */
    lock(value = true) {
      if (value) requestLock();
      else unlock();
    },
    /** Key, button or touch label for prompts such as "E  Open". Follows the device in use. */
    hint(name) {
      const action = acts.get(name);
      if (!action) return '';
      if (device === 'touch') return String(action.button?.given.label || name);
      const isPad = (c) => c.startsWith('Pad');
      return keyLabel(action.codes.find((c) => isPad(c) === (device === 'gamepad')) || action.codes[0]);
    },
    /** Swap the hands of the touch layout. */
    mirror(value) {
      mirror = !!value;
      clear();
      arrange();
    },
    vibrate,
    /** 'keyboard', 'touch' or 'gamepad' */
    get device() {
      return device;
    },
    /** True while the mouse is captured. */
    get locked() {
      return locked;
    },
    /** Remove every listener and element. */
    dispose() {
      if (disposed) return;
      clear();
      unlock();
      disposed = true;
      stop.abort();
      observer?.disconnect();
      clearTimeout(asking);
      win.cancelAnimationFrame(ticking);
      win.cancelAnimationFrame(pad.frame);
      host.remove();
      listeners.clear();
      readers.clear();
      for (const [name, value] of Object.entries(before)) surface.style[name] = value;
      for (const el of marks) {
        for (const side of ['left', 'right', 'bottom']) el.style.removeProperty('--touch-' + side);
        delete el.dataset.input;
      }
    },
  };
}
