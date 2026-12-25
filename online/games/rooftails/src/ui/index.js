// The interface: wires input, HUD, menus, cards, looks, onboarding and the profile together. Reads the Frame, tables.js and the world's
// theme, and asks the client for everything that changes the match. It decides no rules.
// Files: theme look of a world, mapping input -> Controls, layout places for thumbs, tools which buttons, hud, menus title + lobby,
// cards role/reveal/score/podium, looks, coach prompts, profile, loading, icons, style, news feed lines. Words: ../strings.js
import { createStage } from '../../../../shared/stage.js';
import { createInput } from '../../../../shared/input.js';
import { TAUNTS, levelOf } from '../core/tables.js';
import { TEXT, fill } from '../strings.js';
import { createCards } from './cards.js';
import { createCoach, createTracker, tipText } from './coach.js';
import { el } from './dom.js';
import { createHud } from './hud.js';
import { icon } from './icons.js';
import { thumbLayout } from './layout.js';
import { createLoading } from './loading.js';
import { openLooks } from './looks.js';
import { RAW, VERBS, createHoldWheel, createLockSlide, idle, toControls, wheelIndex } from './mapping.js';
import { button, createMenus } from './menus.js';
import { choose, createProfile, createRack, looksOf, record, unlocked } from './profile.js';
import { CSS as STYLE } from './style.js';
import { lookOf } from './theme.js';
import { toolset } from './tools.js';

const LIVE = new Set(['lobby', 'hide', 'hunt', 'tail', 'role']);
/** Rounds from the look axis to wheel travel: a flick of the mouse or stick */
const FLICK = 420;

/**
 * @param {HTMLElement} root
 * @param {{game:any, net:any, client:any, view:any, sound:any, worlds:Record<string, any>, playable:string[], defaultWorld:string}} o
 * @returns {{controls:(dt:number) => import('../core/types.js').Controls, update:(frame:import('../core/types.js').Frame) => void, loading:(share:number, label?:string) => void,
 *   ready:(key?:string) => void, viewport:(view:any) => void, focus:(active:boolean) => void, dispose:() => void, debug:(o:any) => any}}
 */
export function createUI(root, { game, net, client, view, sound, worlds, playable, defaultWorld }) {
  const looks = Object.fromEntries(Object.keys(worlds).map((id) => [id, lookOf(worlds[id].theme)]));
  let world = worlds[defaultWorld] ? defaultWorld : Object.keys(worlds)[0], last = null;
  const tap = (name = 'tap') => sound.ui?.(name);
  const stage = createStage(root, {
    game, title: TEXT.title, tagline: TEXT.tagline, skin: looks[world].skin, vars: looks[world].vars, fonts: looks[world].fonts, art: { background: 'scene' }, zIndex: 10, auto: false, sound: tap,
    strings: { friends: TEXT.play.friends, how: TEXT.play.rules, settings: TEXT.play.settings, invite: TEXT.play.invite, close: TEXT.play.close, back: TEXT.play.back },
  });
  el('', stage.root, 'style').textContent = STYLE;

  // ---- profile ----
  const publish = createRack(game), profile = createProfile({ game, onChange: () => applyProfile(), onError: () => stage.toast(TEXT.profile.failed, { icon: 'warn' }) });
  let wearing = '', taunt = -1;
  const setTaunt = (n) => {
    if (n !== taunt) client.setTaunt?.((taunt = n));
  };
  function applyProfile() {
    const p = profile.value, o = p.options, wear = looksOf(p);
    for (const [id, n] of Object.entries(p.seen)) seen[id] = Math.max(seen[id] ?? 0, n);
    if (wear.join() !== wearing) {
      wearing = wear.join();
      client.setLooks?.(wear);
    }
    setTaunt(wear[6]);
    view.settings?.({ shake: o.calm ? 0.15 : 1, flashes: !o.calm, fov: o.fov });
    sound.volumes?.({ music: o.music, sfx: o.sfx });
    if (input.mirrored !== o.left) input.mirror((input.mirrored = o.left)), relayout();
  }

  // ---- input ----
  const input = createInput(view.canvas, {
    layer: stage.layer('world'), actions: { ...RAW, menu: { pad: 'Start' }, ...Object.fromEntries(VERBS.map((v) => ['b_' + v, {}])) },
    axes: { move: { ring: 'shift' }, look: { mouse: 'lock' } },
    css: '.base{border:2px solid rgb(255 244 226/.5)!important;background:rgb(18 10 24/.34)!important;box-shadow:none!important}.knob{border:0!important;background:rgb(255 244 226/.88)!important;box-shadow:0 2px 8px rgb(0 0 0/.4)!important}',
  });
  input.mirrored = false;
  let refused = false, forceTouch = null;
  const isTouch = () => forceTouch ?? input.device === 'touch';
  input.on('lock', (on, info) => {
    if (info?.refused) refused = true;
    if (on) refused = false;
  });
  input.on('device', () => relayout());

  const slide = createLockSlide(), wheels = { taunt: createHoldWheel({ count: TAUNTS.length }), say: createHoldWheel({ count: 6 }) };
  const queue = { slide: 0, lockTap: false, taunt: -1, say: -1 };
  let sticky = '', stickyAt = [0, 0], byKey = '', notch = 0;
  const canTaunt = (n) => unlocked(profile.value, 'taunt', n);
  const chooseTaunt = (n) => {
    if (!canTaunt(n)) return tap('warn');
    queue.taunt = n;
    if (n !== profile.value.looks.taunt) profile.change((p) => choose(p, 'taunt', n));
    closeWheels();
  };
  const chooseSay = (n) => {
    queue.say = n;
    closeWheels();
  };
  const closeWheels = () => {
    sticky = byKey = '';
    wheels.taunt.cancel();
    wheels.say.cancel();
  };
  const letGo = (kind) => {
    const r = wheels[kind].release();
    if (r.tap) {
      if (kind === 'say') sticky = 'say', stickyAt = [0, 0], tap('open');
      else queue.taunt = canTaunt(taunt) ? taunt : 3;
    } else if (r.index >= 0) kind === 'say' ? chooseSay(r.index) : chooseTaunt(r.index);
  };
  /** LOCK, TAUNT and SAY need the path of the thumb, everything else is a plain button of shared/input.js */
  function attach(n, verb) {
    if (!['lock', 'taunt', 'say'].includes(verb)) return void input.attach(n, 'b_' + verb, verb === 'main' ? { hold: true } : verb === 'zoom' ? { hold: 'toggle' } : {});
    let id = null, x = 0, y = 0;
    n.dataset.ui = '';
    n.addEventListener('pointerdown', (e) => {
      if (e.button > 0 || id !== null) return;
      e.preventDefault();
      id = e.pointerId;
      try {
        n.setPointerCapture(id);
      } catch { /* the finger is already gone */ }
      [x, y] = [e.clientX, e.clientY];
      n.dataset.down = '';
      input.vibrate(8);
      if (verb === 'lock') slide.down(e.clientX), (notch = 0);
      else if (sticky === verb) closeWheels(), (id = null);
      else sticky = '', wheels[verb].press();
    });
    n.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      if (verb === 'lock') {
        queue.slide += slide.move(e.clientX);
        n.toggleAttribute('data-sliding', slide.sliding);
        const now = Math.round(slide.sum / (Math.PI / 12));
        if (now !== notch) (notch = now), input.vibrate(4), tap('tick');
      } else wheels[verb].move(e.clientX - x, e.clientY - y);
      [x, y] = [e.clientX, e.clientY];
    });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      delete n.dataset.down;
      n.removeAttribute('data-sliding');
      if (e.type === 'pointercancel') return verb === 'lock' ? slide.cancel() : wheels[verb].cancel();
      if (verb === 'lock') queue.lockTap ||= slide.up();
      else letGo(verb);
    };
    n.addEventListener('pointerup', end);
    n.addEventListener('pointercancel', end);
    // Screen readers and switches click without a pointer
    n.addEventListener('click', (e) => {
      if (e.detail) return;
      if (verb === 'lock') queue.lockTap = true;
      else if (verb === 'say') sticky = 'say';
      else queue.taunt = taunt;
    });
  }

  // ---- parts ----
  const layer = el('rt-menus', stage.layer('screens'));
  const act = (name, data) => {
    const r = client.act(name, data);
    r?.catch?.(() => stage.toast(TEXT.net.failed, { icon: 'warn' }));
    if (name === 'start' && !isTouch()) {
      input.enabled(true);
      input.lock();
    }
  };
  const friends = () => stage.openRoom();
  // The HUD layer of the stage already ends at ONVO's insets, warnings at the screen edge must not
  const glass = el('st-layer');
  stage.layer('world').after(glass);
  const hud = createHud({ parent: glass, world: stage.layer('world'), view, attach, onMenu: () => pause(true), onTaunt: chooseTaunt, onSay: chooseSay });
  const cards = createCards({
    parent: layer, act, tap, playable, looks,
    gear: (key, i) => {
      gear = { ...gear, [key]: i };
      client.press?.('gear', { [key]: i });
      profile.change((p) => ({ ...p, gear: { ...p.gear, [key]: i } }));
    },
  });
  const menus = createMenus({ parent: layer, playable, looks, act, tap, friends, open: (what) => openers[what](), world: { get: () => world, set: (id) => act('option', { key: 'world', value: id }) } });
  const loading = createLoading({ parent: el('rt-menus', stage.layer('top')), sound: (n) => sound.ui?.(n) });
  const seen = {}, coach = createCoach({ seen, save: () => profile.change((p) => ({ ...p, seen: { ...seen } })) }), tracker = createTracker();
  let gear = {}, modal = null, pauseBox = null, wasNet = '', team = '', recorded = '', news = [], humans = null, tip = null, lastControls = null, onvo = null, dockShown = '', forced = '';

  // ---- windows ----
  const openers = {
    how: () => {
      tap('open');
      modal = 'how';
      const art = ['become', 'drizzler', 'fly', 'ghost'];
      stage.howTo(TEXT.how.map((c, i) => ({ ...c, icon: icon(art[i]) })), { onClose: () => (modal = null) });
    },
    looks: () => {
      tap('open');
      modal = 'looks';
      openLooks({
        parent: layer, profile, onHear: (n) => sound.ui?.('taunt' + n), onClose: () => ((modal = null), tap('close')),
        onPick: (key, i) => (tap('pick'), profile.change((p) => choose(p, key, i))),
      });
    },
    settings: () => {
      tap('open');
      modal = 'settings';
      const S = TEXT.settings, o = profile.value.options, percent = (v) => Math.round(v * 100) + '%';
      stage.settings({
        title: TEXT.play.settings, onClose: () => (modal = null),
        onChange: (key, value) => profile.change((p) => ({ ...p, options: { ...p.options, [key]: key === 'calm' ? !value : value } })),
        items: [
          { key: 'sensitivity', label: S.sensitivity, type: 'range', min: 0.3, max: 2.5, step: 0.1, value: o.sensitivity, format: percent },
          { key: 'fov', label: S.fov, type: 'range', min: -8, max: 12, step: 2, value: o.fov, format: (v) => (v > 0 ? '+' : '') + v },
          { key: 'music', label: S.music, type: 'range', min: 0, max: 1, step: 0.05, value: o.music, format: percent },
          { key: 'sfx', label: S.sfx, type: 'range', min: 0, max: 1, step: 0.05, value: o.sfx, format: percent },
          { key: 'arcs', label: S.arcs, hint: S.arcsHint, type: 'toggle', value: o.arcs ?? isTouch() },
          { key: 'calm', label: S.calm, hint: S.calmHint, type: 'toggle', value: !o.calm },
          { key: 'invert', label: S.invert, type: 'toggle', value: o.invert },
          { key: 'left', label: S.left, type: 'toggle', value: o.left },
        ],
      });
    },
  };
  function pause(on) {
    if (on === !!pauseBox) return;
    if (!on) {
      pauseBox.remove();
      pauseBox = null;
      return void tap('close');
    }
    tap('open');
    input.lock(false);
    pauseBox = el('rt-modal', layer);
    const box = el('rt-pause rt-panel', pauseBox), go = (what) => () => (pause(false), openers[what]());
    el('rt-h', box, 'b').append(TEXT.menu.title);
    button(box, 'rt-go', TEXT.menu.back, 'play', () => {
      pause(false);
      if (!isTouch()) input.lock();
    });
    button(box, 'rt-bt', TEXT.play.rules, 'help', go('how'));
    button(box, 'rt-bt', TEXT.play.settings, 'gear', go('settings'));
    if (last?.match.net === 'live') button(box, 'rt-bt', TEXT.play.invite, 'plus', friends);
    if (last?.match.net === 'solo' && last.match.phase !== 'lobby') button(box, 'rt-bt', TEXT.play.lobby, 'home', () => (pause(false), act('toLobby')));
    el('', box, 'small').append(TEXT.menu.note);
    pauseBox.addEventListener('click', (e) => e.target === pauseBox && pause(false));
  }
  const onKey = (e) => {
    if (e.key !== 'Escape' || modal || input.locked || e.defaultPrevented || !last) return;
    if (sticky) closeWheels();
    else if (pauseBox) pause(false);
    else if (LIVE.has(last.match.phase) && dockShown !== 'title') pause(true);
  };
  window.addEventListener('keydown', onKey);

  // ---- places ----
  let placed = '';
  function relayout() {
    const w = stage.root.clientWidth || root.clientWidth || 390, h = stage.root.clientHeight || root.clientHeight || 780, i = onvo?.insets ?? {}, safe = { top: +i.top || 0, right: +i.right || 0, bottom: +i.bottom || 0, left: +i.left || 0 };
    // A docked lobby covers one edge: thumbs move out of its way
    if (dockShown === 'dock') {
      const d = menus.dock.getBoundingClientRect();
      if (d.width && stage.root.dataset.form === 'tall') safe.bottom += d.height + 8;
      else if (d.width) safe.right += d.width + 8;
    }
    const key = [w, h, ...Object.values(safe), isTouch(), input.device, input.mirrored].join();
    if (key === placed) return;
    placed = key;
    input.viewport({ ...(onvo ?? {}), width: onvo?.width ?? w, height: onvo?.height ?? h, insets: safe });
    hud.arrange({ layout: thumbLayout({ width: w, height: h, insets: safe, mirror: input.mirrored }), touch: isTouch(), width: w, height: h, device: input.device });
  }
  function dress(id) {
    if (!looks[id] || id === world) return;
    world = id;
    const k = looks[id];
    stage.root.dataset.skin = k.skin;
    stage.vars(k.vars);
    font('display', k.fonts.display);
    font('body', k.fonts.body);
    placed = '';
  }
  const fonts = new Map();
  /** Typefaces of the second world load when it is first shown */
  function font(slot, spec) {
    const family = typeof spec === 'string' ? spec : "'" + spec.family + "'", set = () => looks[world].fonts[slot] === spec && stage.vars({ ['--st-' + slot]: family + ', system-ui, sans-serif' });
    if (typeof spec === 'string' || fonts.get(spec.src) === true) return set();
    fonts.set(spec.src, fonts.get(spec.src) ?? new FontFace(spec.family, 'url(' + spec.src + ')', { weight: '100 900' }).load().then((f) => (document.fonts.add(f), fonts.set(spec.src, true)), () => fonts.set(spec.src, true)));
    Promise.resolve(fonts.get(spec.src)).then(set);
  }

  // ---- rounds, awards, people ----
  function remember(f) {
    const { match, me } = f, r = match.result;
    if (match.phase === 'role' || match.phase === 'hide') team = me.role === 'patrol' ? 'patrol' : me.role === 'watch' ? '' : 'hiders';
    if ((match.phase !== 'score' && match.phase !== 'podium') || !r) return;
    const key = match.round + r.kind, mine = r.rows.find((x) => x.seat === me.seat);
    if (recorded === key || !mine) return;
    const first = recorded !== match.round + 'round';
    recorded = key;
    if (!team && r.kind !== 'match') return;
    const done = record(profile.value, { points: first ? mine.gain : 0, won: first && r.winner === team, finished: r.kind === 'match', awards: (r.awards ?? []).filter((a) => a.seat === me.seat).map((a) => a.id), catches: r.awards?.find((a) => a.seat === me.seat && a.id === 'worker')?.n ?? 0 });
    if (!first) done.profile.rounds--;
    if (r.kind === 'match') news = done.news;
    profile.change(() => done.profile, true);
    if (done.level > done.before) stage.toast(fill(TEXT.profile.level, { n: done.level }), { icon: 'star' }), tap('win');
  }
  function comings(f) {
    if (f.match.net !== wasNet) {
      if (wasNet && wasNet !== 'joining' && f.match.net === 'solo' && net?.leaveReason === 'host_timeout') stage.toast(TEXT.net.hostGone, { icon: 'users' });
      wasNet = f.match.net;
    }
    if (f.match.net !== 'live') return void (humans = null);
    const now = new Map(f.seats.filter((s) => !s.isBot && !s.me).map((s) => [s.id, s.name]));
    if (humans) {
      for (const [id, name] of now) if (!humans.has(id)) stage.toast(fill(TEXT.feed.joined, { a: name }), { icon: 'users' }), tap('ready');
      for (const [id, name] of humans) if (!now.has(id)) stage.toast(fill(TEXT.feed.gone, { a: name }), { icon: 'users' });
    }
    humans = now;
  }

  const ui = {
    controls(seconds) {
      const f = input.poll(seconds), me = last?.me, phase = last?.match.phase;
      if (!me) return idle({ touch: isTouch() });
      const title = dockShown === 'title', blocked = !!modal || !!pauseBox || loading.active;
      if (f.pressed('menu')) pause(!pauseBox);
      if (title || blocked || !LIVE.has(phase)) {
        if (phase === 'reveal' && (f.pressed('m1') || f.pressed('space')) && !blocked) act('skip');
        Object.assign(queue, { slide: 0, lockTap: false, taunt: -1, say: -1 });
        // Behind the title the camera walks slowly around the yard
        return idle({ touch: isTouch(), look: { dx: title ? seconds * 0.075 : 0, dy: 0 } });
      }
      const cat = me.role === 'hider' || me.role === 'yard';
      for (const [kind, key] of [['taunt', 't'], ['say', 'v']]) {
        const w = wheels[kind];
        if (kind === 'taunt' && !cat) continue;
        if (f.pressed(key)) {
          if (sticky === kind) closeWheels();
          else sticky = '', (byKey = kind), w.press();
        }
        if (byKey === kind && w.held) {
          w.move(f.look.dx * FLICK, f.look.dy * FLICK);
          if (f.released(key) || !f.down(key)) (byKey = ''), letGo(kind);
        }
        w.step(seconds);
      }
      if (sticky) {
        stickyAt = [stickyAt[0] + f.look.dx * FLICK, stickyAt[1] + f.look.dy * FLICK];
        const d = Math.hypot(...stickyAt);
        if (d > 110) stickyAt = stickyAt.map((v) => (v * 110) / d);
        const i = wheelIndex(...stickyAt, sticky === 'say' ? 6 : TAUNTS.length);
        if (f.pressed('m1') && input.locked) i >= 0 ? (sticky === 'say' ? chooseSay(i) : chooseTaunt(i)) : closeWheels();
      }
      const open = sticky || (wheels.taunt.open && 'taunt') || (wheels.say.open && 'say');
      for (let n = 1; n <= 8; n++) if (f.pressed('n' + n)) {
        if (open === 'say' && n <= 6) chooseSay(n - 1);
        else if (open === 'taunt') chooseTaunt(n - 1);
        else if (phase === 'role') {
          cards.pick(n - 1);
        }
      }
      const o = profile.value.options;
      const c = toControls(f, me, { dt: seconds, sensitivity: o.sensitivity, invert: o.invert, slide: queue.slide, lockTap: queue.lockTap, taunt: queue.taunt, say: queue.say, wheel: !!open || byKey !== '' });
      c.touch = isTouch();
      Object.assign(queue, { slide: 0, lockTap: false, taunt: -1, say: -1 });
      if (phase === 'role') Object.assign(c, { main: false, mainHeld: false, stomp: false, lock: false });
      return (lastControls = c);
    },

    /** @param {import('../core/types.js').Frame} f */
    update(f) {
      last = f;
      const { match, me } = f, phase = match.phase, p = profile.value;
      dress(match.world);
      const solo = match.net === 'solo', host = f.seats.find((s) => s.me)?.isHost ?? solo, waiting = cards.waiting(f);
      const was = dockShown;
      dockShown = menus.update(f, { solo, host, look: looks[world], force: forced });
      if (menus.dock.hasAttribute('data-count')) dockShown = '';
      if (was !== dockShown) placed = '';
      relayout();
      const playing = LIVE.has(phase) && dockShown !== 'title', free = playing || phase === 'reveal' || phase === 'score';
      input.enabled(free && !modal && !pauseBox && !waiting);
      input.setStick('move', { visible: playing });
      hud.hide(!playing);
      layer.dataset.role = me.role;
      const chosen = { perk: me.gear.perk, blaster: me.gear.blaster, gadget: me.gear.gadget, ...(phase === 'role' ? gear : {}) };
      cards.role(f, chosen);
      cards.reveal(f);
      cards.results(f);
      cards.podium(f, { profile: p, news, host });
      stage.root.toggleAttribute('data-many', f.seats.length > 8);
      remember(f);
      comings(f);
      if (match.net === 'live') void publish(looksOf(p));

      const newcomer = p.rounds === 0 && match.round <= 1 && me.role === 'hider', keys = isTouch() ? 'touch' : input.device === 'touch' ? 'keyboard' : input.device;
      if (playing) {
        const c = tracker.step(f, lastControls);
        if (phase === 'role') coach.round();
        const quiet = !!modal || !!pauseBox || loading.active || phase === 'role' || me.role === 'watch' || (keys === 'keyboard' && !input.locked && !refused);
        tip = quiet ? null : coach.ask(c, f.dt);
      } else tip = null;
      const open = sticky || (wheels.taunt.open && 'taunt') || (wheels.say.open && 'say'), at = open && isTouch() ? hud.spot(open) : null;
      hud.update(f, {
        list: toolset(me, { phase, newcomer, device: keys }), tip, tipText: tip ? tipText(tip.id, keys === 'touch') : '', tauntNow: p.looks.taunt, canTaunt,
        wheel: open ? { kind: open, sticky: !!sticky, index: sticky ? wheelIndex(...stickyAt, sticky === 'say' ? 6 : TAUNTS.length) : wheels[open].index, x: at?.x, y: at?.y } : null,
        options: { arcs: p.options.arcs ?? isTouch() }, words: looks[world].strings, locked: input.locked, askLock: !refused && !pauseBox && !modal && phase !== 'role' && keys === 'keyboard', menu: phase !== 'lobby' || (dockShown === '' && !solo), calm: p.options.calm,
      });
    },
    loading(share, label) {
      if (share >= 1) return;
      loading.update(share, last && last.match.phase === 'lobby' && loading.active === false ? fill(TEXT.loading.world, { world: looks[world].title }) : label);
    },
    ready() {
      loading.close();
      placed = '';
    },
    viewport(v) {
      onvo = v;
      stage.viewport(v);
      relayout();
    },
    focus(active) {
      input.focus(active);
      if (!active) closeWheels();
    },
    /** For pictures and tests: { screen: 'title' | 'dock' | '', touch: true | false | null, open: 'how' | 'looks' | 'settings' | 'pause' | '', wheel: 'say' | 'taunt' | '', profile: {...} } */
    debug(o = {}) {
      if ('screen' in o) forced = o.screen;
      if ('touch' in o) (forceTouch = o.touch), (placed = '');
      if ('wheel' in o) sticky = o.wheel;
      if (o.profile) profile.change((p) => ({ ...p, ...o.profile }));
      if (o.open === 'pause') pause(true);
      else if (o.open) openers[o.open]();
      return { screen: dockShown, device: input.device, locked: input.locked, profile: profile.value, tip: tip?.id ?? null, level: levelOf(profile.value.xp) };
    },
    dispose() {
      window.removeEventListener('keydown', onKey);
      profile.dispose();
      input.dispose();
      stage.dispose();
    },
  };
  applyProfile();
  relayout();
  return ui;
}
