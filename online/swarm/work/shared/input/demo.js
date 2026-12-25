// Demo and test bench for shared/input.js. Exposes window.T for the tests.
import { createInput, icons } from '/home/games/online/shared/input.js';

const setups = {
  action: {
    actions: {
      jump: { keys: ['Space'], pad: 'A', button: { slot: 'a', icon: 'jump', label: 'Jump' } },
      dash: { keys: ['KeyE'], pad: 'B', button: { slot: 'b', icon: 'dash', label: 'Dash' } },
      block: { keys: ['KeyQ'], pad: 'LB', button: { slot: 'c', icon: 'shield', label: 'Block', hold: true } },
      swap: { keys: ['KeyR'], pad: 'Y', button: { slot: 'd', icon: 'swap', label: 'Swap' } },
      sprint: { keys: ['Shift'], pad: 'L3' },
      fire: { keys: ['KeyF'], mouse: 0, pad: 'RT' },
    },
    axes: { move: { ring: 'sprint' }, look: { mouse: 'drag' } },
  },
  shooter: {
    actions: {
      shoot: { mouse: 0, pad: 'RT', button: { slot: 'a', icon: 'bow', label: 'Draw', hold: true } },
      jump: { keys: ['Space'], pad: 'A', button: { slot: 'b', icon: 'jump', label: 'Jump' } },
      zoom: { mouse: 2, pad: 'LT', button: { slot: 'c', icon: 'aim', label: 'Focus', hold: 'toggle' } },
      ult: { keys: ['KeyQ'], pad: 'Y', button: { slot: 'd', icon: 'fire', label: 'Volley', glow: true } },
      reload: { keys: ['KeyR'], pad: 'X', button: { slot: 'e', icon: 'reload', count: 12 } },
      emote: { keys: ['KeyT'], button: { slot: 'la', icon: 'smile' } },
      sprint: { keys: ['Shift'] },
    },
    axes: { move: { ring: 'sprint' }, look: { mouse: 'lock' } },
  },
  moba: {
    actions: {
      attack: { keys: ['KeyF'], mouse: 0, pad: 'X', button: { slot: 'a', icon: 'sword', label: 'Attack', hold: true, look: false } },
      q: { keys: ['KeyQ'], pad: 'A', button: { slot: 'b', icon: 'bolt', aim: true, onAim: (...a) => T.aims.push(a) } },
      w: { keys: ['KeyC'], pad: 'B', button: { slot: 'c', icon: 'snow', aim: true } },
      e: { keys: ['KeyE'], pad: 'Y', button: { slot: 'd', icon: 'shield' } },
      r: { keys: ['KeyR'], pad: 'RB', button: { slot: 'e', icon: 'fire', aim: true, glow: true } },
      recall: { keys: ['KeyB'], button: { slot: 'la', icon: 'flag', label: 'Recall' } },
      charge: { keys: ['KeyV'], button: { slot: 'f', icon: 'magnet', aim: true, hold: true } },
      score: { keys: ['Tab'], button: { slot: 'ta', icon: 'trophy' } },
    },
    axes: { move: {}, aim: {} },
  },
  twin: {
    actions: { shoot: { mouse: 0 }, dash: { keys: ['Space'], button: { slot: 'a', icon: 'dash', label: 'Dash' } }, bomb: { keys: ['KeyE'], button: { slot: 'b', icon: 'bomb', count: 3 } } },
    axes: { move: {}, aim: { stick: 'right', fire: 'shoot' } },
  },
  strategy: { actions: { wave: { keys: ['Space'], button: { slot: 'a', icon: 'play', label: 'Wave' } }, back: { keys: ['Escape'], mouse: 2 } }, axes: { look: {} } },
  thumb: { actions: { boost: { keys: ['Space'], button: { slot: 'a', icon: 'bolt', label: 'Boost' } } }, axes: { move: { stick: 'full', mouse: true } } },
  drive: {
    actions: {
      gas: { keys: ['ArrowUp'], button: { slot: 'a', icon: 'up', label: 'Gas', hold: true } }, brake: { keys: ['ArrowDown'], button: { slot: 'b', icon: 'down', label: 'Brake', hold: true } },
      left: { keys: ['ArrowLeft'], button: { slot: 'la', icon: 'left', hold: true } }, right: { keys: ['ArrowRight'], button: { slot: 'lb', icon: 'right', hold: true } },
    },
    axes: {},
  },
  full: {
    actions: Object.fromEntries(
      ['jump:a:Jump', 'dash:b:Dash', 'sword:c:Slash', 'shield:d:Block', 'bomb:e:Bomb', 'fire:f:Fire', 'heal:g:Heal', 'bolt:h:Zap', 'smile:la:Emote', 'chat:lb:Ping', 'bag:lc:Bag', 'map:ta:Map', 'trophy:tb:Score'].map((t) => {
        const [icon, slot, label] = t.split(':');
        return [icon, { button: { slot, icon, label } }];
      }),
    ),
    axes: { move: {}, look: {} },
  },
};

export function mount(root) {
  const opt = window.OPTIONS || {};
  document.documentElement.style.height = root.style.height = '100%';
  root.style.margin = 0;
  root.style.overflow = 'hidden';
  const wrap = document.createElement('div');
  wrap.style.cssText = 'position:absolute;inset:0;overflow:hidden;font-family:system-ui,sans-serif;background:#6c9 center/cover';
  if (opt.picture) wrap.style.backgroundImage = 'url(' + opt.picture + ')';
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  const hud = document.createElement('div');
  hud.style.cssText = 'position:absolute;inset:0;pointer-events:none';
  // Hostile game CSS: the controls must survive it.
  const bad = document.createElement('style');
  bad.textContent = 'button{background:red!important;min-height:90px!important;border:9px solid lime!important;font-size:40px!important}div{line-height:3}svg{width:200px;height:200px}*{box-sizing:content-box}';
  wrap.append(bad, canvas, hud);
  root.append(wrap);
  const setup = structuredClone0(setups[opt.setup || 'action']);
  Object.assign(setup, opt.extra || {});
  const T = (window.T = { log: [], aims: [], polls: [], frames: 0, last: null, sums: { dx: 0, dy: 0, px: 0, py: 0, wheel: 0, zoom: 1 }, count: {}, canvas, hud, wrap, pollEvery: 1, hidden: false });
  const input = (T.input = createInput(canvas, { layer: hud, ...setup }));
  T.createOn = (surface, o) => createInput(surface, o);
  T.create = (extra) => createInput(canvas, { layer: hud, ...setup, ...extra });
  for (const type of ['press', 'release', 'aim', 'denied', 'tap', 'longpress', 'swipe', 'pinch', 'device', 'lock']) input.on(type, (...a) => T.log.push([type, ...a.map((v) => (v && typeof v === 'object' ? { ...v } : v))]));
  const names = Object.keys(setup.actions);
  const bump = (k) => (T.count[k] = (T.count[k] || 0) + 1);
  let before = performance.now();
  const step = (t) => {
    if (T.stopped) return;
    requestAnimationFrame(step);
    T.frames++;
    if (T.frames % T.pollEvery) return;
    const f = input.poll((t - before) / 1000);
    before = t;
    for (const n of names) for (const k of ['pressed', 'released', 'cancelled']) if (f[k](n)) bump(k + ':' + n);
    for (const k of ['dx', 'dy', 'px', 'py']) T.sums[k] += f.look[k];
    T.sums.wheel += f.wheel;
    T.sums.zoom *= f.zoom;
    if (f.tap) bump('tap');
    if (f.swipe) bump('swipe:' + f.swipe.dir);
    if (f.pointer.pressed) bump('pointer.pressed');
    if (f.pointer.released) bump('pointer.released');
    T.last = {
      move: { ...f.move }, look: { ...f.look }, aim: { ...f.aim }, pointer: { ...f.pointer }, device: f.device,
      down: names.filter((n) => f.down(n)),
    };
    T.max = Math.max(T.max || 0, f.move.mag);
  };
  requestAnimationFrame(step);
  T.icons = icons;
  return {};
}
// structuredClone refuses functions, so copy plain objects by hand.
function structuredClone0(v) {
  return Array.isArray(v) ? v.map(structuredClone0) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, structuredClone0(x)])) : v;
}
