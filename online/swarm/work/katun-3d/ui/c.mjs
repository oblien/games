// UI. Keyboard, mouse, gamepad and thumbs to client.control() and client.press(). docs/DESIGN.md section 6, docs/PLAN.md section 7.
// The four verbs stay where they are, only their picture and word change with what is in front of you and on your back.
import { createInput } from '../../../../shared/input.js';
import { HOLD, SAY } from '../protocol.js';
import { BLUEPRINTS } from '../data/blueprints.js';
import { movingSolids, WHO } from '../sim/ground.js';
import { svg } from './icons.js';
import { play } from './dom.js';
import { bigButton, COOL, shoveButton, useButton } from './logic.js';
import { SHOUT } from '../strings.js';

export const VERBS = Object.freeze(['use', 'shove', 'shout', 'big']);
/** The wood of a button that has nothing to do right now */
const IDLE = 'radial-gradient(circle at 40% 28%,#8d6234,#4a2f15 75%)', HOT = 'radial-gradient(circle at 40% 24%,#f4a53a,#c4421c 72%)';
/** A press this long before the end of a cooldown still counts */
const EARLY = 0.25;
const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r;

/**
 * @param {{canvas:HTMLElement, layer:HTMLElement, client:any, world:any, onNope?:(verb:string)=>void, onSay?:(id:number)=>void}} o
 */
export function createControls({ canvas, layer, client, world, onNope, onSay }) {
  const input = createInput(canvas, {
    layer,
    axes: { move: {} },
    actions: {
      use: { keys: ['KeyE', 'KeyJ', 'Enter'], pad: ['a'], button: { slot: 'a', label: 'Use', icon: svg('hand'), size: 1.07 } },
      shove: { keys: ['Space', 'KeyF', 'KeyK'], mouse: [2], pad: ['x', 'rt'], button: { slot: 'b', label: 'Shove', icon: svg('shove'), size: 1.055 } },
      shout: { keys: ['KeyQ', 'ShiftLeft', 'ShiftRight', 'KeyL'], pad: ['b'], button: { slot: 'c', label: SHOUT, icon: svg('shout'), size: 1.055 } },
      big: { keys: ['KeyR', 'KeyU'], pad: ['y'], button: { slot: 'd', label: 'Big', icon: svg('star'), size: 0.93 } },
      dance: { keys: ['KeyG'], pad: ['rb'] },
      here: { pad: ['lb'] },
      chat: { keys: ['KeyC'] },
      ...Object.fromEntries(SAY.map((_, i) => ['d' + (i + 1), { keys: ['Digit' + (i + 1), 'Numpad' + (i + 1)] }])),
    },
  });
  const cool = { shove: 0, shout: 0, big: 0 }, lock = { shout: 0, big: 0 }, wish = { verb: null, until: 0 }, spot = {}, screen = { x: 0, y: 0 }, wp = { x: 0, z: 0, d: 0 };
  const moving = { time: 0, gates: [], holes: [], extra: [] };
  let goal = null, dancing = false, walkOn = true, planned = 0, stuck = 0, lastX = 0, lastZ = 0, autoUse = 0, mouseUse = false, shoutAt = -1e9, hintVerb = null, solidsRev = '';

  const el = (verb) => layer.querySelector('.onvo-input')?.shadowRoot?.querySelector('[data-action=' + verb + ']');
  function nope(verb) {
    const n = el(verb)?.querySelector('.face');
    if (n) play(n, [{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 240 });
    onNope?.(verb);
  }
  /** @returns {boolean} the verb was sent */
  function fire(verb, view) {
    const now = view.now;
    if (cool[verb] > 0.05 || (lock[verb] ?? 0) > now) {
      if (cool[verb] <= EARLY) Object.assign(wish, { verb, until: now + 400 });
      else nope(verb);
      return false;
    }
    if (!client.press(verb)) {
      nope(verb);
      return false;
    }
    // The answer of the host takes a moment. Until then the button already rests.
    if (verb === 'shout') lock.shout = now + 500;
    if (verb === 'big') lock.big = now + 700;
    return true;
  }
  function clocks(view) {
    const { me, now } = view;
    cool.shove = me?.n && me.load !== 'none' ? 0 : Math.max(0, client.shoveIn ?? 0);
    cool.shout = Math.max(0, COOL.shout - (now - shoutAt) / 1000);
    cool.big = me ? Math.max(0, (me.info.bigAt - now) / 1000) : 0;
  }

  // ---- walk to a place that was tapped or clicked
  /** What stands under a finger: an animal within reach of it, or the ground */
  function under(view, x, y) {
    let best = null, d = 46;
    for (const a of view.animals.values()) {
      if (['carried', 'lost', 'air'].includes(a.mode) || a.info.kind === 'bato') continue;
      world.project(a.x, view.ground.walk(a.x, a.z, view.el) + 0.5, a.z, spot);
      const q = Math.hypot(spot.x - x, spot.y - y);
      if (!spot.behind && q < d) [best, d] = [a, q];
    }
    if (best) return { x: best.x, z: best.z, a: best.id };
    const p = world.pick(x, y, {});
    return p ? { x: p.x, z: p.z, a: -1 } : null;
  }
  function solids(view) {
    const homes = view.shared.homes ?? [], c = view.shared.caravan, here = !!c && view.now >= c.from && view.now < c.to, key = homes.map((h) => h.built.join()).join('|') + here;
    moving.time = view.now;
    moving.gates = homes.map((h) => h.open || h.dark);
    moving.holes = homes.flatMap((h) => h.holes);
    if (key !== solidsRev) {
      solidsRev = key;
      moving.extra = movingSolids(view.ground, homes, here, (id) => BLUEPRINTS.find((b) => b.id === id)?.season ?? 1);
    }
    return moving;
  }
  function tapped(view, x, y) {
    if (!view.me) return;
    // On the target in front of you: use it. Nobody has to know where the button is.
    if (view.aim && project(view.aim.x, view.aim.z, view) && near(screen, { x, y }, 52)) return void useOnce(view);
    const to = under(view, x, y);
    if (!to || !walkOn) return;
    goal = { ...to, until: view.now + 12000 };
    planned = -1e9;
    stuck = 0;
  }
  const project = (x, z, view) => (world.project(x, view.ground.walk(x, z, view.el) + 0.5, z, screen), !screen.behind);
  function useOnce(view) {
    if (!view.aim) return;
    client.press('use');
    autoUse = view.now + Math.max(160, (view.aim.ms || 0) + 200);
  }
  /** Direction to the goal, or null when we are there */
  function steer(view, dt) {
    const { me, now } = view;
    if (goal.a >= 0) {
      const a = view.animals.get(goal.a);
      if (!a || ['carried', 'lost', 'air'].includes(a.mode)) return (goal = null);
      goal.x = a.x;
      goal.z = a.z;
      if (view.aim?.what === 'grab' && view.aim.a === goal.a) {
        useOnce(view);
        return (goal = null);
      }
    }
    const dx = goal.x - me.x, dz = goal.z - me.z, d = Math.hypot(dx, dz);
    if (goal.a < 0 && view.aim && !['grab', 'pet'].includes(view.aim.what) && Math.hypot(view.aim.x - goal.x, view.aim.z - goal.z) < 1.1) {
      useOnce(view);
      return (goal = null);
    }
    if (d < 0.4 || now > goal.until) return (goal = null);
    // Against a fence without a way: give up after a second instead of running on the spot.
    stuck = Math.hypot(me.x - lastX, me.z - lastZ) < 0.6 * dt ? stuck + dt : Math.max(0, stuck - dt);
    lastX = me.x;
    lastZ = me.z;
    if (stuck > 1.1) return (goal = null);
    if (now - planned > 180) {
      planned = now;
      view.ground.way(me.x, me.z, goal.x, goal.z, WHO.body, solids(view), wp);
    }
    const wx = wp.x - me.x, wz = wp.z - me.z, w = Math.hypot(wx, wz) || 1, speed = Math.min(1, 0.45 + d);
    return { x: (wx / w) * speed, z: (wz / w) * speed };
  }

  const buttons = { use: '', shove: '', shout: '', big: '' };
  const set = (verb, o) => {
    const key = o.icon + o.word + (o.live ? 1 : 0) + (o.warn ? 2 : 0) + (o.glow ? 4 : 0) + (o.off ? 8 : 0);
    if (buttons[verb] === key) return;
    buttons[verb] = key;
    input.setButton(verb, { icon: svg(o.icon), label: o.word, color: verb === 'use' ? (o.warn ? HOT : o.live ? undefined : IDLE) : undefined, glow: !!o.glow, disabled: !!o.off });
  };
  /** Pictures, words and rings of the four buttons, on glass and on the keyboard dock */
  function show(view, dock) {
    const { me } = view, use = useButton(view), shove = shoveButton(me), big = bigButton(me?.info.v ?? 0), device = input.device;
    const cap = (verb, pad) => (device === 'gamepad' ? pad : { use: 'E', shove: 'Space', shout: 'Q', big: 'R' }[verb]);
    set('use', { ...use, glow: use.warn || hintVerb === 'use' });
    set('shove', { ...shove, glow: hintVerb === 'shove', off: cool.shove > 0.05 });
    set('shout', { icon: 'shout', word: SHOUT, glow: hintVerb === 'shout', off: cool.shout > 0.05 });
    set('big', { icon: big.icon, word: big.word, glow: hintVerb === 'big', off: cool.big > 0.05 });
    ring('shove', cool.shove, COOL.shove);
    ring('shout', cool.shout, COOL.shout);
    ring('big', cool.big, big.total);
    if (!dock || device === 'touch') return;
    dock('use', { ...use, cap: cap('use', 'A'), down: held.use });
    dock('shove', { ...shove, cap: cap('shove', 'X'), left: cool.shove, total: COOL.shove, down: held.shove });
    dock('shout', { icon: 'shout', word: SHOUT, cap: cap('shout', 'B'), left: cool.shout, total: COOL.shout, down: held.shout });
    dock('big', { icon: big.icon, word: big.word, cap: cap('big', 'Y'), left: cool.big, total: big.total, down: held.big });
  }
  const held = { use: false, shove: false, shout: false, big: false }, rings = { shove: 0, shout: 0, big: 0 };
  /** The ring counts by itself, we only start or correct it. */
  function ring(verb, left, total) {
    const end = performance.now() + left * 1000;
    if (left > 0 ? Math.abs(end - rings[verb]) > 160 : rings[verb] !== 0) {
      rings[verb] = left > 0 ? end : 0;
      input.setButton(verb, { cooldown: left > 0 ? [left, Math.max(total, left)] : 0 });
    }
  }

  return {
    input,
    /**
     * Every frame. mode: 'free' everything works, 'stone' USE belongs to the throwing bar, 'off' nobody plays.
     * @param {number} dt @param {any} view @param {'free'|'stone'|'off'} mode @param {((verb:string,o:any)=>void)|null} dock
     */
    update(dt, view, mode, dock) {
      const f = input.poll(dt), { me } = view;
      clocks(view);
      let x = f.move.x, z = f.move.y, hold = 0;
      for (const v of VERBS) held[v] = f.down(v);
      if (f.move.mag > 0.12) {
        goal = null;
        dancing = false;
      }
      if (mode === 'off' || !me) {
        goal = null;
        mouseUse = false;
        client.control(me ? x : 0, me ? z : 0, 0);
        if (me) show(view, dock);
        return f;
      }
      // Mouse: press on the target uses it, press anywhere else walks there and follows the pointer.
      const p = f.pointer;
      if (p.type === 'mouse' && p.pressed) {
        mouseUse = !!view.aim && project(view.aim.x, view.aim.z, view) && near(screen, p, 52);
        if (mouseUse && mode === 'free') client.press('use');
        else tapped(view, p.x, p.y);
      } else if (p.type === 'mouse' && p.down && !mouseUse && goal && goal.a < 0 && Math.hypot(p.dx, p.dy) > 14) {
        const q = world.pick(p.x, p.y, spot);
        if (q) Object.assign(goal, { x: q.x, z: q.z, until: view.now + 12000 });
      }
      if (p.released) mouseUse = false;
      if (f.tap && f.tap.type !== 'mouse') tapped(view, f.tap.x, f.tap.y);
      if (goal && f.move.mag <= 0.12) {
        const to = steer(view, dt);
        if (to) (x = to.x), (z = to.z);
      }
      if (f.down('use') || mouseUse || view.now < autoUse) hold |= HOLD.use;
      if (f.pressed('dance')) dancing = !dancing;
      if (dancing && !goal) hold |= HOLD.dance;
      client.control(x, z, hold);
      for (const verb of VERBS) {
        if (!f.pressed(verb)) continue;
        if (verb === 'use') {
          goal = null;
          if (mode === 'free') client.press('use');
        } else fire(verb, view);
      }
      if (wish.verb && view.now > wish.until) wish.verb = null;
      if (wish.verb && cool[wish.verb] <= 0.02) {
        const { verb } = wish;
        wish.verb = null;
        fire(verb, view);
      }
      if (f.pressed('here')) onSay?.(1);
      show(view, dock);
      return f;
    },
    /** Own events: cooldown of the shout */
    event(name, d, view) {
      if (name === 'shout' && d.b === view.myId) shoutAt = view.now;
      if ((name === 'hit' && d.t === view.myId) || (name === 'shove' && d.b === view.myId)) goal = null;
    },
    dance() {
      dancing = !dancing;
    },
    get goal() {
      return goal;
    },
    /** Which verb a first-step hint talks about */
    hint(verb) {
      hintVerb = verb;
    },
    walk(on) {
      walkOn = on;
      if (!on) goal = null;
    },
    left(on) {
      input.mirror(on);
    },
    get device() {
      return input.device;
    },
    vibrate: (ms) => input.vibrate(ms),
    enabled: (on) => input.enabled(on),
    viewport: (v) => input.viewport(v),
    focus: (on) => input.focus(on),
    dispose: () => input.dispose(),
  };
}
