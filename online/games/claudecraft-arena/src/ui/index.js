// Everything flat: loading, title, lobby, HUD, boon cards, results, hints, settings, and the controls.
//
// createUi(ctx) -> {
//   stage                      shared/stage.js with our own loading screen. toast, openRoom, layers, units
//   controls.poll(dt)          { move: {x, y}, look: {dx, dy}, strike, flex, presses: string[], next, tap: {x, y}|null, device }
//   window()                   { x0, y0, x1, y1 } shares of the screen that the menus leave free. The camera puts the line-up in there
//   refresh()                  called when lobby, players or connection changed
//   update(frame, dt) onEvent(event, frame) viewport(view) focus(active) lookSign(x, y) dispose()
//   profile                    Fame, hats and settings of this device
// }
//
// art.js pictures, dom.js tools, gate.js menus.js draft.js results.js moments.js hud.js buttons.js drawing, layout.js hints.js story.js profile.js pure logic.
import { createInput } from '../../../../shared/input.js';
import { createStage } from '../../../../shared/stage.js';
import { ability, BUTTONS } from '../data/abilities.js';
import { CLASSES } from '../data/classes.js';
import { INK } from '../data/palette.js';
import { RING } from '../data/rules.js';
import { fill, TAGLINE, TEXT, TITLE } from '../data/strings.js';
import { isFfa } from '../lobby.js';
import { DENY, has, LINES } from '../protocol.js';
import { loadArt } from './art.js';
import { ACTIONS, createButtons } from './buttons.js';
import { attr, css, el, text } from './dom.js';
import { createDraft } from './draft.js';
import { createHints } from './hints.js';
import { createHud } from './hud.js';
import { createMenus } from './menus.js';
import { createMoments } from './moments.js';
import { createProfile } from './profile.js';
import { createResults } from './results.js';
import { banner, createWatcher, feed, sign } from './story.js';

const STICK = '.base{border:2px solid rgb(233 196 120/.75)!important;background:radial-gradient(circle,rgb(26 16 10/.12),rgb(26 16 10/.5))!important;box-shadow:0 0 0 2px rgb(20 10 5/.7)!important}';

export function createUi(ctx) {
  const { root, game, session, settings } = ctx, sound = (name) => ctx.parts.sound?.ui?.(name);
  const stage = createStage(root, { game, title: TITLE, tagline: TAGLINE, skin: 'parchment', vars: { '--st-accent': '#ff7a2e', '--st-bg': INK }, art: { background: 'scene' }, sound });
  const box = stage.root, html = document.documentElement, canvas = ctx.engine.gfx.canvas;
  box.classList.add('cca');
  loadArt(ctx.assets, box);

  const input = createInput(canvas, { layer: stage.layer('world'), css: STICK, actions: ACTIONS, axes: { move: {}, look: { mouse: 'lock' } } });
  const profile = createProfile(game, { onChange: () => applySettings() });
  const act = async (name, data) => {
    try {
      return await session.act(name, data);
    } catch (error) {
      if (/\s/.test(error?.message ?? '')) stage.toast(error.message, { icon: 'info', tone: 'warn' });
    }
  };
  const openRoom = () => stage.openRoom();
  let device = input.device, touch = device === 'touch', alone = false, loading = true, screen = '', size = { w: canvas.clientWidth || innerWidth, h: canvas.clientHeight || innerHeight }, insets = {}, view = null, form = '', sent = '', report = null, reported = '', left = 0, resultsAt = 0, dead = false, wasDraft = false;

  const buttons = createButtons({ layer: stage.layer('hud'), input, sound, say: (line) => act('say', { line }) });
  const hud = createHud({ stage, ctx, lock: (slot) => lock(slot) });
  const moments = createMoments({ stage, sound });
  const screens = box.querySelector('.st-screens');
  const draft = createDraft({ layer: screens, sound, pick: (id) => act('boon', { id }) });
  const menus = createMenus({ stage, session, profile, act, openRoom, sound, applySettings, device: () => device, practice: (on) => ((alone = on), sound('open'), refresh()) });
  const results = createResults({ layer: screens, act, sound, openHats: (id) => menus.hat(id) });
  let watch = createWatcher(), learned = createHints({ done: profile.data.hints, onDone: (id) => profile.taught(id) });
  const click = el('cf', stage.layer('hud')), spectator = el('wt', stage.layer('hud'));
  text(click, TEXT.hud.clickToFight);
  profile.ready.then(() => {
    if (dead) return;
    learned = createHints({ done: { ...profile.data.hints }, onDone: (id) => profile.taught(id) });
    applySettings();
    refresh();
  });

  function applySettings() {
    const set = profile.data.set;
    for (const key of Object.keys(settings)) if (key in set) settings[key] = set[key];
    attr(box, 'data-big', set.bigText);
    attr(box, 'data-calm', set.flashes);
    layout();
  }
  function lock(slot) {
    if (ctx.session.frame.units[slot]?.ally) return;
    session.lock(slot);
    sound('tap');
  }

  // ---------------------------------------------------------------- sizes
  function layout() {
    if (dead || !size.w) return;
    form = box.dataset.form || 'wide';
    view = { w: size.w, h: size.h, top: insets.top || 0, right: insets.right || 0, bottom: insets.bottom || 0, left: insets.left || 0 };
    // Our sheet counts in rem: one rem is 16 interface pixels of the stage.
    html.style.fontSize = (stage.unit * 16 * (settings.bigText ? 1.1 : 1)).toFixed(2) + 'px';
    const plan = buttons.lay({ width: size.w, height: size.h, insets: view });
    box.dataset.mode = touch ? 'touch' : 'keys';
    buttons.mode(touch ? 'touch' : 'keys');
    css(box, '--bx', plan.bar.x.toFixed(1) + 'px');
    css(box, '--by', plan.bar.y.toFixed(1) + 'px');
    css(box, '--bw', plan.bar.w.toFixed(1) + 'px');
    hud.layout({ view, form, touch, plan });
    moments.layout({ form });
    menus.layout({ view, form, touch });
  }
  const observer = new ResizeObserver(([entry]) => {
    const r = entry.contentRect;
    if (r.width === size.w && r.height === size.h && form) return;
    size = { w: r.width, h: r.height };
    layout();
    refresh();
  });
  observer.observe(box);

  // ---------------------------------------------------------------- which screen
  function where() {
    const net = session.net, L = net.shared?.lobby;
    if (!L || net.phase === 'joining') return net.online ? 'joining' : 'title';
    if (!net.online && L.phase === 'lobby' && !alone) return 'title';
    return L.phase;
  }
  /** My favourite class and my hat, once per seat. */
  function introduce(L, me) {
    const row = L.seats[me?.id], id = me?.id + (session.net.online ? '+' : '-');
    if (!row || sent === id) return;
    sent = id;
    const { cls, hat } = profile.data;
    if (cls && row.pick !== cls && L.phase === 'lobby') act('pick', { pick: cls });
    if (hat !== 'none') act('hat', { hat });
  }
  function count(L, me) {
    const m = session.frame.match, row = L.results?.rows?.find((r) => r.id === me?.id), id = [m.seed, m.n, L.round].join(':');
    if (!row || reported === id) return;
    reported = id;
    report = profile.match({ id, fame: row.fame, won: (L.results.winners ?? []).includes(me.id), stats: row });
  }
  function refresh() {
    if (dead) return;
    const net = session.net, L = net.shared?.lobby;
    stage.connection(net);
    if (loading) return;
    const next = where(), changed = next !== screen;
    screen = next;
    box.dataset.view = next;
    if (net.online) alone = false;
    if (L && next !== 'joining') introduce(L, net.me);
    menus.show(next === 'title' || next === 'lobby' || next === 'countdown' ? next : 'play');
    const playing = next === 'play';
    hud.show(playing);
    buttons.visible(playing);
    if (changed) {
      input.lock(false);
      moments.clear();
      hud.clear();
      learned.clear();
      draft.close();
      attr(box, 'data-draft', false);
      if (playing) watch = createWatcher(), (report = null), sound('go');
    }
    if (next === 'results' && L.results) {
      if (changed) (resultsAt = L.endsAt), count(L, net.me);
      showResults();
      if (changed && (L.results.winners ?? []).includes(net.me?.id) && !settings.flashes) stage.confetti?.();
    } else results.hide();
    enable();
  }
  function showResults() {
    const net = session.net, L = net.shared.lobby;
    left = Math.max(0, Math.ceil((L.endsAt - net.hostTime()) / 1000));
    results.show({ L, players: net.players, me: net.me, isHost: net.isHost, solo: !net.online, night: net.shared.night, ffa: isFfa(L.opts), form, report, left: left > 99 ? 0 : left });
  }
  function enable() {
    const on = screen === 'play' && !draft.open && !menus.sheet;
    if (input.enabled() === on) return;
    input.enabled(on);
    // After a boon was picked the mouse goes straight back into the fight, when the browser allows it.
    if (on && !touch && wasDraft) input.lock(true);
    wasDraft = false;
  }

  // ---------------------------------------------------------------- hints
  const moment = { ready: {} };
  let still = 0, moved = 0, wasBurning = false, wasIn = false, struck = 0;
  function teach(frame, dt) {
    const me = frame.me, t = frame.target, m = frame.match, on = me?.on && m.phase === 'fight' && !draft.open;
    if (!on) return moments.hint(null);
    const fighter = me.form === 'fighter', d = t ? Math.hypot(t.x - me.x, t.z - me.z) : 99, going = Math.hypot(me.vx, me.vz) > 1.2, reach = CLASSES[me.cls].melee ? 7 : 17, away = m.mode === 'ring' && m.ring ? Math.hypot(me.x - m.ring.x, me.z - m.ring.z) : 0;
    still = going ? 0 : still + dt;
    if (going && (moved += dt) > 1.2) learned.did('move'), (moved = -20);
    if (lastStrike && !touch && (struck += dt) > 1.5) learned.did('strike'), (struck = -20);
    const burning = fighter && Math.hypot(me.x, me.z) > frame.fire, inRing = !!m.ring && away <= RING.radius;
    if (wasBurning && !burning && fighter) learned.did('fire');
    if (!wasIn && inRing && fighter) learned.did('ring');
    wasBurning = burning;
    wasIn = inRing;
    for (const b of BUTTONS) moment.ready[b] = b === 'ult' || !(me.cd[b] > 0);
    moment.ready.break = !(me.cd.break > 0);
    moment.ready.flex = me.hype < 90;
    Object.assign(moment, {
      fighter, chicken: me.form === 'chicken', touch, controlled: has(me, 'stun') || has(me, 'root') || has(me, 'down'), hype: has(me, 'ult') ? 0 : me.hype, near: !!t && d < reach, marked: !!t && t.mark !== 'none',
      casting: !!t && t.act === 'cast' && d <= ability(me.cls, 'hush').range + 1, burning, ring: m.mode === 'ring' && !!m.ring, inRing, still, striking: lastStrike, safe: d > 11,
    });
    moments.hint(learned.update(moment, dt), touch ? 'touch' : 'keys');
  }
  function watched(e, frame) {
    const me = frame.me?.slot ?? -1;
    if (e.by !== me || me < 0) return;
    if (e.name === 'mark') learned.did('mark');
    if (e.name === 'pop') learned.did('smash');
    if (e.name === 'hush' && e.ok) learned.did('hush');
    if (e.name === 'use' && e.what?.endsWith('.dash')) learned.did('dash');
    if (e.name === 'free') learned.did('break');
    if (e.name === 'ult' && e.on) learned.did('ult');
    if (e.name === 'flex' && e.how === 'done') learned.did('flex');
    if (e.name === 'peck') learned.did('chicken');
  }

  // ---------------------------------------------------------------- controls
  let lastStrike = false;
  const answer = { move: { x: 0, y: 0 }, look: { dx: 0, dy: 0 }, strike: false, flex: false, presses: [], next: false, tap: null, device: 'keyboard' };
  function poll(dt) {
    const f = input.poll(dt), on = input.enabled();
    if (f.device !== device) {
      device = f.device;
      if (touch !== (device === 'touch')) (touch = !touch), layout();
    }
    answer.move = f.move;
    answer.look = f.look;
    answer.flex = f.down('flex');
    answer.presses = BUTTONS.filter((b) => f.pressed(b));
    answer.next = f.pressed('next');
    answer.tap = f.tap;
    answer.device = device;
    // Fingers strike by themselves, a mouse holds. Both can be changed in the settings.
    const auto = touch ? settings.autoStrike : profile.data.set.autoKeys;
    answer.strike = f.down('strike') || (on && auto && !!session.frame.target);
    lastStrike = f.down('strike');
    for (const b of answer.presses) buttons.answer(b);
    LINES.forEach((line, i) => f.pressed('say' + i) && act('say', { line: line.id }));
    if (f.tap && on && (touch || !input.locked)) {
      const slot = hud.at(f.tap.x, f.tap.y, session.frame.units);
      if (slot != null) lock(slot);
      buttons.close();
    }
    return answer;
  }
  // During a draft the digits pick a card.
  const digits = (e) => {
    if (draft.open && /^Digit[1-4]$/.test(e.code)) draft.key(Number(e.code.at(-1)) - 1);
  };
  window.addEventListener('keydown', digits);

  // ---------------------------------------------------------------- what happens
  const side = (frame, from) => {
    const rig = ctx.parts.fx?.rig, me = frame.me;
    return from && rig ? rig.yaw - Math.atan2(from.x - me.x, from.z - me.z) : 0;
  };
  function onEvent(e, frame) {
    if (screen !== 'play') return;
    const me = frame.me?.slot ?? -1;
    if (e.name === 'deny') {
      buttons.answer(e.what, e.why);
      if (e.why !== 'cooldown' && e.why !== 'busy') sound('warn');
      return moments.deny(DENY[e.why]);
    }
    watched(e, frame);
    if (e.name === 'hit' && (e.by === me || e.to === me)) {
      hud.number(e.to, e.amount, e.to === me ? 'hurt' : e.how === 'back' || e.how === 'ambush' ? 'crit' : e.how === 'heavy' ? 'heavy' : 'hit');
      if (e.to === me && e.amount > 0 && e.how !== 'tick' && !settings.flashes) hud.hurt(side(frame, e.by !== me ? frame.units[e.by] : null), e.amount / 260);
    } else if (e.name === 'heal' && (e.by === me || e.to === me)) hud.number(e.to, e.amount, 'heal');
    if (e.name === 'pop' && e.amount > 0) hud.number(e.to, e.amount, 'pop');
    if (e.name === 'say') hud.say(e.by, e.line);
    if (e.name === 'fill') {
      const u = frame.units[e.to];
      if (u && !u.me) stage.toast(fill(TEXT.call[e.how], { name: u.name }), { icon: e.how === 'bot' ? 'bot' : 'user', ms: 2600 });
    }
    const s = sign(e, frame);
    if (s) hud.sign(s.slot, s.text, s.tone, s.big);
    moments.show(banner(e, frame));
    moments.feed(feed(e, frame));
  }

  const ui = {
    /** The stage of shared/stage.js, but loading and the current screen are ours. */
    stage: Object.create(stage, {
      loading: {
        value(p, label, o) {
          if (p != null && p < 1) return menus.loading(p, label ?? TEXT.opening, o?.tips ?? TEXT.loading);
          if (!loading) return;
          loading = false;
          menus.loading(1, TEXT.opening, TEXT.loading);
          menus.opened();
          refresh();
        },
      },
      screen: { get: () => (loading ? 'loading' : screen) },
    }),
    profile,
    controls: { poll },
    window: () => (screen === 'results' ? resultsWindow() : menus.window()),
    refresh,
    update(frame, dt) {
      if (loading) return;
      if (screen === 'countdown') menus.count((session.net.shared.lobby.startsAt - session.net.hostTime()) / 1000);
      if (screen === 'results') {
        const now = Math.max(0, Math.ceil((session.net.shared.lobby?.endsAt - session.net.hostTime()) / 1000));
        if (now !== left) showResults();
        return;
      }
      if (screen !== 'play' || frame.screen !== 'play') return;
      const before = draft.open;
      draft.update(frame, session.net.hostTime());
      if (draft.open !== before) {
        attr(box, 'data-draft', draft.open);
        if (draft.open) moments.clear(), (wasDraft = true);
      }
      enable();
      hud.update(frame, dt);
      if (frame.me?.on) buttons.update(frame.me, frame.target?.on ? frame.target : null);
      buttons.visible(!!frame.me?.on && !draft.open);
      const m = frame.match;
      moments.count(m.phase === 'ready' && frame.clock < 0 && frame.clock > -3 ? Math.ceil(-frame.clock) : null);
      moments.show(watch(frame));
      teach(frame, dt);
      attr(click, 'data-on', !touch && device === 'keyboard' && !input.locked && !draft.open && !menus.sheet && !!frame.me?.on && !lockless);
      const other = frame.watch && !frame.watch.me && !draft.open ? frame.watch : null;
      attr(spectator, 'data-on', !!other);
      if (other) text(spectator, fill(TEXT.hud.watching, { name: other.name }));
    },
    onEvent,
    viewport(next) {
      if (next?.insets) insets = next.insets;
      stage.viewport(next);
      input.viewport(next);
      layout();
      refresh();
    },
    focus(on) {
      input.focus(on);
      if (!on) profile.flush();
    },
    lookSign: (x, y) => input.lookSign(x, y),
    /** For tests and pictures. */
    debug: { hud, buttons, moments, menus, draft, results, profile, input, get touch() { return touch; } },
    dispose() {
      dead = true;
      profile.flush();
      observer.disconnect();
      window.removeEventListener('keydown', digits);
      for (const part of [buttons, hud, moments, draft, menus, results]) part.dispose();
      click.remove();
      spectator.remove();
      input.dispose();
      stage.dispose();
      html.style.fontSize = '';
    },
  };
  // Browsers that never hand over the mouse: dragging turns the camera, so do not ask for a click.
  let lockless = false;
  input.on('lock', (locked, { refused }) => (lockless = refused && !locked));
  function resultsWindow() {
    const top = view ? view.top / view.h : 0;
    return form === 'wide' ? { x0: 0.02, y0: top + 0.14, x1: 0.5, y1: 0.86 } : form === 'short' ? { x0: 0, y0: top + 0.1, x1: 0.42, y1: 0.92 } : { x0: 0, y0: top + 0.1, x1: 1, y1: 0.36 };
  }
  layout();
  return ui;
}
