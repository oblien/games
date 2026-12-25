// Keyboard, mouse, gamepad and touch to the Controls object of client/client.js. The touch pad is made of our own stickers.
import { createInput } from '../../../../shared/input.js';
import { LABELS } from '../data/strings.js';
import { TUNE } from '../data/tune.js';
import { css, el, html, on, set } from './dom.js';
import { icon } from './icons.js';

const HOLD_WHEEL = 0.24; // seconds until CALL opens the ring
const PIC = { none: 'grab', take: 'grab', lift: 'arm', place: 'arrow', wrong: 'help', give: 'heart', throw: 'ball', drop: 'arrow', scan: 'cash', sorry: 'heart', heave: 'arm', hold: 'grab', fix: 'wrench', mash: 'bolt', cart: 'cart', hop: 'cart', out: 'out', big: 'arm', letgo: 'grab' };

export function createControls({ canvas, stage, scene3, model }) {
  const world = stage.layer('world');
  const input = createInput(canvas, {
    layer: world,
    actions: {
      grab: { keys: ['KeyJ', 'Space'], mouse: 0, pad: 'A' },
      shove: { keys: ['KeyK', 'ShiftLeft', 'ShiftRight'], mouse: 2, pad: 'X' },
      slap: { keys: ['KeyL', 'KeyF'], pad: 'B' },
      call: { keys: ['KeyE'], pad: 'Y' },
      drop: { keys: ['KeyG'], pad: 'RB' },
      ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => ['call' + n, { keys: ['Digit' + n] }])),
    },
    axes: { move: {} },
  });
  // ---- the touch pad: one big sticker, three small ones
  const pad = el('div', 'sc-pad', world), keys = {};
  const make = (name, pic, label) => {
    const b = (keys[name] = el('div', 'sc-key-' + name + ' sc-padkey', pad));
    b.setAttribute('role', 'button');
    b.setAttribute('aria-label', label);
    b.pic = html(el('span', 'sc-i', b), icon(pic)), b.word = el('span', 'sc-t', b, label);
    return b;
  };
  make('grab', 'grab', LABELS.none), make('shove', 'shove', LABELS.shove), make('slap', 'slap', LABELS.slap), make('call', 'horn', LABELS.call);
  const off = [input.attach(keys.grab, 'grab', { hold: true, aim: true }), input.attach(keys.shove, 'shove'), input.attach(keys.slap, 'slap'), input.attach(keys.call, 'call', { hold: true, aim: true })];

  const out = { move: { x: 0, z: 0 }, aim: null, grab: false, cancelled: false, shove: false, slap: false, drop: false, call: -1, emote: -1 }, AIM = { x: 0, z: 0 };
  let callFor = 0, kind = '', tapped = 0;
  const api = {
    input, pad,
    /** The shout ring, set by ui/index.js */
    wheel: null,
    /** What GRAB does now, as a word */
    label: () => LABELS[model.hands.mash ? 'mash' : model.hands.wind > 0 ? 'throw' : model.hands.kind] ?? LABELS.none,
    /** @returns {import('../client/client.js').Controls} reused */
    poll(dt) {
      const f = input.poll(dt), w = api.wheel, h = model.hands;
      out.call = out.emote = -1;
      let mx = f.move.x, my = f.move.y;
      // CALL: a tap is the smart call, holding it opens the ring.
      if (f.down('call')) {
        callFor += dt;
        if (callFor > HOLD_WHEEL && w && !w.open) w.show();
      } else if (callFor > 0) {
        if (w?.open) w.release(f.device === 'touch');
        else if (!f.cancelled('call')) out.call = 0;
        callFor = 0;
      }
      if (w?.open) {
        const a = f.aim;
        if (f.device === 'touch') a?.action === 'call' && w.point(a.x * a.mag * 1.2, a.y * a.mag * 1.2);
        else if (Math.hypot(mx, my) > 0.4) w.point(mx * 0.8, my * 0.8);
        if (f.device !== 'touch') mx = my = 0;
      }
      const said = w?.take();
      if (said) said.kind === 'call' ? (out.call = said.i) : (out.emote = said.i);
      for (let n = 1; n <= 6; n++) if (f.pressed('call' + n)) out.call = n;

      const d = scene3.direction(mx, my);
      out.move.x = d.x, out.move.z = d.z;
      // Dragging the big button aims: the clerk turns with it and keeps their place.
      out.aim = null;
      if (f.aim && f.aim.action === 'grab' && f.aim.mag > 0.25 && !f.aim.cancel) {
        const q = scene3.direction(f.aim.x, f.aim.y), n = Math.hypot(q.x, q.z) || 1;
        AIM.x = q.x / n, AIM.z = q.z / n, out.aim = AIM;
        if (Math.hypot(mx, my) < 0.1) out.move.x = AIM.x * 0.05, out.move.z = AIM.z * 0.05;
      }
      out.grab = f.down('grab'), out.cancelled = f.cancelled('grab');
      out.shove = f.pressed('shove'), out.slap = f.pressed('slap'), out.drop = f.pressed('drop');
      if (f.device === 'touch') {
        // Labels and rings of the pad. Only what changed is written.
        const now = h.mash ? 'mash' : h.wind > 0 ? 'throw' : h.kind;
        if (now !== kind) {
          kind = now;
          set(keys.grab.word, LABELS[now] ?? LABELS.none), html(keys.grab.pic, icon(PIC[now] ?? 'grab'));
          keys.grab.dataset.k = now;
        }
        css(keys.grab, '--w', (Math.round((h.wind || 0) * 20) / 20).toString());
        css(keys.shove, '--cd', (Math.round(Math.min(1, (h.shoveCd || 0) / TUNE.shove.cd) * 12) / 12).toString());
        css(keys.slap, '--cd', (Math.round(Math.min(1, (h.slapCd || 0) / TUNE.slap.cd) * 12) / 12).toString());
        on(keys.grab, 'full', (h.wind || 0) > 0.98);
      }
      // A little buzz where the thumb needs an answer.
      if ((tapped -= dt) <= 0 && (out.shove || out.slap)) (tapped = 0.2), input.vibrate?.(12);
      return out;
    },
    dispose: () => off.forEach((fn) => fn?.()),
  };
  return api;
}
