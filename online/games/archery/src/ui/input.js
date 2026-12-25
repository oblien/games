// Keyboard, mouse, gamepad and thumbs, mapped to the Controls of one frame (types.js). Table: DESIGN.md section 6.
// The round buttons on a phone belong to hud.js. They become buttons here through input.attach().
import { createInput } from '../../../../shared/input.js';

const BUFFER = 0.2; // seconds a quick tap waits when the bow is not ready yet

/**
 * @param {HTMLCanvasElement} canvas @param {HTMLElement} layer
 * @param {{sensitivity:number,leftHanded:boolean}} settings live object
 */
export function createControls(canvas, layer, settings) {
  const input = createInput(canvas, {
    layer, haptics: true, theme: { accent: '#DCB97E', ink: '#f3efe2', fill: 'rgba(9,19,30,.5)', line: 'rgba(220,185,126,.55)' },
    mirror: !!settings.leftHanded,
    actions: {
      fire: { mouse: 0, pad: 'RT' }, roll: { keys: ['Space'], mouse: 2, pad: 'B' }, special: { keys: ['KeyE'], pad: 'RB' }, ult: { keys: ['KeyQ'], pad: 'LB' },
      tip: { keys: ['KeyT'], pad: 'Y' }, board: { keys: ['Tab'], pad: 'Back' }, menu: { keys: ['Enter'], pad: 'Start' },
      n1: { keys: ['Digit1', 'Numpad1'] }, n2: { keys: ['Digit2', 'Numpad2'] }, n3: { keys: ['Digit3', 'Numpad3'] }, n4: { keys: ['Digit4', 'Numpad4'] },
      n5: { keys: ['Digit5', 'Numpad5'] }, n6: { keys: ['Digit6', 'Numpad6'] }, n7: { keys: ['Digit7', 'Numpad7'] }, n8: { keys: ['Digit8', 'Numpad8'] },
    },
    axes: { move: {}, look: { mouse: 'lock', sensitivity: 1 } },
  });
  const out = { mx: 0, my: 0, lookX: 0, lookY: 0, draw: false, tap: false, cancel: false, roll: false, special: false, ult: false, tip: false, device: 'keyboard' };
  let pressedAt = 0, shotSince = true, wait = 0, zoom = 0, clock = 0, number = 0, board = false, menu = false;
  return {
    input,
    /** @returns {import('../types.js').Controls} the same object every time */
    poll(dt) {
      clock += dt;
      const f = input.poll(dt), speed = (settings.sensitivity ?? 1) * (1 - 0.22 * zoom);
      out.mx = f.move.x;
      out.my = f.move.y;
      out.lookX = f.look.dx * speed;
      out.lookY = f.look.dy * speed;
      out.draw = f.down('fire');
      out.cancel = f.cancelled('fire');
      if (f.pressed('fire')) (pressedAt = clock), (shotSince = false);
      // A tap that came while the last arrow was still leaving the string is not lost.
      if (f.released('fire') && !out.cancel && !shotSince && clock - pressedAt < 0.16) wait = BUFFER;
      if (f.pressed('roll') || out.cancel) wait = 0;
      wait = Math.max(0, wait - dt);
      out.tap = wait > 0 && !out.draw;
      for (const name of ['roll', 'special', 'ult', 'tip']) out[name] = f.pressed(name);
      out.device = f.device;
      board = f.down('board');
      menu = f.pressed('menu');
      number = 0;
      for (let n = 1; n <= 8; n++) if (f.pressed('n' + n)) number = n;
      return out;
    },
    /** An arrow has left: nothing to wait for any more. */
    shot() { shotSince = true; wait = 0; },
    /** 0..1 how far the camera is zoomed in: aiming gets finer. */
    zoom(k) { zoom = k; },
    /** Number key 1 to 8 of this frame, 0: none. */
    get number() { return number; },
    get fired() { return pressedAt === clock && !shotSince; },
    get board() { return board; },
    get menu() { return menu; },
    get device() { return input.device; },
    get locked() { return input.locked; },
    attach: (el, action, how) => input.attach(el, action, how),
    enabled: (on) => input.enabled(on),
    lock: () => input.lock(),
    mirror: (on) => input.mirror(on),
    viewport: (v) => input.viewport(v),
    focus: (active) => input.focus(active),
    look: (x, y) => input.lookSign(x, y),
    dispose: () => input.dispose(),
  };
}
