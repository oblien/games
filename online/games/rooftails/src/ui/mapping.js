// From keys, fingers and gamepads to Controls (core/types.js). Pure, runs in Node: test/unit/ui-controls.test.mjs.
// A raw input has a name of its own. What it means depends on who you are right now, see verbsOf().

export const RAW = {
  m1: { keys: ['Mouse0'], pad: 'RT' }, m2: { keys: ['Mouse2'] }, lt: { pad: 'LT' }, space: { keys: ['Space'], pad: 'A' }, shift: { keys: ['Shift'], pad: 'L3' },
  f: { keys: ['KeyF'] }, q: { keys: ['KeyQ'], pad: 'LB' }, e: { keys: ['KeyE'], pad: 'RB' }, t: { keys: ['KeyT'], pad: 'Y' }, v: { keys: ['KeyV'], pad: 'Up' }, c: { keys: ['KeyC'] }, x: { keys: ['KeyX'] },
  g: { keys: ['KeyG'] }, r: { keys: ['KeyR'], pad: 'Down' }, px: { pad: 'X' }, pb: { pad: 'B' },
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => ['n' + n, { keys: ['Digit' + n, 'Numpad' + n] }])),
};
const every = { main: ['m1'], jump: ['space'], run: ['shift'], say: ['v'] };
const HIDER = { ...every, lock: ['f', 'm2', 'lt'], left: ['q'], right: ['e'], taunt: ['t'], decoy: ['c', 'px'], hairball: ['x', 'pb'] };
const MAPS = {
  /** A cat without a disguise has nothing to turn, so E swats */
  bare: { ...HIDER, left: [], right: [], swat: ['e'] },
  prop: { ...HIDER, swat: [] },
  /** Warm-up yard: the second button squirts, so F alone locks */
  yard: { ...HIDER, lock: ['f'], stomp: ['m2', 'lt', 'px'], decoy: ['c'], left: [], right: [], swat: ['e'] },
  yardProp: { ...HIDER, lock: ['f'], stomp: ['m2', 'lt', 'px'], decoy: ['c'], swat: [] },
  patrol: { ...every, zoom: ['m2', 'lt'], stomp: ['f', 'px'], gadget: ['g', 'pb'], reload: ['r'], swat: ['e'] },
  ghost: { ...every, hop: ['m2', 'lt', 'px'], whistle: ['t'], follow: ['f', 'pb'] },
  watch: { ...every, follow: ['f', 'pb', 'm1'] },
};
export const VERBS = ['main', 'jump', 'run', 'say', 'lock', 'left', 'right', 'taunt', 'decoy', 'hairball', 'swat', 'stomp', 'zoom', 'gadget', 'reload', 'hop', 'whistle', 'follow'];
/** @param {{role:string, kind:number}} me */
export const situation = (me) => (me.role === 'hider' ? (me.kind >= 0 ? 'prop' : 'bare') : me.role === 'yard' && me.kind >= 0 ? 'yardProp' : MAPS[me.role] ? me.role : 'watch');
/** Raw inputs of every verb, the thumb button of the same name included. @returns {Record<string, string[]>} */
export function verbsOf(me) {
  const map = MAPS[situation(me)];
  return Object.fromEntries(VERBS.map((v) => [v, map[v] ? [...map[v], 'b_' + v] : []]));
}
const KEY_NAMES = { m1: 'Click', m2: 'Right click', space: 'Space', shift: 'Shift', lt: 'LT', px: 'X', pb: 'B' };
const PAD_NAMES = { m1: 'RT', lt: 'LT', space: 'A', shift: 'L3', q: 'LB', e: 'RB', t: 'Y', v: 'Up', r: 'Down', px: 'X', pb: 'B' };
/** Name of the key for a verb: 'F', 'Click', on a gamepad 'RT' */
export function keyFor(verb, me, device = 'keyboard') {
  const raw = MAPS[situation(me)][verb] ?? [];
  if (device === 'gamepad') return PAD_NAMES[raw.find((r) => PAD_NAMES[r]) ?? ''] ?? '';
  const name = raw.find((r) => RAW[r]?.keys) ?? '';
  return KEY_NAMES[name] ?? name.toUpperCase();
}

export const STEP = Math.PI / 12;
export const TURN_SPEED = 2.4;
/** Radians per px when a thumb slides on LOCK: 15 degrees every 13 px */
export const SLIDE = STEP / 13;

/**
 * LOCK: a tap freezes, sliding sideways turns. The near side of the prop follows the thumb.
 * down(x), move(x) -> radians to turn now, up() -> true when it was a tap, cancel()
 */
export function createLockSlide({ slack = 9, gain = SLIDE } = {}) {
  let from = 0, last = 0, held = false, sliding = false, sum = 0;
  return {
    down(x) {
      from = last = x;
      held = true;
      sliding = false;
      sum = 0;
    },
    move(x) {
      if (!held) return 0;
      if (!sliding) {
        if (Math.abs(x - from) < slack) return 0;
        sliding = true;
        last = from + Math.sign(x - from) * slack;
      }
      const turn = (x - last) * gain;
      last = x;
      sum += turn;
      return turn;
    },
    up() {
      const tap = held && !sliding;
      held = sliding = false;
      return tap;
    },
    cancel() {
      held = sliding = false;
    },
    get sliding() { return sliding; },
    /** radians turned since down(), for the 15 degree ticks */
    get sum() { return sum; },
  };
}

/** Which slice a direction means. Slice 0 is at the top, they follow clockwise. offset in slices. -1 inside the dead middle. */
export function wheelIndex(dx, dy, count, { dead = 26, offset = 0 } = {}) {
  if (Math.hypot(dx, dy) < dead) return -1;
  const turn = (Math.atan2(dx, -dy) / (Math.PI * 2) + 1) % 1;
  return (((Math.round(turn * count - offset) % count) + count) % count);
}
/** Angle of a slice in radians, clockwise from the top */
export const wheelAngle = (i, count, offset = 0) => ((i + offset) / count) * Math.PI * 2;

/**
 * Hold for a wheel, tap for the quick answer. press(), move(dx, dy), step(dt), release() -> { tap, index }.
 * With sticky: a tap opens the wheel and it stays until something is chosen.
 */
export function createHoldWheel({ count, offset = 0, delay = 0.2, dead = 26, reach = 110 }) {
  let held = false, open = false, time = 0, x = 0, y = 0;
  return {
    press() {
      held = true;
      open = false;
      time = x = y = 0;
    },
    move(dx, dy) {
      if (!held) return;
      x += dx;
      y += dy;
      const d = Math.hypot(x, y);
      if (d > reach) {
        x *= reach / d;
        y *= reach / d;
      }
      if (d > dead * 1.4) open = true; // a fast flick does not wait for the wheel
    },
    step(dt) {
      if (held && !open && (time += dt) >= delay) open = true;
      return open;
    },
    release() {
      const result = { tap: held && !open, index: held && open ? this.index : -1 };
      held = open = false;
      return result;
    },
    cancel() {
      held = open = false;
    },
    get index() { return wheelIndex(x, y, count, { offset, dead }); },
    get open() { return open; },
    get held() { return held; },
  };
}

const NONE = { move: { x: 0, y: 0, mag: 0 }, look: { dx: 0, dy: 0 }, run: false, jump: false, jumpHeld: false, main: false, mainHeld: false, mainUp: false, lock: false, turn: 0, zoom: false, decoy: false, hairball: false, stomp: false, swat: false, gadget: false, reload: false, hop: false, whistle: false, follow: false, taunt: -1, say: -1, touch: false };
/** @returns {import('../core/types.js').Controls} nothing pressed */
export const idle = (more) => ({ ...NONE, move: { ...NONE.move }, look: { ...NONE.look }, ...more });

/**
 * One frame of input as Controls.
 * @param {any} f frame of shared/input.js poll()
 * @param {{role:string, kind:number, locked:boolean, hopCue:any, tools?:any}} me
 * @param {{dt:number, sensitivity?:number, invert?:boolean, slide?:number, lockTap?:boolean, taunt?:number, say?:number, wheel?:boolean, zoomed?:boolean}} o
 *   slide, lockTap = from createLockSlide, wheel = a wheel is open and owns the camera
 */
export function toControls(f, me, { dt, sensitivity = 1, invert = false, slide = 0, lockTap = false, taunt = -1, say = -1, wheel = false }) {
  const verbs = verbsOf(me), any = (how, verb) => verbs[verb].some((raw) => f[how](raw)), zoom = any('down', 'zoom'), k = sensitivity * (zoom ? 0.6 : 1), jump = any('pressed', 'jump');
  return {
    move: { x: f.move.x, y: f.move.y, mag: f.move.mag },
    look: wheel ? { dx: 0, dy: 0 } : { dx: f.look.dx * k, dy: f.look.dy * k * (invert ? -1 : 1) },
    run: any('down', 'run'), jump, jumpHeld: any('down', 'jump'),
    main: any('pressed', 'main') && !wheel, mainHeld: any('down', 'main') && !wheel, mainUp: any('released', 'main'),
    lock: any('pressed', 'lock') || lockTap,
    turn: me.kind >= 0 ? (any('down', 'left') ? TURN_SPEED * dt : 0) - (any('down', 'right') ? TURN_SPEED * dt : 0) - (wheel ? 0 : f.wheel) * STEP + slide : 0,
    zoom, decoy: any('pressed', 'decoy'), hairball: any('pressed', 'hairball'), stomp: any('pressed', 'stomp'), swat: any('pressed', 'swat'), gadget: any('pressed', 'gadget'), reload: any('pressed', 'reload'),
    // After a stomp the hider's own jump is the hop
    hop: any('pressed', 'hop') || (!!me.hopCue && jump), whistle: any('pressed', 'whistle'), follow: any('pressed', 'follow'),
    taunt, say, touch: f.device === 'touch',
  };
}
