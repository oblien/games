// Everything on top of the picture: title, Break Room, shift card, HUD, results, vote. Decides which screen is on and gives the parts what they share.
import { HOW, LABELS, TEXT } from '../data/strings.js';
import { CLERK_COLORS } from '../data/people.js';
import { attr, button, el, html, on, show, useSound } from './dom.js';
import { CALL_ICONS, EMOTES, icon, thingIcon } from './icons.js';
import { screenOf } from './logic.js';
import { createArrows } from './arrows.js';
import { createBreakRoom } from './breakroom.js';
import { createCard } from './card.js';
import { createCoach } from './coach.js';
import { createHud } from './hud.js';
import { createLocker } from './locker.js';
import { createProfile } from './profile.js';
import { createResults } from './results.js';
import { createVote } from './vote.js';
import { createWheel } from './wheel.js';

const POSE = { calm: 'stand', proud: 'cheer', sad: 'sad', shout: 'point', stun: 'sad' };
/** Errors of these answers are nothing a player has to read. */
const QUIET = new Set(['hello', 'claim', 'apron', 'look', 'next']);

/**
 * @param {{stage:any, scene3:any, model:any, net:any, client:any, controls:any, sounds:any, people:any, game:any}} o
 *   people: the people view, for portrait(). In the demo page client is null and net is a puppet.
 */
export function createUi({ stage, scene3, model, net, controls, sounds, people, game }) {
  const { input } = controls, layer = stage.layer('hud'), root = el('div', 'sc-ui', layer), screens = el('div', 'sc-over', stage.layer('screens'));
  const subs = [], timers = new Set(), sound = (name) => sounds?.ui?.(name);
  useSound(sound);
  let form = 'wide', device = 'keyboard', busyWith = 0, started = false, helloFor = '', stick = true;

  // ---- portraits: the real clerk when the people view has drawn one, a sticker head until then
  const shots = new Map(), wanted = [];
  function portraitOf(look, size = 128) {
    const key = [look.apron, look.color, look.hat, look.pose, size].join();
    if (!shots.has(key)) shots.set(key, null), wanted.push([key, { ...look, pose: POSE[look.pose] ?? look.pose ?? 'stand' }, size]);
    return shots.get(key);
  }
  function drawPortrait() {
    if (!wanted.length || !people?.portrait) return;
    const [key, look, size] = wanted.shift();
    try {
      const url = people.portrait(look, size);
      if (typeof url === 'string' && url.startsWith('data:')) shots.set(key, `<img src="${url}" alt="" draggable="false">`);
    } catch (error) {
      console.warn(error);
    }
    if (shots.size > 90) for (const k of [...shots.keys()].slice(0, 30)) shots.delete(k);
  }

  const act = (name, data) => {
    try {
      return Promise.resolve(net.act(name, data)).then(() => true, (error) => (QUIET.has(name) || !error?.message || toast(error.message, 'warn'), false));
    } catch (error) {
      return Promise.resolve(false);
    }
  };
  const toast = (text, pic = 'megaphone') => stage.toast(text, { icon: icon(pic) });
  const ctx = {
    model, net, root, screens, stage, scene3, act, sound, sounds, toast, input,
    off: (...fns) => subs.push(...fns),
    later(fn, ms) {
      const id = setTimeout(() => (timers.delete(id), fn()), ms);
      timers.add(id);
    },
    who: (id) => {
      const p = model.people.get(id);
      return { color: p?.color ?? '#8f98a8', hat: p?.hat ?? 0, bot: !!p?.bot };
    },
    portrait: (id, size, mood = 'calm') => {
      const p = model.people.get(id);
      return p ? portraitOf({ apron: p.apron, color: p.color, hat: p.hat, pose: mood }, size) : null;
    },
    portraitOf,
    colorIndex: (c) => Math.max(0, CLERK_COLORS.findIndex((q) => q.toLowerCase() === String(c).toLowerCase())),
    compact: () => form !== 'wide', device: () => device,
    /** The word on the big button right now */
    label: () => controls.label?.() ?? LABELS[model.hands.kind] ?? LABELS.none,
    /** Name of a key for hints: the texts are written for the keyboard, a gamepad gets its own letters. */
    key: (k) => (device === 'gamepad' ? { WASD: 'L', J: 'A', K: 'X', L: 'B', E: 'Y' }[k] ?? k : k),
    modal: () => busyWith > 0 || locker.open || room.modal,
    job: null, scanning: false, guess: null, learned() {},
  };
  const profile = (ctx.profile = createProfile(game, { onLoad: (p) => (applySettings(p.settings), room.redraw(), (helloFor = '')) }));
  const locker = (ctx.locker = createLocker(ctx)), room = createBreakRoom(ctx), hud = createHud(ctx), arrows = createArrows(ctx), coach = createCoach(ctx), card = createCard(ctx), results = createResults(ctx), vote = createVote(ctx);
  const wheel = (controls.wheel = createWheel(ctx));

  // ---- settings
  const { shake, punch } = scene3;
  function applySettings(s) {
    scene3.shake = s.shake ? shake : () => {};
    scene3.punch = s.shake ? punch : () => {};
    sounds?.settings?.(s);
    input.mirror?.(s.swap);
    attr(controls.pad ?? root, 'data-swap', s.swap);
    attr(root, 'data-swap', s.swap);
  }
  function openSettings() {
    const s = profile.data.settings;
    busyWith++;
    stage.settings({
      title: TEXT.settings,
      items: [
        { key: 'shake', type: 'toggle', label: TEXT.shake, hint: TEXT.shakeHint, value: s.shake, icon: icon('bolt') }, { key: 'hints', type: 'toggle', label: TEXT.hints, hint: TEXT.hintsHint, value: s.hints, icon: icon('help') },
        { key: 'swap', type: 'toggle', label: TEXT.swap, hint: TEXT.swapHint, value: s.swap, icon: icon('swap') },
        { key: 'sfx', type: 'range', label: TEXT.volSfx, value: s.sfx }, { key: 'voice', type: 'range', label: TEXT.volVoice, value: s.voice }, { key: 'music', type: 'range', label: TEXT.volMusic, value: s.music },
      ],
      onChange(key, value) {
        profile.setting(key, value);
        if (key === 'hints' && value) profile.data.seen = {};
        applySettings(profile.data.settings);
        if (key === 'voice') sounds?.voice?.('Hello hello.');
      },
      onClose: () => busyWith--,
    });
  }
  ctx.openSettings = openSettings;
  const gear = button('sc-gear', root, { icon: icon('gear'), label: TEXT.settings, sound: 'open', click: openSettings });

  // ---- watching and small notes
  const watch = el('div', 'sc-watchbar', root);
  html(el('span', 'sc-i', watch), icon('eye'));
  const watchWords = el('span', '', watch);
  el('b', '', watchWords, TEXT.watching), el('small', '', watchWords, TEXT.watchingText);
  show(watch, false);
  subs.push(
    model.on('join', (d, late) => d.who === model.meId && late < 2000 && model.round.phase !== 'break' && toast(TEXT.late, 'box')),
    model.on('call', (d, late) => late < 900 && bubble(d.by, d.k === 0 && d.t >= 0 && d.t < 24 ? thingIcon(d.t) : icon(CALL_ICONS[d.k] ?? 'horn'), 2200)),
    model.on('emote', (d, late) => late < 900 && EMOTES[d.e] && bubble(d.by, EMOTES[d.e], 2600)),
    input.on?.('device', (name) => (device = name)) ?? (() => {}),
  );
  device = input.device ?? device;

  // ---- bubbles over heads
  const bubbles = new Map();
  function bubble(id, pic, ms) {
    const c = model.clerks.get(id);
    if (!c) return;
    const p = scene3.project(c.x, (c.y || 0) + 2, c.z);
    bubbles.set(id, { b: stage.bubble(p.x, p.y, pic, { id: 'clerk' + id, ms, color: model.color(id) }), until: performance.now() + ms });
  }

  const title = { soloLabel: TEXT.solo, onSolo: () => ((started = true), act('start')), how: HOW.map((h) => ({ ...h, icon: icon(h.icon) })), meta: TEXT.facts, extra: [{ icon: icon('gear'), label: TEXT.settings, onClick: openSettings }] };
  /** Take the clothes of last time along, once per room. */
  function hello() {
    const key = net.phase + ':' + (net.me?.id ?? '');
    if (key === helloFor || !profile.loaded || !net.me || !model.lobby?.seats?.[net.me.id] || !['solo', 'live'].includes(net.phase)) return;
    helloFor = key;
    const { hat, apron, color } = profile.data, data = Object.fromEntries(Object.entries({ hat, apron, color }).filter(([, v]) => v !== null));
    if (Object.keys(data).length) act('hello', data);
  }

  let w = 0, h = 0, closedFor = null;
  function layout() {
    const box = root.closest('.st') ?? root, now = box.dataset.form ?? 'wide', r = layer.getBoundingClientRect(), c = scene3.gfx;
    form = now;
    attr(root, 'data-form', now), attr(screens, 'data-form', now);
    arrows.layout(c.width, c.height, now, { l: r.left, t: r.top, r: c.width - r.right, b: c.height - r.bottom });
    hud.layout();
  }
  const watcher = new ResizeObserver(() => requestAnimationFrame(layout));
  watcher.observe(layer);
  layout();

  const ui = {
    screen: 'title',
    openSettings,
    /** For the demo page and tests */
    get started() { return started; }, set started(v) { started = v; },
    parts: { hud, room, locker, card, results, vote, coach, wheel, arrows }, profile,
    update(dt) {
      if (net.leaveReason !== closedFor) {
        closedFor = net.leaveReason;
        if (closedFor) started = false, toast(closedFor === 'host_timeout' ? TEXT.roomClosed : closedFor === 'kicked' ? TEXT.roomKicked : TEXT.roomLeft, 'door');
      }
      let screen = screenOf({ net, model, started });
      if (screen === 'title' && !stage.title(title)) screen = 'break';
      if (screen !== 'title' && stage.screen === 'title') stage.play();
      if (screen !== ui.screen) {
        ui.screen = screen;
        attr(root, 'data-sc', screen), attr(controls.pad ?? root, 'data-sc', screen);
        sounds?.screen?.(screen);
        locker.close(), wheel.hide();
        if (screen === 'break') helloFor = '';
      }
      if (w !== scene3.gfx.width || h !== scene3.gfx.height) (w = scene3.gfx.width), (h = scene3.gfx.height), layout();
      hello();
      const modal = ctx.modal(), walk = !modal && (screen === 'break' || screen === 'play' || screen === 'closing' || screen === 'vote' || screen === 'results');
      input.enabled(walk);
      if (stick !== (walk && screen !== 'results')) (stick = !stick), input.setStick?.('move', { visible: stick });
      on(controls.pad ?? root, 'off', !walk || screen === 'results');
      show(gear, screen === 'break' || ((screen === 'play' || screen === 'watch') && form === 'wide'));
      show(watch, screen === 'watch');
      hud.update(dt, screen), room.update(dt, screen), locker.update(dt), card.update(dt, screen), results.update(dt, screen), vote.update(dt, screen), arrows.update(dt, screen), coach.update(dt, screen), wheel.update(dt);
      if (screen !== 'play' || !model.me) drawPortrait();
      for (const [id, q] of bubbles) {
        const c = model.clerks.get(id);
        if (!c || performance.now() > q.until) bubbles.delete(id);
        else {
          const p = scene3.project(c.x, (c.y || 0) + 2, c.z);
          q.b.move(p.x, p.y);
        }
      }
    },
    dispose() {
      watcher.disconnect();
      for (const f of subs) f?.();
      for (const id of timers) clearTimeout(id);
      locker.dispose(), room.dispose(), profile.dispose(), controls.dispose?.();
      scene3.shake = shake, scene3.punch = punch;
      root.remove(), screens.remove(), controls.pad?.remove();
    },
  };
  return ui;
}
