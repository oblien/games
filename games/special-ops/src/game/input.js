// input.js: everything the player's hands do, as one snapshot per frame.
// Keyboard and mouse (pointer lock, raw mouse where the browser has it), gamepad (standard mapping), and touch
// (controls this module builds). The game reads the snapshot and never looks at a key, a button or a finger.
//
// Exported API
//   createInput(target, settings, opts?) -> input
//       target     the element that takes the pointer lock (the canvas)
//       settings   from settings.js (get, set, onChange); may be null: defaults are used
//       opts.touchRoot   element the touch controls are put in (default: target.parentElement). It must cover
//                        the game view; the controls fill it and are shown only while input.locked.
//       opts.noLock      true: never ask for the pointer lock; lock() succeeds at once and the mouse counts as
//                        it is (for tests; also set by ?nolock=1 in the address)
//       opts.forceTouch  true: build the touch controls on any device (also ?touch=1)
//       opts.pauseButton false: no pause button among the touch controls
//
//   input.frame() -> snap        call once per rendered frame. The SAME object every time; copy what you keep.
//     axes     moveX (-1..1, right is +), moveZ (-1..1, forward is +); length never above 1
//     look     lookDX, lookDY: radians turned since the last frame, sensitivity, invert and lookScale applied.
//              lookDX > 0 turns right (three.js: yaw -= lookDX). lookDY > 0 looks up (pitch += lookDY).
//     held     fire, ads, sprint, crouch, leanL, leanR, score, useHeld
//     edges    true for exactly one frame: fireDown, adsDown, crouchDown, jump, reload, swap, slot1, slot2,
//              melee, use, light (the weapon light), pause, camNext, camPrev, any
//     wheel    whole wheel notches since the last frame (+ is away from the hand). When it is not 0 and swap
//              is true, the swap came from the wheel (a scope may want the wheel for its zoom instead).
//     menus    uiX, uiY (-1, 0, 1; right and DOWN are +; they repeat while held), uiAccept, uiBack: only while
//              not locked, from the keyboard and the gamepad
//     locked   same as input.locked;  device  'kbm' | 'pad' | 'touch': what the player used last (for prompts)
//     Movement, look, held states and the gameplay edges are zero while not locked. pause, camNext, camPrev,
//     any and the menu fields always work.
//   input.lookScale              number the caller sets (1 by default): look is multiplied by it. Set it to
//                                settings.get('sensAds') while aiming.
//   input.lock()                 take the player's hands: asks for the pointer lock (call it from a click or a
//                                key press), or shows the touch controls when the last press was a finger. When
//                                the browser refuses (no gesture, or too soon after Esc) the next click on the
//                                game asks again. A machine with both gets what was used last: the mouse takes
//                                the pointer and hides the touch controls, a finger brings them back.
//   input.unlock()               give them back (menus, death): frees the pointer, hides the touch controls,
//                                releases everything held
//   input.locked                 true while gameplay input is live
//   input.pending                true while lock() was asked and is not granted yet ("click to continue")
//   input.onLock(fn) -> off()    fn(locked) on every change. Losing the lock without unlock() (Esc, Alt+Tab,
//                                a hidden tab) also gives one `pause` edge, because the browser eats that Esc.
//   input.setOverride(partial | null)   force snapshot fields (tests, demos). Calls add up; a field set to
//                                undefined is let go; null clears all. A forced edge, look delta or wheel
//                                step lasts one frame; a forced held state or move axis until changed.
//                                fireDown, adsDown and crouchDown follow a forced fire, ads or crouch.
//   input.release()              let go of every key, button, finger and toggle (call on death and respawn)
//   input.unlatch(what?)         'ads' | 'crouch' | nothing for both: forget a toggled-on aim or crouch. For the
//                                game to call when it ended that state itself (weapon change, vault, ...).
//                                Two cases are built in: a jump ends a toggled crouch, and so does running
//                                (sprint held, moving forward, not aiming), one frame after it starts.
//   input.isTouch, input.hasGamepad, input.device
//   input.binds                  { action: [code, ...] } as in force now (read only)
//   input.rebind(action, code, slot = 0) -> { ok, took }   took: the action the code was taken from (it gets
//                                this action's old code in exchange), or null. Saved through settings 'binds'.
//   input.resetBinds()
//   input.captureNext() -> Promise<code | null>   the next key, mouse button or wheel notch, for a "press a
//                                key" prompt; Esc answers null. Nothing else reacts to that press.
//   input.rumble(strong, weak, ms)   gamepad vibration, 0..1 each; does nothing where there is none
//   input.destroy()
//   DEFAULT_BINDS                the default keys; BIND_ACTIONS: the rebindable actions in menu order
//   bindLabel(code) -> text      'KeyW' -> 'W', 'Mouse0' -> 'Left Mouse', 'ShiftLeft' -> 'Shift'
//   stickResponse(x, y, dead, outer, curve, out) -> out   radial dead zone and curve (pure; out is [x, y])
//
// Codes are KeyboardEvent.code values (physical keys, so WASD stays put on any layout), plus 'Mouse0'..'Mouse4'
// and 'WheelUp' / 'WheelDown'. Esc always pauses and cannot be bound to anything else.
// Keys are the original's (docs/spec/weapons_actions_input.md, section 13.1): WASD and the up / down arrows
// move, the left / right arrows turn at a rate (and step through the cameras, as A / D do), Shift sprint, Space
// jump, C or Ctrl crouch, Q / E lean, R reload, 1 / 2 weapons, 4 or the wheel swap, F weapon light, G use, the thumb mouse
// button or V melee, Tab scoreboard, Esc or P pause.
// Gamepad: left stick move, right stick look, LT aim, RT fire, A jump, B crouch (toggle), X reload, Y swap,
// L3 sprint (until the stick comes back), R3 melee, LB / RB lean (and previous / next camera), D-pad left /
// right slot 1 / 2 (and previous / next camera), D-pad down use, D-pad up weapon light, Start pause, Back scoreboard. While the
// sights are up the stick turns 0.336 times as fast (the original's ratio), on top of lookScale.
// Touch: left thumb stick where the thumb lands (pushed to the rim, forward: sprint), drag on the right to
// look, buttons: fire (drag it to aim while firing), aim (toggle), jump, crouch (toggle), reload, swap, melee, pause.

// ---- Mouse -------------------------------------------------------------------------------------------------
// The original turns (axis sensitivity 0.07) x (FOV scale 0.01111) x (field of view) x (yaw scale 2.5) degrees
// per mouse count, times the player's own sensitivity option (docs/spec/camera.md section 6,
// weapons_actions_input.md section 13.3). The default of that option was not found; 0.4 stands in for it, so
// sens 1 turns 0.093 degrees per count at the 120 degree lens: a full turn in about 12 cm at 800 dpi.
import { boxOf, pointX, pointY } from '../engine/turn.js';
const MOUSE_SENS_BASE = 0.4;
const MOUSE_DEG_PER_COUNT_PER_FOV_DEG = 0.07 * 0.01111 * 2.5 * MOUSE_SENS_BASE;
const FOV_DEFAULT = 120;
// The arrow keys turn like a stick held hard over (the original's "turn at a rate"): radians a second, sens 1.
const KEY_TURN_RATE = 2.9;
// Right after the lock is granted some browsers report the cursor's jump to the centre as a move.
const LOCK_SETTLE_MS = 120;
const LOCK_SETTLE_MAX_COUNTS = 60;
// A lone huge delta in the middle of calm movement is a browser glitch, not a hand.
const SPIKE_MIN_COUNTS = 200;
const SPIKE_RATIO = 6;
const SPIKE_FLOOR_COUNTS = 12;
const SPIKE_HOLD_MS = 50;
const WHEEL_NOTCH_PX = 60;
const WHEEL_LINE_PX = 33;
const WHEEL_IDLE_MS = 200;
const WHEEL_BIND_GAP_MS = 220;        // one weapon swap per flick of the wheel; a touch pad sends dozens
const PAUSE_GAP_MS = 300;             // Esc and the loss of the lock it causes are one pause, not two

// ---- Gamepad -----------------------------------------------------------------------------------------------
const PAD_MOVE_DEAD = 0.15;           // both dead zones are the original's (weapons_actions_input.md 13.2)
const PAD_LOOK_DEAD = 0.15;
const PAD_ADS_SCALE = 0.42 / 1.25;    // and so is how much slower the stick turns while aiming (13.3)
const PAD_OUTER = 0.96;               // worn sticks do not reach 1
const PAD_LOOK_CURVE = 2.0;           // fine aim near the centre
const PAD_YAW_RATE = 2.9;             // radians a second at full push, gamepadSens 1
const PAD_PITCH_RATE = 1.9;
const PAD_BOOST_AT = 0.9;             // held this far over ...
const PAD_BOOST_DELAY = 0.12;         // ... for this long ...
const PAD_BOOST_RAMP = 0.4;           // ... the turn speeds up over this time ...
const PAD_BOOST_EXTRA = 0.9;          // ... by up to this share (pitch gets half)
const PAD_TRIGGER_ON = 0.5;
const PAD_TRIGGER_OFF = 0.3;
const PAD_SPRINT_KEEP = 0.5;          // a clicked sprint ends when the stick comes back under this
const PAD_SCAN_MS = 1000;             // how often to look for a pad while none is known
const UI_REPEAT_DELAY = 0.4;
const UI_REPEAT_RATE = 0.12;
const UI_STICK_ON = 0.6;

const B_A = 1 << 0;
const B_B = 1 << 1;
const B_X = 1 << 2;
const B_Y = 1 << 3;
const B_LB = 1 << 4;
const B_RB = 1 << 5;
const B_BACK = 1 << 8;
const B_START = 1 << 9;
const B_L3 = 1 << 10;
const B_R3 = 1 << 11;
const B_UP = 1 << 12;
const B_DOWN = 1 << 13;
const B_LEFT = 1 << 14;
const B_RIGHT = 1 << 15;

// ---- Touch (CSS pixels at scale 1: a phone held sideways, about 390 high) ------------------------------------
const TOUCH_DEG_PER_PX_PER_FOV_DEG = 0.3 / 120;   // half a phone screen of drag is a bit over a quarter turn
const TOUCH_BASE_HEIGHT = 390;
const TOUCH_SCALE_MIN = 0.85;
const TOUCH_SCALE_MAX = 1.3;
const TOUCH_LEFT_ZONE = 0.42;         // share of the width that belongs to the move thumb
const TOUCH_HIT_SLOP = 1.16;          // a button answers a little outside its rim
const TOUCH_DRAG_SLOP_PX = 10;        // travel before a held button (not fire) starts turning the view
const STICK_RADIUS = 60;
const STICK_HOME_X = 122;             // where the stick waits, from the left and bottom edges
const STICK_HOME_Y = 116;
const STICK_DEAD = 0.14;
const STICK_FOLLOW = 1.3;             // the base trails a thumb that goes further than this many radii
const STICK_SPRINT_ON = 1.0;          // pushed to the rim ...
const STICK_SPRINT_OFF = 0.85;
const STICK_SPRINT_FWD_ON = 0.5;      // ... and mostly forward
const STICK_SPRINT_FWD_OFF = 0.3;
// Centre of each button from the RIGHT and BOTTOM edges (or `left` / `top`), and its diameter.
// Fire sits where the thumb rests; the others ring it at one thumb-length, most used closest to hand.
const TOUCH_BUTTONS = [
  { id: 'fire', d: 86, x: 100, y: 94, drag: true },
  { id: 'ads', d: 62, x: 207, y: 58, drag: true },
  { id: 'crouch', d: 54, x: 204, y: 146 },
  { id: 'jump', d: 60, x: 132, y: 204 },
  { id: 'reload', d: 52, x: 46, y: 196 },
  { id: 'swap', d: 48, x: 216, y: 232 },
  { id: 'melee', d: 46, x: 42, y: 262 },
  { id: 'pause', d: 44, left: 172, top: 32 },       // beside the plan in the corner, not on it
];
const TOUCH_MARGIN = 8;
const TOUCH_MIN_D = 40;               // no control gets smaller than this, whatever the screen or the setting
const TOUCH_GAP = 16;                 // least room between the resting stick and the buttons

const ICONS = {
  fire: '<g transform="rotate(45 12 12)"><path d="M12 2.4c1.9 2.3 2.9 4.9 2.9 7.8v6.6H9.1v-6.6c0-2.9 1-5.5 2.9-7.8z"/><path d="M9.1 13.3h5.8M8.2 16.8h7.6v3.4H8.2z"/></g>',
  ads: '<circle cx="12" cy="12" r="6.6"/><path d="M12 1.8v5.4M12 16.8v5.4M1.8 12h5.4M16.8 12h5.4"/><circle cx="12" cy="12" r="0.9" fill="currentColor"/>',
  jump: '<path d="M5.5 13.2 12 6.7l6.5 6.5M5.5 19 12 12.5l6.5 6.5"/>',
  crouch: '<path d="M5.5 5.6 12 12.1l6.5-6.5M4.6 18.4h14.8"/>',
  reload: '<path d="M19.4 12a7.4 7.4 0 1 1-2.5-5.55"/><path d="M17.6 2.5l-.5 4.1-4.1-.5"/>',
  melee: '<path d="M20.4 3.6 9.6 14.4l-2.4-2.4C10.8 8 15 4.8 20.4 3.6z"/><path d="M5.9 11.3l6.8 6.8M8.3 15.7l-4 4" stroke-width="2.3"/>',
  swap: '<path d="M4 8.4h14.6M15.4 4.9l3.5 3.5-3.5 3.5M20 15.6H5.4M8.6 12.1l-3.5 3.5 3.5 3.5"/>',
  pause: '<path d="M9 6.2v11.6M15 6.2v11.6" stroke-width="2.4"/>',
};

const TOUCH_CSS = `
.soi-t{position:absolute;left:0;top:0;right:0;bottom:0;overflow:hidden;display:none;touch-action:none;
user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;
outline:0;font-size:0;line-height:0}
.soi-t.on{display:block}
.soi-t *{pointer-events:none;box-sizing:border-box}
.soi-t-btn{position:absolute;left:0;top:0;border-radius:50%;display:flex;align-items:center;justify-content:center;
color:rgba(240,245,240,.94);border:1.5px solid rgba(232,238,232,.55);
background:linear-gradient(180deg,rgba(255,255,255,.11),rgba(255,255,255,0) 58%),rgba(9,12,13,.46);
box-shadow:0 0 0 1px rgba(0,0,0,.34),0 2px 8px rgba(0,0,0,.32);
transition:transform .06s ease-out,border-color .08s,color .08s,box-shadow .12s}
.soi-t-btn svg{width:46%;height:46%;overflow:visible;fill:none;stroke:currentColor;stroke-width:1.7;
stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 1px rgba(0,0,0,.6))}
.soi-t-btn.down{transform:scale(.93);color:#fff;border-color:#fff;
background:linear-gradient(180deg,rgba(255,255,255,.3),rgba(255,255,255,.08) 58%),rgba(60,68,68,.6)}
.soi-t-btn.latched{color:rgb(255,204,128);border-color:rgb(255,190,100);
box-shadow:0 0 0 1px rgba(0,0,0,.34),0 0 14px rgba(255,170,60,.5),inset 0 0 12px rgba(255,170,60,.22)}
.soi-t-fire{border-width:2px;border-color:rgba(255,204,144,.85);
background:linear-gradient(180deg,rgba(255,226,190,.14),rgba(255,226,190,0) 58%),rgba(22,15,9,.5)}
.soi-t-fire::before{content:"";position:absolute;left:-10%;top:-10%;right:-10%;bottom:-10%;border-radius:50%;
border:1.5px dashed rgba(232,238,232,.34)}
.soi-t-fire.down{border-color:rgb(255,220,170);
background:linear-gradient(180deg,rgba(255,236,210,.42),rgba(255,236,210,.1) 58%),rgba(150,92,36,.62)}
.soi-t-pause{border-color:rgba(232,238,232,.42);color:rgba(240,245,240,.8)}
.soi-t-stick{position:absolute;left:0;top:0;border-radius:50%;border:1.5px solid rgba(232,238,232,.42);
background:radial-gradient(circle,rgba(9,12,13,.12) 36%,rgba(9,12,13,.44) 100%);
box-shadow:0 0 0 1px rgba(0,0,0,.28);opacity:.62;transition:opacity .15s}
.soi-t-stick.on{opacity:1}
.soi-t-stick svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;fill:none;
stroke:rgba(232,238,232,.6);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.soi-t-stick .soi-t-run{stroke:rgba(232,238,232,.42);transition:stroke .1s}
.soi-t-stick.sprint .soi-t-run{stroke:rgb(255,204,128)}
.soi-t-stick.sprint{border-color:rgba(255,190,100,.9)}
.soi-t-knob{position:absolute;left:28%;top:28%;width:44%;height:44%;border-radius:50%;
border:1.5px solid rgba(240,245,240,.75);box-shadow:0 0 0 1px rgba(0,0,0,.3),0 2px 7px rgba(0,0,0,.4);
background:linear-gradient(180deg,rgba(255,255,255,.3),rgba(255,255,255,.06) 60%),rgba(120,130,126,.42)}
`;

const STICK_SVG = '<svg viewBox="-50 -50 100 100"><path d="M0-46v6M0 40v6M-46 0h6M40 0h6"/>'
  + '<path class="soi-t-run" d="M-7-56 0-63l7 7M-7-64 0-71l7 7"/></svg>';

// ---- Keys --------------------------------------------------------------------------------------------------
export const DEFAULT_BINDS = Object.freeze({
  forward: Object.freeze(['KeyW', 'ArrowUp']),
  back: Object.freeze(['KeyS', 'ArrowDown']),
  left: Object.freeze(['KeyA']),
  right: Object.freeze(['KeyD']),
  turnL: Object.freeze(['ArrowLeft']),
  turnR: Object.freeze(['ArrowRight']),
  fire: Object.freeze(['Mouse0']),
  ads: Object.freeze(['Mouse2']),
  sprint: Object.freeze(['ShiftLeft', 'ShiftRight']),
  jump: Object.freeze(['Space']),
  // Ctrl is only the second key: Ctrl+W closes the tab and no page can stop that.
  crouch: Object.freeze(['KeyC', 'ControlLeft']),
  leanL: Object.freeze(['KeyQ']),
  leanR: Object.freeze(['KeyE']),
  reload: Object.freeze(['KeyR']),
  swap: Object.freeze(['WheelUp', 'WheelDown', 'Digit4']),
  slot1: Object.freeze(['Digit1']),
  slot2: Object.freeze(['Digit2']),
  use: Object.freeze(['KeyG']),
  // the weapon light on the night maps
  light: Object.freeze(['KeyF']),
  // The thumb button is the original's; V is for a mouse that has none.
  melee: Object.freeze(['Mouse3', 'KeyV']),
  score: Object.freeze(['Tab']),
  pause: Object.freeze(['KeyP']),
});
export const BIND_ACTIONS = Object.freeze(Object.keys(DEFAULT_BINDS));

// Actions that are a single press: the snapshot field has the action's name.
const PLAY_EDGES = ['jump', 'reload', 'swap', 'slot1', 'slot2', 'use', 'light', 'melee'];
const PLAY_EDGE_SET = new Set(PLAY_EDGES);
const MENU_EDGES = ['pause', 'camNext', 'camPrev', 'any', 'uiAccept', 'uiBack'];
const ONE_FRAME_FIELDS = new Set([...PLAY_EDGES, ...MENU_EDGES, 'fireDown', 'adsDown', 'crouchDown', 'wheel', 'uiX', 'uiY', 'lookDX', 'lookDY']);
const MAX_CODES = 4;
const CODE_RE = /^[A-Za-z0-9]{1,24}$/;
// Esc belongs to the browser (it frees the pointer); the OS keys never reach a page reliably.
const RESERVED_CODES = new Set(['Escape', 'MetaLeft', 'MetaRight', 'OSLeft', 'OSRight', 'ContextMenu']);
// Left alone even in the middle of a fight: reload, full screen, the developer tools.
const BROWSER_KEYS = new Set(['F5', 'F11', 'F12']);
const SCROLL_KEYS = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End']);

const CODE_LABELS = {
  Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Right Shift', ControlLeft: 'Ctrl', ControlRight: 'Right Ctrl',
  AltLeft: 'Alt', AltRight: 'Right Alt', Tab: 'Tab', Escape: 'Esc', Enter: 'Enter', Backspace: 'Backspace',
  CapsLock: 'Caps Lock', ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right',
  Mouse0: 'Left Mouse', Mouse1: 'Middle Mouse', Mouse2: 'Right Mouse', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5',
  WheelUp: 'Wheel Up', WheelDown: 'Wheel Down', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[',
  BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: '\'', Comma: ',', Period: '.', Slash: '/',
};
let layoutLabels = null;          // physical key -> the letter printed on it for this keyboard layout
let layoutAsked = false;

function askLayout() {
  if (layoutAsked || typeof navigator === 'undefined') return;
  layoutAsked = true;
  try {
    const p = navigator.keyboard && navigator.keyboard.getLayoutMap && navigator.keyboard.getLayoutMap();
    if (p && p.then) p.then((m) => { layoutLabels = m; }, () => {});
  } catch { /* not allowed in this frame: the US names are used */ }
}

export function bindLabel(code) {
  if (typeof code !== 'string' || !code) return '';
  if (CODE_LABELS[code]) return CODE_LABELS[code];
  const printed = layoutLabels && layoutLabels.get(code);
  if (printed) return printed.toUpperCase();
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return 'Num ' + code.slice(6);
  return code.replace(/([a-z])([A-Z0-9])/g, '$1 $2');
}

// A stick as a direction and a strength: nothing inside `dead`, full at `outer`, bent by `curve` between.
// The dead zone is round (on the length), so diagonals are not pulled onto the axes.
export function stickResponse(x, y, dead, outer, curve, out) {
  const m = Math.hypot(x, y);
  if (!(m > dead) || !(outer > dead)) { out[0] = 0; out[1] = 0; return out; }
  const n = Math.min(1, (m - dead) / (outer - dead));
  const k = (curve === 1 ? n : Math.pow(n, curve)) / m;
  out[0] = x * k;
  out[1] = y * k;
  return out;
}

function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

function isTyping(el) {
  if (!el || !el.tagName) return false;
  const tag = el.tagName;
  return tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable === true
    || (tag === 'INPUT' && !/^(button|checkbox|radio|range|submit|reset|color|file|image)$/i.test(el.type || ''));
}

function isControl(el) {
  return !!(el && el.closest && el.closest('button,a[href],input,select,textarea,summary,[tabindex],[contenteditable=""],[contenteditable="true"]'));
}

function detectTouch(win) {
  try {
    const mm = (q) => !!(win.matchMedia && win.matchMedia(q).matches);
    const points = (win.navigator && win.navigator.maxTouchPoints) || 0;
    // A phone or tablet: the main pointer is a finger. A laptop with a touch screen is not one.
    return mm('(pointer: coarse)') || (points > 0 && !mm('(any-pointer: fine)'));
  } catch { return false; }
}

export function createInput(target, settings, opts = {}) {
  const doc = target.ownerDocument || document;
  const win = doc.defaultView || window;
  let query = null;
  try { query = new URLSearchParams(win.location.search); } catch { /* no address: no switches */ }
  const canLock = typeof target.requestPointerLock === 'function';
  // Without a pointer lock (the test switch, or a browser that has none) the plain mouse steers.
  const freeMouse = opts.noLock === true || (query && query.get('nolock') === '1') || !canLock;
  // Forced touch controls (tests, screenshots on a desktop) also answer the mouse and never give way to it.
  const forcedTouch = opts.forceTouch === true || !!(query && query.get('touch') === '1');
  let isTouch = forcedTouch || detectTouch(win);
  let fingerLast = isTouch;         // the last press on the page was a finger (or a pen), not a mouse
  const wantPauseButton = opts.pauseButton !== false;
  askLayout();

  // ---- settings, cached: frame() must not call into settings
  const cfg = { sens: 1, fov: FOV_DEFAULT, invertY: false, adsToggle: false, crouchToggle: true, gamepadSens: 1, touchSens: 1, touchScale: 1 };
  const CFG_KEYS = Object.keys(cfg);
  let binds = {};
  let codeMap = new Map();          // code -> the actions it presses

  function applyBinds(next) {
    const frozen = {};
    codeMap = new Map();
    for (const action of BIND_ACTIONS) {
      frozen[action] = Object.freeze(next[action].slice());
      for (const code of frozen[action]) {
        if (!codeMap.has(code)) codeMap.set(code, []);
        codeMap.get(code).push(action);
      }
    }
    binds = Object.freeze(frozen);
  }

  function readBinds() {
    const saved = (settings && settings.get('binds')) || {};
    const next = {};
    for (const action of BIND_ACTIONS) {
      const list = Array.isArray(saved[action]) ? saved[action].filter((c) => typeof c === 'string' && CODE_RE.test(c) && !RESERVED_CODES.has(c)).slice(0, MAX_CODES) : null;
      next[action] = list || DEFAULT_BINDS[action];
    }
    applyBinds(next);
  }

  function readSetting(key) {
    const v = settings ? settings.get(key) : undefined;
    if (typeof cfg[key] === 'boolean') cfg[key] = v === true;
    else if (typeof v === 'number' && Number.isFinite(v) && v > 0) cfg[key] = v;
  }

  for (const k of CFG_KEYS) readSetting(k);
  readBinds();

  // ---- state
  const down = {};       // action -> how many of its keys are held
  const tap = {};        // pressed since the last frame: a press and release inside one frame still counts
  const rel = {};        // released since the last frame
  const again = {};      // released and pressed again inside one frame: a second click
  const at = {};         // order of the latest press: of two opposite keys the later one wins
  for (const a of BIND_ACTIONS) { down[a] = 0; tap[a] = false; rel[a] = false; again[a] = false; at[a] = 0; }
  const edge = { uiX: 0, uiY: 0 };
  for (const e of PLAY_EDGES) edge[e] = false;
  for (const e of MENU_EDGES) edge[e] = false;
  const heldCodes = new Set();
  let pressOrder = 0;

  let wantLock = false;
  let realLocked = false;
  let virtualLock = false;      // touch, a gamepad without the pointer, or the test switch
  let expectUnlock = false;
  let requestOpen = false;
  let locked = false;
  let lockT = -1e9;
  const lockFns = new Set();

  let device = isTouch ? 'touch' : 'kbm';
  let mouseDX = 0;
  let mouseDY = 0;
  let avgMag = 0;
  let lastMoveT = 0;
  let spikeDX = 0;
  let spikeDY = 0;
  let spikeT = 0;               // 0: nothing is held back
  let wheelAcc = 0;
  let wheelSteps = 0;
  let lastWheelT = 0;
  let lastWheelBindT = -1e9;
  let lastPauseT = -1e9;
  let ctrlGuard = false;

  let adsLatch = false;
  let crouchLatch = false;
  let prevFire = false;
  let prevAds = false;
  let prevCrouch = false;
  let lastFrameT = win.performance.now();

  let override = null;
  let overrideOnce = null;
  let capture = null;           // the waiting captureNext(): { resolve }

  const pad = {
    ok: typeof win.navigator.getGamepads === 'function', seen: false, has: false, index: -1, scanT: -1e9, buttons: 0,
    mx: 0, mz: 0, lookX: 0, lookY: 0, fire: false, ads: false, sprint: false, leanL: false, leanR: false, score: false,
    boostT: 0, uiDirX: 0, uiDirY: 0, uiT: 0,
  };
  const vec = [0, 0];

  const snap = {
    moveX: 0, moveZ: 0, lookDX: 0, lookDY: 0, wheel: 0,
    fire: false, ads: false, sprint: false, crouch: false, leanL: false, leanR: false, score: false, useHeld: false,
    fireDown: false, adsDown: false, crouchDown: false,
    jump: false, reload: false, swap: false, slot1: false, slot2: false, melee: false, use: false, light: false,
    pause: false, camNext: false, camPrev: false, any: false,
    uiX: 0, uiY: 0, uiAccept: false, uiBack: false,
    locked: false, device,
  };

  // ---- presses
  function pressAction(a) {
    down[a]++;
    tap[a] = true;
    if (rel[a]) again[a] = true;
    at[a] = ++pressOrder;
    if (PLAY_EDGE_SET.has(a)) edge[a] = true;
    else if (a === 'pause') pushPause();
  }

  function releaseAction(a) {
    if (down[a] > 0) down[a]--;
    rel[a] = true;
  }

  function pressCode(code) {
    if (heldCodes.has(code)) return;
    heldCodes.add(code);
    const acts = codeMap.get(code);
    if (acts) for (let i = 0; i < acts.length; i++) pressAction(acts[i]);
  }

  function releaseCode(code) {
    if (!heldCodes.delete(code)) return;
    const acts = codeMap.get(code);
    if (acts) for (let i = 0; i < acts.length; i++) releaseAction(acts[i]);
  }

  function pushPause() {
    const now = win.performance.now();
    if (now - lastPauseT < PAUSE_GAP_MS) return;
    lastPauseT = now;
    edge.pause = true;
  }

  function setCtrlGuard(on) {
    if (on === ctrlGuard) return;
    ctrlGuard = on;
    // Ctrl+W cannot be stopped, but with this the browser asks before it closes the tab. Only while Ctrl
    // is held in play, so leaving the page is never nagged otherwise.
    if (on) win.addEventListener('beforeunload', onBeforeUnload);
    else win.removeEventListener('beforeunload', onBeforeUnload);
  }

  function onBeforeUnload(e) {
    e.preventDefault();
    e.returnValue = '';
  }

  function releaseKeys() {
    heldCodes.clear();
    for (const a of BIND_ACTIONS) { if (down[a] > 0) rel[a] = true; down[a] = 0; }
    setCtrlGuard(false);
  }

  function release() {
    releaseKeys();
    for (const a of BIND_ACTIONS) { tap[a] = false; again[a] = false; }
    adsLatch = false;
    crouchLatch = false;
    pad.sprint = false;
    mouseDX = mouseDY = 0;
    spikeT = 0;
    wheelAcc = 0;
    wheelSteps = 0;
    touchReleaseAll();
  }

  function unlatch(what) {
    if (what !== 'crouch') adsLatch = false;
    if (what !== 'ads') crouchLatch = false;
  }

  function setDevice(d) {
    device = d;
  }

  // ---- lock
  function updateLocked() {
    const l = wantLock && (realLocked || virtualLock);
    const changed = l !== locked;
    if (changed) {
      locked = l;
      if (l) {
        // What was pressed to get here (the click on Play) is not a shot.
        for (const a of BIND_ACTIONS) { tap[a] = false; rel[a] = false; again[a] = false; }
        for (const e of PLAY_EDGES) edge[e] = false;
        mouseDX = mouseDY = 0;
        spikeT = 0;
        wheelAcc = 0;
        wheelSteps = 0;
        lockT = win.performance.now();
      } else {
        release();
      }
    }
    // The touch controls are for fingers: while the mouse has the pointer they are out of the way.
    touchShow(isTouch && l && !realLocked);
    if (!changed) return;
    for (const fn of lockFns) {
      try { fn(l); } catch (err) { console.error('input: a lock listener threw', err); }
    }
  }

  let rawOk = true;             // false once the browser said it has no raw mouse input
  function requestLock() {
    if (!canLock || freeMouse || realLocked || requestOpen) return;
    requestOpen = true;
    let p = null;
    try {
      // Raw input: no pointer acceleration from the operating system, the hand decides alone.
      p = rawOk ? target.requestPointerLock({ unadjustedMovement: true }) : target.requestPointerLock();
    } catch { requestOpen = false; lockRefused(); return; }
    if (p && typeof p.then === 'function') {
      p.then(() => { requestOpen = false; }, (err) => {
        requestOpen = false;
        if (rawOk && err && err.name === 'NotSupportedError') { rawOk = false; requestLock(); return; }
        lockRefused();
      });
    } else {
      // Older browsers answer only through the two events below.
      requestOpen = false;
    }
  }

  function lockRefused() {
    // No gesture, or too soon after Esc. A gamepad player gets on without the pointer; anyone else is
    // asked again on the next click on the game (onAnyPointerDown), which is why `pending` stays true.
    if (wantLock && device === 'pad') { virtualLock = true; updateLocked(); }
  }

  function onLockChange() {
    const now = doc.pointerLockElement === target;
    if (now === realLocked) return;
    realLocked = now;
    if (now) lockT = win.performance.now();     // the cursor's jump to the centre comes with the grant itself
    if (!now) {
      if (!expectUnlock && wantLock) {
        // The browser took the pointer back (Esc, Alt+Tab, a dialog) and swallowed the key: say "pause" for it.
        wantLock = false;
        virtualLock = false;
        pushPause();
      }
      expectUnlock = false;
    } else if (!wantLock) {
      // Granted after the game stopped wanting it (unlock() while the request was open): hand it back.
      expectUnlock = true;
      try { doc.exitPointerLock(); } catch { /* already gone */ }
    }
    updateLocked();
    // lock() called while our own release was still on its way: ask again now that it is through.
    if (!now && wantLock) requestLock();
  }

  function onLockError() {
    if (requestOpen) return;          // the promise path reports this one
    lockRefused();
  }

  function lock() {
    wantLock = true;
    // A finger gets the touch controls at once. A mouse gets the pointer, also on a machine that has both.
    const byFinger = isTouch && (forcedTouch || fingerLast);
    if (freeMouse || byFinger) virtualLock = true;
    updateLocked();
    if (!byFinger) requestLock();
  }

  function unlock() {
    wantLock = false;
    virtualLock = false;
    if (realLocked) {
      expectUnlock = true;
      try { doc.exitPointerLock(); } catch { /* already gone */ }
    }
    updateLocked();
  }

  const mouseLive = () => realLocked || (freeMouse && locked);

  // ---- keyboard
  function onKeyDown(e) {
    if (isTyping(e.target)) return;
    const code = e.code || '';
    if (capture) {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat && code) finishCapture(code === 'Escape' ? null : code);
      return;
    }
    // While the OS key is down the browser does not report other keys coming up: drop everything.
    if (e.metaKey || code === 'MetaLeft' || code === 'MetaRight') { releaseKeys(); return; }
    setDevice('kbm');
    if (locked) {
      if (!BROWSER_KEYS.has(code)) e.preventDefault();
    } else if (SCROLL_KEYS.has(code) && !isControl(e.target)) {
      e.preventDefault();
    }
    if (!locked) {
      // Menus: arrows and WASD move, with the keyboard's own repeat.
      if (code === 'ArrowUp' || code === 'KeyW') edge.uiY = -1;
      else if (code === 'ArrowDown' || code === 'KeyS') edge.uiY = 1;
      else if (code === 'ArrowLeft' || code === 'KeyA') edge.uiX = -1;
      else if (code === 'ArrowRight' || code === 'KeyD') edge.uiX = 1;
    }
    if (e.repeat) return;
    edge.any = true;
    if (code === 'Escape') { pushPause(); if (!locked) edge.uiBack = true; }
    // A focused button answers Enter and Space by itself; only an unfocused page needs the edge.
    if (!locked && (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') && !isControl(e.target)) edge.uiAccept = true;
    if (code === 'ArrowLeft' || binds.left.includes(code) || binds.turnL.includes(code)) edge.camPrev = true;
    if (code === 'ArrowRight' || binds.right.includes(code) || binds.turnR.includes(code)) edge.camNext = true;
    if (!code) return;
    pressCode(code);
    if (locked && (code === 'ControlLeft' || code === 'ControlRight')) setCtrlGuard(true);
  }

  function onKeyUp(e) {
    const code = e.code || '';
    if (locked && !BROWSER_KEYS.has(code)) e.preventDefault();
    if (code === 'MetaLeft' || code === 'MetaRight') { releaseKeys(); return; }
    releaseCode(code);
    if (code === 'ControlLeft' || code === 'ControlRight') setCtrlGuard(heldCodes.has('ControlLeft') || heldCodes.has('ControlRight'));
  }

  // ---- mouse
  function inTouchLayer(el) {
    return !!(touch.layer && el && touch.layer.contains(el));
  }

  function onMouseDown(e) {
    if (capture) {
      e.preventDefault();
      e.stopPropagation();
      finishCapture('Mouse' + e.button);
      return;
    }
    if (!mouseLive() || inTouchLayer(e.target)) return;
    setDevice('kbm');
    // Also stops the middle button's scroll mode and the side buttons' back and forward.
    e.preventDefault();
    pressCode('Mouse' + e.button);
  }

  function onMouseUp(e) {
    const code = 'Mouse' + e.button;
    if (!heldCodes.has(code)) return;
    e.preventDefault();
    releaseCode(code);
  }

  function onAuxClick(e) {
    if (mouseLive()) e.preventDefault();
  }

  function onMouseMove(e) {
    if (!mouseLive() || (!realLocked && inTouchLayer(e.target))) return;
    const dx = e.movementX || 0;
    const dy = e.movementY || 0;
    if (dx === 0 && dy === 0) return;
    const now = win.performance.now();
    const mag = Math.abs(dx) + Math.abs(dy);
    if (now - lockT < LOCK_SETTLE_MS && mag > LOCK_SETTLE_MAX_COUNTS) return;
    if (now - lastMoveT > 100) avgMag = 0;
    lastMoveT = now;
    if (spikeT) {
      // The move held back a moment ago: real if this one carries on the same way, a glitch if not.
      if (mag * 4 > Math.abs(spikeDX) + Math.abs(spikeDY) && dx * spikeDX + dy * spikeDY > 0) {
        mouseDX += spikeDX;
        mouseDY += spikeDY;
        avgMag = Math.abs(spikeDX) + Math.abs(spikeDY);
      }
      spikeT = 0;
    } else if (mag > SPIKE_MIN_COUNTS && mag > SPIKE_RATIO * (avgMag + SPIKE_FLOOR_COUNTS)) {
      spikeDX = dx;
      spikeDY = dy;
      spikeT = now;
      return;
    }
    avgMag += (mag - avgMag) * 0.4;
    mouseDX += dx;
    mouseDY += dy;
    setDevice('kbm');
  }

  function onWheel(e) {
    if (capture) {
      e.preventDefault();
      if (e.deltaY) finishCapture(e.deltaY < 0 ? 'WheelUp' : 'WheelDown');
      return;
    }
    if (!mouseLive()) return;
    e.preventDefault();               // no page scroll, no Ctrl+wheel zoom in the middle of a fight
    const now = win.performance.now();
    if (now - lastWheelT > WHEEL_IDLE_MS) wheelAcc = 0;
    lastWheelT = now;
    wheelAcc += e.deltaMode === 1 ? e.deltaY * WHEEL_LINE_PX : e.deltaMode === 2 ? e.deltaY * WHEEL_NOTCH_PX : e.deltaY;
    if (Math.abs(wheelAcc) < WHEEL_NOTCH_PX) return;
    const up = wheelAcc < 0;
    wheelAcc = 0;
    wheelSteps += up ? 1 : -1;
    if (now - lastWheelBindT < WHEEL_BIND_GAP_MS) return;
    lastWheelBindT = now;
    const code = up ? 'WheelUp' : 'WheelDown';
    pressCode(code);
    releaseCode(code);
  }

  function onContextMenu(e) {
    if (mouseLive() || e.target === target || inTouchLayer(e.target)) e.preventDefault();
  }

  function onAnyPointerDown(e) {
    edge.any = true;
    fingerLast = e.pointerType === 'touch' || e.pointerType === 'pen';
    const onGame = e.target === target || inTouchLayer(e.target);
    if (fingerLast) {
      // A finger on a machine we took for a desktop: it is a touch machine after all.
      const first = !isTouch;
      if (first) { isTouch = true; touchBuild(); }
      // The game is waiting for the player's hands and here is one: no pointer lock is needed for a finger.
      if (wantLock && (first || onGame)) { virtualLock = true; updateLocked(); }
    } else if (wantLock && !realLocked && !forcedTouch && onGame) {
      // The pointer lock was refused, or a finger had the controls: a mouse click on the game is the
      // gesture the lock needs.
      requestLock();
    }
  }

  function preventDefault(e) {
    e.preventDefault();
  }

  function onBlur() {
    releaseKeys();
    touchReleaseAll();
  }

  function onVisibility() {
    if (doc.visibilityState !== 'hidden') return;
    releaseKeys();
    touchReleaseAll();
    // A lock that is not the pointer's (touch, gamepad) is not taken away by the browser: ask for the pause here.
    if (locked && !realLocked) pushPause();
  }

  // ---- capture, rebinding
  function finishCapture(code) {
    const c = capture;
    capture = null;
    releaseKeys();
    if (c) c.resolve(code && CODE_RE.test(code) && !RESERVED_CODES.has(code) ? code : null);
  }

  function captureNext() {
    if (capture) capture.resolve(null);
    return new Promise((resolve) => { capture = { resolve }; });
  }

  function saveBinds(next) {
    const changed = {};
    for (const a of BIND_ACTIONS) {
      if (next[a].length !== DEFAULT_BINDS[a].length || next[a].some((c, i) => c !== DEFAULT_BINDS[a][i])) changed[a] = next[a];
    }
    if (settings) settings.set('binds', changed);      // the change comes back through onChange and is read there
    // No settings, or settings that did not keep it as given: it still holds for this session.
    if (!settings || JSON.stringify(settings.get('binds')) !== JSON.stringify(changed)) applyBinds(next);
    releaseKeys();
  }

  function rebind(action, code, slot = 0) {
    if (!BIND_ACTIONS.includes(action) || typeof code !== 'string' || !CODE_RE.test(code) || RESERVED_CODES.has(code)) return { ok: false, took: null };
    const next = {};
    for (const a of BIND_ACTIONS) next[a] = binds[a].slice();
    const mine = next[action];
    const i = clamp(Math.floor(slot) || 0, 0, Math.min(mine.length, MAX_CODES - 1));
    if (mine[i] === code) return { ok: true, took: null };
    const old = mine[i];
    const dup = mine.indexOf(code);
    if (dup >= 0) mine.splice(dup, 1);
    let took = null;
    for (const a of BIND_ACTIONS) {
      if (a === action) continue;
      const j = next[a].indexOf(code);
      if (j < 0) continue;
      // The other action is not left with nothing: it gets the key this one gives up.
      if (old && !next[a].includes(old)) next[a][j] = old; else next[a].splice(j, 1);
      took = took || a;
    }
    mine[Math.min(i, mine.length)] = code;
    saveBinds(next);
    return { ok: true, took };
  }

  function resetBinds() {
    const next = {};
    for (const a of BIND_ACTIONS) next[a] = DEFAULT_BINDS[a].slice();
    saveBinds(next);
  }

  // ---- gamepad
  function padClear() {
    pad.mx = pad.mz = pad.lookX = pad.lookY = 0;
    pad.use = pad.fire = pad.ads = pad.sprint = pad.leanL = pad.leanR = pad.score = false;
    pad.buttons = 0;
    pad.boostT = 0;
    pad.uiDirX = pad.uiDirY = 0;
  }

  function pollPad(dt, now) {
    pad.mx = pad.mz = pad.lookX = pad.lookY = 0;
    if (!pad.ok) return;
    if (!pad.seen && now - pad.scanT < PAD_SCAN_MS) return;
    pad.scanT = now;
    let list = null;
    try { list = win.navigator.getGamepads(); } catch { pad.ok = false; padClear(); pad.has = false; return; }   // the frame is not allowed to see gamepads
    let gp = null;
    for (let i = 0; list && i < list.length; i++) {
      const g = list[i];
      if (!g || !g.connected || g.buttons.length < 10 || g.axes.length < 4) continue;
      if (g.mapping === 'standard') { gp = g; break; }
      if (!gp) gp = g;
    }
    if (!gp) {
      if (pad.has) { pad.has = false; padClear(); }
      return;
    }
    pad.has = true;
    pad.seen = true;
    pad.index = gp.index;

    let bits = 0;
    const nb = Math.min(gp.buttons.length, 16);
    for (let i = 0; i < nb; i++) if (gp.buttons[i].pressed) bits |= 1 << i;
    const pressed = bits & ~pad.buttons;
    pad.buttons = bits;

    // Triggers are analogue: two thresholds, so a finger resting half way does not flutter.
    const lt = gp.buttons[6] ? Math.max(gp.buttons[6].value || 0, gp.buttons[6].pressed ? 1 : 0) : 0;
    const rt = gp.buttons[7] ? Math.max(gp.buttons[7].value || 0, gp.buttons[7].pressed ? 1 : 0) : 0;
    const hadAds = pad.ads;
    const hadFire = pad.fire;
    pad.ads = lt > (pad.ads ? PAD_TRIGGER_OFF : PAD_TRIGGER_ON);
    pad.fire = rt > (pad.fire ? PAD_TRIGGER_OFF : PAD_TRIGGER_ON);
    if (pressed || (pad.ads && !hadAds) || (pad.fire && !hadFire)) { setDevice('pad'); edge.any = true; }

    if (locked) {
      if (pad.ads && !hadAds && cfg.adsToggle) adsLatch = !adsLatch;
      if (pressed & B_A) edge.jump = true;
      if (pressed & B_B) crouchLatch = !crouchLatch;
      if (pressed & B_X) edge.reload = true;
      if (pressed & B_Y) edge.swap = true;
      if (pressed & B_R3) edge.melee = true;
      if (pressed & B_L3) pad.sprint = true;
      if (pressed & B_DOWN) edge.use = true;
      if (pressed & B_UP) edge.light = true;
      if (pressed & B_LEFT) edge.slot1 = true;
      if (pressed & B_RIGHT) edge.slot2 = true;
    } else {
      if (pressed & B_A) edge.uiAccept = true;
      if (pressed & B_B) edge.uiBack = true;
    }
    if (pressed & B_START) pushPause();
    if (pressed & (B_LB | B_LEFT)) edge.camPrev = true;
    if (pressed & (B_RB | B_RIGHT)) edge.camNext = true;
    pad.use = (bits & B_DOWN) !== 0;
    pad.leanL = (bits & B_LB) !== 0;
    pad.leanR = (bits & B_RB) !== 0;
    pad.score = (bits & B_BACK) !== 0;

    const lx = gp.axes[0] || 0;
    const ly = gp.axes[1] || 0;
    stickResponse(lx, ly, PAD_MOVE_DEAD, PAD_OUTER, 1, vec);
    pad.mx = vec[0];
    pad.mz = -vec[1];
    const moveLen = Math.hypot(vec[0], vec[1]);
    if (moveLen > 0.5) setDevice('pad');
    if (pad.sprint && !(bits & B_L3) && (moveLen < PAD_SPRINT_KEEP || pad.mz < 0.2)) pad.sprint = false;

    const rx = gp.axes[2] || 0;
    const ry = gp.axes[3] || 0;
    stickResponse(rx, ry, PAD_LOOK_DEAD, PAD_OUTER, 1, vec);
    const push = Math.hypot(vec[0], vec[1]);
    if (push > 0) {
      // Held hard over, the turn speeds up: a quick about-turn without giving up fine aim near the centre.
      pad.boostT = push >= PAD_BOOST_AT ? pad.boostT + dt : 0;
      const boost = PAD_BOOST_EXTRA * clamp((pad.boostT - PAD_BOOST_DELAY) / PAD_BOOST_RAMP, 0, 1);
      const bent = Math.pow(push, PAD_LOOK_CURVE) / push * cfg.gamepadSens * dt * (prevAds ? PAD_ADS_SCALE : 1);
      pad.lookX = vec[0] * bent * PAD_YAW_RATE * (1 + boost);
      pad.lookY = -vec[1] * bent * PAD_PITCH_RATE * (1 + boost * 0.5);
      if (push > 0.5) setDevice('pad');
    } else {
      pad.boostT = 0;
    }

    if (!locked) {
      // Menus: the D-pad or the left stick steps through the controls, repeating while held.
      const dx = (bits & B_RIGHT ? 1 : 0) - (bits & B_LEFT ? 1 : 0) || (lx > UI_STICK_ON ? 1 : lx < -UI_STICK_ON ? -1 : 0);
      const dy = (bits & B_DOWN ? 1 : 0) - (bits & B_UP ? 1 : 0) || (ly > UI_STICK_ON ? 1 : ly < -UI_STICK_ON ? -1 : 0);
      if (dx !== pad.uiDirX || dy !== pad.uiDirY) {
        pad.uiDirX = dx;
        pad.uiDirY = dy;
        pad.uiT = UI_REPEAT_DELAY;
        if (dx) edge.uiX = dx;
        if (dy) edge.uiY = dy;
      } else if (dx || dy) {
        pad.uiT -= dt;
        if (pad.uiT <= 0) {
          pad.uiT = UI_REPEAT_RATE;
          if (dx) edge.uiX = dx;
          if (dy) edge.uiY = dy;
        }
      }
    } else {
      pad.uiDirX = pad.uiDirY = 0;
    }
  }

  function rumble(strong, weak, ms) {
    if (!pad.has || device !== 'pad') return;
    try {
      const gp = win.navigator.getGamepads()[pad.index];
      const act = gp && gp.vibrationActuator;
      if (!act || !act.playEffect) return;
      const p = act.playEffect('dual-rumble', { duration: clamp(ms || 0, 0, 2000), strongMagnitude: clamp(strong || 0, 0, 1), weakMagnitude: clamp(weak || 0, 0, 1) });
      if (p && p.catch) p.catch(() => {});
    } catch { /* a pad without a motor */ }
  }

  // ---- touch
  const ROLE_NONE = 0;
  const ROLE_STICK = 1;
  const ROLE_LOOK = 2;
  const ROLE_BUTTON = 3;
  const touch = {
    root: opts.touchRoot || target.parentElement || doc.body,
    layer: null, style: null, stickEl: null, knobEl: null, buttons: [], observer: null,
    w: 0, h: 0, u: 1, stickR: STICK_RADIUS, homeX: 0, homeY: 0,
    ox: 0, oy: 0, mx: 0, mz: 0, sprint: false, stickOn: false,
    dx: 0, dy: 0, fire: false, fireTap: false, shown: false,
    shownAds: false, shownCrouch: false, shownSprint: false,
    pointers: [],
  };
  for (let i = 0; i < 8; i++) touch.pointers.push({ id: -1, role: ROLE_NONE, btn: null, x: 0, y: 0, travel: 0 });

  function touchBuild() {
    if (touch.layer || !touch.root) return;
    if (!doc.getElementById('soi-touch-css')) {
      const st = doc.createElement('style');
      st.id = 'soi-touch-css';
      st.textContent = TOUCH_CSS;
      (doc.head || doc.documentElement).appendChild(st);
      touch.style = st;
    }
    const layer = doc.createElement('div');
    layer.className = 'soi-t';
    layer.setAttribute('aria-hidden', 'true');
    const stick = doc.createElement('div');
    stick.className = 'soi-t-stick';
    stick.innerHTML = STICK_SVG + '<div class="soi-t-knob"></div>';
    layer.appendChild(stick);
    touch.stickEl = stick;
    touch.knobEl = stick.lastChild;
    touch.buttons = [];
    for (const def of TOUCH_BUTTONS) {
      if (def.id === 'pause' && !wantPauseButton) continue;
      const el = doc.createElement('div');
      el.className = 'soi-t-btn soi-t-' + def.id;
      el.innerHTML = '<svg viewBox="0 0 24 24">' + ICONS[def.id] + '</svg>';
      layer.appendChild(el);
      touch.buttons.push({ def, el, cx: 0, cy: 0, r: 0, count: 0 });
    }
    touch.root.appendChild(layer);
    touch.layer = layer;

    layer.addEventListener('pointerdown', onTouchDown);
    layer.addEventListener('pointermove', onTouchMove);
    layer.addEventListener('pointerup', onTouchEnd);
    layer.addEventListener('pointercancel', onTouchEnd);
    layer.addEventListener('lostpointercapture', onTouchEnd);
    // Belt and braces for browsers that ignore touch-action: no scroll, no zoom, no loupe, no menu.
    layer.addEventListener('touchstart', preventDefault, { passive: false });
    layer.addEventListener('touchmove', preventDefault, { passive: false });
    layer.addEventListener('touchend', preventDefault, { passive: false });
    layer.addEventListener('gesturestart', preventDefault);
    layer.addEventListener('dblclick', preventDefault);
    layer.addEventListener('selectstart', preventDefault);
    layer.addEventListener('dragstart', preventDefault);
    if (typeof win.ResizeObserver === 'function') {
      touch.observer = new win.ResizeObserver(touchLayout);
      touch.observer.observe(layer);
    }
    touchShow(locked && !realLocked);
  }

  function safeArea() {
    // The notch and the home bar, read through CSS because script has no other way to them.
    const probe = doc.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;'
      + 'padding:var(--sat,0px) var(--sar,0px) var(--sab,0px) var(--sal,0px)';
    touch.layer.appendChild(probe);
    const cs = win.getComputedStyle(probe);
    const out = { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
    probe.remove();
    return out;
  }

  function touchLayout() {
    const layer = touch.layer;
    if (!layer) return;
    const w = layer.clientWidth;
    const h = layer.clientHeight;
    if (!w || !h) return;
    const safe = safeArea();
    let tall = 0;
    let wide = 0;
    for (const b of touch.buttons) {
      if (b.def.y !== undefined) tall = Math.max(tall, b.def.y + b.def.d / 2);
      if (b.def.x !== undefined) wide = Math.max(wide, b.def.x + b.def.d / 2);
    }
    // Thumb-sized on a phone, a little larger on a tablet, and never more than the screen holds: the
    // buttons must fit under the top edge, and beside the resting stick on a narrow (upright) screen.
    let u = clamp(Math.min(w, h) / TOUCH_BASE_HEIGHT, TOUCH_SCALE_MIN, TOUCH_SCALE_MAX) * cfg.touchScale;
    u = Math.min(u, (h - safe.t - safe.b - TOUCH_MARGIN) / tall, (w - safe.l - safe.r) / (STICK_HOME_X + STICK_RADIUS + TOUCH_GAP + wide));
    touch.w = w;
    touch.h = h;
    touch.u = u;
    for (const b of touch.buttons) {
      const d = Math.max(b.def.d * u, TOUCH_MIN_D);
      const edge = d / 2 + TOUCH_MARGIN;        // a button kept at its least size still clears the screen edge
      b.r = d / 2;
      b.cx = b.def.left !== undefined ? safe.l + Math.max(b.def.left * u, edge) : w - safe.r - Math.max(b.def.x * u, edge);
      b.cy = b.def.top !== undefined ? safe.t + Math.max(b.def.top * u, edge) : h - safe.b - Math.max(b.def.y * u, edge);
      const s = b.el.style;
      s.width = s.height = d.toFixed(1) + 'px';
      s.left = (b.cx - b.r).toFixed(1) + 'px';
      s.top = (b.cy - b.r).toFixed(1) + 'px';
    }
    touch.stickR = STICK_RADIUS * u;
    touch.homeX = safe.l + STICK_HOME_X * u;
    touch.homeY = h - safe.b - STICK_HOME_Y * u;
    const ss = touch.stickEl.style;
    ss.width = ss.height = (touch.stickR * 2).toFixed(1) + 'px';
    if (!touch.stickOn) stickPlace(touch.homeX, touch.homeY);
  }

  function stickPlace(x, y) {
    touch.ox = x;
    touch.oy = y;
    touch.stickEl.style.transform = 'translate3d(' + (x - touch.stickR).toFixed(1) + 'px,' + (y - touch.stickR).toFixed(1) + 'px,0)';
  }

  function touchShow(on) {
    if (!touch.layer || on === touch.shown) return;
    touch.shown = on;
    touch.layer.classList.toggle('on', on);
    if (on) touchLayout();
    else touchReleaseAll();           // a finger still down on controls that are gone must not keep walking
  }

  function touchPointer(id) {
    for (let i = 0; i < touch.pointers.length; i++) if (touch.pointers[i].id === id) return touch.pointers[i];
    return null;
  }

  function touchHit(x, y) {
    let best = null;
    let bestD = Infinity;
    for (const b of touch.buttons) {
      const d = Math.hypot(x - b.cx, y - b.cy) / (b.r * TOUCH_HIT_SLOP);
      if (d <= 1 && d < bestD) { best = b; bestD = d; }
    }
    return best;
  }

  function touchPress(b) {
    b.count++;
    b.el.classList.add('down');
    const id = b.def.id;
    if (id === 'fire') { touch.fire = true; touch.fireTap = true; }
    else if (id === 'ads') adsLatch = !adsLatch;
    else if (id === 'crouch') crouchLatch = !crouchLatch;
    else if (id === 'pause') pushPause();
    else edge[id] = true;             // jump, reload, swap, melee
  }

  function touchLift(b) {
    if (b.count > 0) b.count--;
    if (b.count > 0) return;
    b.el.classList.remove('down');
    if (b.def.id === 'fire') touch.fire = false;
  }

  function stickMove(x, y) {
    let dx = x - touch.ox;
    let dy = y - touch.oy;
    let dist = Math.hypot(dx, dy);
    const R = touch.stickR;
    if (dist > R * STICK_FOLLOW) {
      // The base trails a thumb that wanders, so the stick never runs out of travel.
      const k = (dist - R * STICK_FOLLOW) / dist;
      stickPlace(touch.ox + dx * k, touch.oy + dy * k);
      dx = x - touch.ox;
      dy = y - touch.oy;
      dist = R * STICK_FOLLOW;
    }
    const reach = dist / R;
    const fwd = dist > 0 ? -dy / dist : 0;
    touch.sprint = touch.sprint
      ? reach >= STICK_SPRINT_OFF && fwd > STICK_SPRINT_FWD_OFF
      : reach >= STICK_SPRINT_ON && fwd > STICK_SPRINT_FWD_ON;
    stickResponse(dx / R, dy / R, STICK_DEAD, 1, 1, vec);
    touch.mx = vec[0];
    touch.mz = -vec[1];
    const k = dist > R ? R / dist : 1;
    touch.knobEl.style.transform = 'translate3d(' + (dx * k).toFixed(1) + 'px,' + (dy * k).toFixed(1) + 'px,0)';
  }

  function stickEnd() {
    touch.stickOn = false;
    touch.mx = touch.mz = 0;
    touch.sprint = false;
    if (!touch.layer) return;
    touch.stickEl.classList.remove('on');
    touch.knobEl.style.transform = '';
    stickPlace(touch.homeX, touch.homeY);
  }

  function onTouchDown(e) {
    // The mouse works the controls only when they were forced on; otherwise its click asks for the pointer.
    if (e.pointerType === 'mouse' && (!forcedTouch || e.button !== 0)) return;
    e.preventDefault();
    if (touchPointer(e.pointerId)) return;
    const p = touchPointer(-1);
    if (!p) return;                   // more fingers than a pair of hands: ignore the extra
    const rect = boxOf(touch.layer);
    const x = pointX(e) - rect.left;
    const y = pointY(e) - rect.top;
    setDevice('touch');
    try { touch.layer.setPointerCapture(e.pointerId); } catch { /* a pointer the browser no longer knows */ }
    p.id = e.pointerId;
    p.x = x;
    p.y = y;
    p.travel = 0;
    p.btn = null;
    const b = touchHit(x, y);
    if (b) {
      p.role = ROLE_BUTTON;
      p.btn = b;
      touchPress(b);
    } else if (x < touch.w * TOUCH_LEFT_ZONE && !touch.stickOn) {
      p.role = ROLE_STICK;
      touch.stickOn = true;
      touch.stickEl.classList.add('on');
      stickPlace(x, y);
      stickMove(x, y);
    } else {
      p.role = ROLE_LOOK;
    }
  }

  function onTouchMove(e) {
    const p = touchPointer(e.pointerId);
    if (!p) return;
    const rect = boxOf(touch.layer);
    const x = pointX(e) - rect.left;
    const y = pointY(e) - rect.top;
    const dx = x - p.x;
    const dy = y - p.y;
    p.x = x;
    p.y = y;
    if (p.role === ROLE_STICK) {
      stickMove(x, y);
    } else if (p.role === ROLE_LOOK) {
      touch.dx += dx;
      touch.dy += dy;
    } else if (p.role === ROLE_BUTTON && p.btn.def.drag) {
      // Fire turns the view from the first pixel (aim while shooting); the aim button only after a real drag.
      if (p.btn.def.id !== 'fire' && p.travel < TOUCH_DRAG_SLOP_PX) { p.travel += Math.abs(dx) + Math.abs(dy); return; }
      touch.dx += dx;
      touch.dy += dy;
    }
  }

  function onTouchEnd(e) {
    const p = touchPointer(e.pointerId);
    if (!p) return;
    if (p.role === ROLE_STICK) stickEnd();
    else if (p.role === ROLE_BUTTON) touchLift(p.btn);
    p.id = -1;
    p.role = ROLE_NONE;
    p.btn = null;
  }

  // Also the answer to a lost finger (the system took the touch for a gesture and no "up" came).
  function touchReleaseAll() {
    for (const p of touch.pointers) { p.id = -1; p.role = ROLE_NONE; p.btn = null; }
    for (const b of touch.buttons) { b.count = 0; b.el.classList.remove('down'); }
    touch.fire = false;
    touch.fireTap = false;
    touch.dx = touch.dy = 0;
    if (touch.stickOn || touch.sprint) stickEnd();
  }

  function touchSync() {
    if (!touch.shown) return;
    if (adsLatch !== touch.shownAds) { touch.shownAds = adsLatch; touchToggle('ads', adsLatch); }
    if (crouchLatch !== touch.shownCrouch) { touch.shownCrouch = crouchLatch; touchToggle('crouch', crouchLatch); }
    if (touch.sprint !== touch.shownSprint) { touch.shownSprint = touch.sprint; touch.stickEl.classList.toggle('sprint', touch.sprint); }
  }

  function touchToggle(id, on) {
    for (const b of touch.buttons) if (b.def.id === id) b.el.classList.toggle('latched', on);
  }

  // ---- the frame
  const isHeld = (a) => down[a] > 0 || tap[a];

  function axisOf(pos, neg) {
    const p = isHeld(pos);
    const n = isHeld(neg);
    if (p && n) return at[pos] > at[neg] ? 1 : -1;
    return p ? 1 : n ? -1 : 0;
  }

  function frame() {
    const now = win.performance.now();
    const dt = clamp((now - lastFrameT) / 1000, 0, 0.1);
    lastFrameT = now;
    pollPad(dt, now);
    if (spikeT && now - spikeT > SPIKE_HOLD_MS) spikeT = 0;     // nothing followed it: it was a glitch

    const s = snap;
    const live = locked;
    let mx = 0;
    let mz = 0;
    let lx = 0;
    let ly = 0;
    if (live) {
      mx = axisOf('right', 'left');
      mz = axisOf('forward', 'back');
      let len = Math.hypot(mx, mz);
      if (len > 1) { mx /= len; mz /= len; }
      mx += pad.mx + touch.mx;
      mz += pad.mz + touch.mz;
      len = Math.hypot(mx, mz);
      if (len > 1) { mx /= len; mz /= len; }

      const rad = cfg.fov * Math.PI / 180;
      const km = cfg.sens * MOUSE_DEG_PER_COUNT_PER_FOV_DEG * rad;
      const kt = cfg.touchSens * TOUCH_DEG_PER_PX_PER_FOV_DEG * rad;
      lx = mouseDX * km + touch.dx * kt + pad.lookX + axisOf('turnR', 'turnL') * KEY_TURN_RATE * cfg.sens * dt;
      ly = -(mouseDY * km + touch.dy * kt) + pad.lookY;         // down the screen is down in pitch
      if (cfg.invertY) ly = -ly;
      lx *= api.lookScale;
      ly *= api.lookScale;
    }
    mouseDX = mouseDY = 0;
    touch.dx = touch.dy = 0;
    s.moveX = mx;
    s.moveZ = mz;
    s.lookDX = lx;
    s.lookDY = ly;
    s.wheel = live ? wheelSteps : 0;
    wheelSteps = 0;

    let fire = false;
    let ads = false;
    let sprint = false;
    let crouch = false;
    if (live) {
      sprint = isHeld('sprint') || pad.sprint || touch.sprint;
      if (edge.jump) crouchLatch = false;         // a jump stands the player up first
      if (cfg.adsToggle && tap.ads) adsLatch = !adsLatch;
      if (cfg.crouchToggle && tap.crouch) crouchLatch = !crouchLatch;
      fire = isHeld('fire') || pad.fire || touch.fire || touch.fireTap;
      ads = adsLatch || (!cfg.adsToggle && (isHeld('ads') || pad.ads));
      crouch = crouchLatch || (!cfg.crouchToggle && isHeld('crouch'));
      // Running stands the player up, so a toggled crouch ends there (weapons_actions_input.md 10.1). It ends
      // after this frame, so a crouch pressed while running is still seen: that is the slide. With the sights
      // up nobody runs (aiming wins, and Shift steadies a scope), so there the crouch stays.
      if (sprint && mz > 0.5 && !ads) crouchLatch = false;
    }
    touch.fireTap = false;
    s.fire = fire;
    s.ads = ads;
    s.sprint = sprint;
    s.crouch = crouch;
    s.leanL = live && (isHeld('leanL') || pad.leanL);
    s.leanR = live && (isHeld('leanR') || pad.leanR);
    s.score = live && (isHeld('score') || pad.score);
    s.useHeld = live && (isHeld('use') || pad.use);

    for (let i = 0; i < PLAY_EDGES.length; i++) { const e = PLAY_EDGES[i]; s[e] = live && edge[e]; edge[e] = false; }
    for (let i = 0; i < MENU_EDGES.length; i++) { const e = MENU_EDGES[i]; s[e] = edge[e]; edge[e] = false; }
    s.uiX = live ? 0 : edge.uiX;
    s.uiY = live ? 0 : edge.uiY;
    edge.uiX = edge.uiY = 0;
    // Let go and pressed again inside one frame is a new press, though the held state never dropped.
    const fireAgain = live && again.fire;
    const adsAgain = live && again.ads && !cfg.adsToggle;
    const crouchAgain = live && again.crouch && !cfg.crouchToggle;
    s.fireDown = s.adsDown = s.crouchDown = false;

    if (override) for (const k in override) s[k] = override[k];
    if (overrideOnce) { for (const k in overrideOnce) s[k] = overrideOnce[k]; overrideOnce = null; }

    s.fireDown = s.fireDown === true || (s.fire && (!prevFire || fireAgain));
    s.adsDown = s.adsDown === true || (s.ads && (!prevAds || adsAgain));
    s.crouchDown = s.crouchDown === true || (s.crouch && (!prevCrouch || crouchAgain));
    prevFire = s.fire;
    prevAds = s.ads;
    prevCrouch = s.crouch;
    s.locked = locked;
    s.device = device;

    for (let i = 0; i < BIND_ACTIONS.length; i++) { const a = BIND_ACTIONS[i]; tap[a] = false; rel[a] = false; again[a] = false; }
    touchSync();
    return s;
  }

  function setOverride(partial) {
    if (partial === null || partial === undefined) { override = null; overrideOnce = null; return; }
    for (const k of Object.keys(partial)) {
      if (!(k in snap)) continue;
      const v = partial[k];
      if (ONE_FRAME_FIELDS.has(k)) {
        if (v !== undefined) { overrideOnce = overrideOnce || {}; overrideOnce[k] = v; }
      } else if (v === undefined) {
        if (override) delete override[k];
      } else {
        override = override || {};
        override[k] = v;
      }
    }
  }

  // ---- wiring
  const offSettings = settings && settings.onChange ? settings.onChange((key) => {
    if (key === 'binds') { readBinds(); releaseKeys(); return; }
    if (!CFG_KEYS.includes(key)) return;
    readSetting(key);
    if (key === 'adsToggle') adsLatch = false;
    if (key === 'crouchToggle') crouchLatch = false;
    if (key === 'touchScale') touchLayout();
  }) : null;

  const listeners = [
    [win, 'keydown', onKeyDown], [win, 'keyup', onKeyUp], [win, 'blur', onBlur],
    [win, 'pointerdown', onAnyPointerDown, true],
    [doc, 'mousedown', onMouseDown, true], [doc, 'mouseup', onMouseUp, true], [doc, 'auxclick', onAuxClick, true],
    [doc, 'mousemove', onMouseMove], [doc, 'contextmenu', onContextMenu],
    [doc, 'wheel', onWheel, { passive: false }],
    [doc, 'pointerlockchange', onLockChange], [doc, 'pointerlockerror', onLockError],
    [doc, 'visibilitychange', onVisibility],
    [target, 'dragstart', preventDefault], [target, 'selectstart', preventDefault],
  ];
  for (const [el, type, fn, o] of listeners) el.addEventListener(type, fn, o);
  if (isTouch) touchBuild();

  const api = {
    lookScale: 1,
    frame,
    lock,
    unlock,
    release,
    unlatch,
    onLock(fn) { lockFns.add(fn); return () => lockFns.delete(fn); },
    setOverride,
    rebind,
    resetBinds,
    captureNext,
    rumble,
    get locked() { return locked; },
    get pending() { return wantLock && !locked; },
    get isTouch() { return isTouch; },
    get hasGamepad() { return pad.has; },
    get device() { return device; },
    get binds() { return binds; },
    destroy() {
      unlock();
      for (const [el, type, fn, o] of listeners) el.removeEventListener(type, fn, o);
      setCtrlGuard(false);
      if (offSettings) offSettings();
      if (capture) finishCapture(null);
      if (touch.observer) touch.observer.disconnect();
      if (touch.layer) touch.layer.remove();
      if (touch.style) touch.style.remove();
      touch.layer = null;
      lockFns.clear();
    },
  };
  return api;
}
