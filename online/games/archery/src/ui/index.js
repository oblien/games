// Everything that is not 3D: menus, HUD, hints, controls, sound, saved progress. Reads the ViewState, sends requests through client.net.act.
//   strings.js texts        logic.js sentence, feed, hints (pure)   hud.js the match on screen     screens.js title, lobby, results
//   input.js controls       sound.js sound and music                profile.js progress, settings  icons.js, damage.js, dom.js drawings
// This file decides which screen is up, loads fonts and connects the parts.
import { createStage } from '../../../../shared/stage.js';
import { CFG } from '../config.js';
import { HEROES } from '../data/heroes.js';
import { createControls } from './input.js';
import { createHud } from './hud.js';
import { createProfile } from './profile.js';
import { h } from './dom.js';
import { createLoading, createScreens } from './screens.js';
import { createSound } from './sound.js';
import { didWin } from './logic.js';
import { EMOTES, HOW, T, say } from './strings.js';

const FONTS = [['Cinzel', 'cinzel', '400 900'], ['Source', 'source', '300 500'], ['Source', 'source-bold', '501 900'], ['ImpactFigures', 'impact', '800']];
/** Fonts come as bytes, like every other file of the package: a font face with an address needs more rights than a sandboxed frame has. */
async function loadFonts() {
  await Promise.all(FONTS.map(async ([family, name, weight]) => {
    try {
      const reply = await fetch('./assets/ui/' + name + '.woff2');
      if (!reply.ok) return;
      document.fonts.add(await new FontFace(family, await reply.arrayBuffer(), { weight, display: 'swap' }).load());
    } catch { /* the page keeps its own serif */ }
  }));
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * @param {HTMLElement} root
 * @param {{game:any, client:ReturnType<import('../net/client.js').createClient>, view:import('../types.js').View}} parts
 * @returns {import('../types.js').UI}
 */
export function createUI(root, { game, client, view }) {
  const { net } = client, still = matchMedia('(prefers-reduced-motion: reduce)').matches, sound = createSound();
  let screen = 'title', solo = '', panel = true, seenPhase = '', worn = '', matchKey = '', state = null, dead = false, failNote = false, boardKey = false, panelAt = 0, tickAt = 0, roadSeen = -1, loadedOnce = false, count = null, played = false;

  const stage = createStage(root, {
    game, title: T.title, tagline: T.tagline, skin: 'glass', art: { background: 'scene' }, sound: sound.ui, auto: true,
    vars: {
      '--st-accent': '#DCB97E', '--st-accent2': '#ffe09a', '--st-on': '#1b1206', '--st-ink': '#f3efe2', '--st-dim': '#c9bda2', '--st-line': 'rgba(220,185,126,.45)', '--st-bg': '#0d2233', '--st-bg2': '#09131E',
      '--st-hud': 'rgba(9,19,30,.87)', '--st-hud-ink': '#f3efe2', '--st-panel': 'rgba(9,19,30,.94)', '--st-panel2': 'rgba(220,185,126,.12)', '--st-r': '4px', '--st-r2': '3px', '--st-rb': '3px', '--st-ra': '3px',
      '--st-display': 'Cinzel, Georgia, "Times New Roman", serif', '--st-body': 'Source, "Segoe UI", system-ui, Roboto, sans-serif', '--st-ds': '.01em', '--st-good': '#8fd66a', '--st-bad': '#ff5d47', '--st-warn': '#ffc93c', '--st-info': '#8ec0ff',
    },
  });
  stage.root.classList.add('ar');
  // The stage shrinks its own HUD layer to the free area. Crosshair and name tags belong to the whole picture, so the match has a layer of its own.
  const field = h('div.ar-field');
  stage.root.insertBefore(field, stage.layer('screens'));
  void loadFonts();
  const profile = createProfile(game, { onChange: () => { wear(); screens?.draw(); }, onFail: () => { if (!failNote) (failNote = true), note(T.noStorage, 'info'); } });
  const settings = profile.settings;
  const controls = createControls(view.canvas, stage.layer('world'), settings);
  const loading = createLoading(stage.layer('top'));
  const act = (name, data) => {
    const reply = net.act(name, data);
    // Refusals written for people are shown, codes such as 'not_ready' are not.
    reply?.catch?.((error) => { if (!dead && /\s/.test(error?.message ?? '')) note(error.message, 'info'), sound.ui('error'); });
    return reply;
  };
  const note = (message, icon) => stage.toast(message, { icon: icon ?? 'info' });

  // ---- actions of the menus ------------------------------------------------------------------------------------------------
  const go = {
    friends() {
      try { game.openRoom?.(); } catch { note('Open the room with the button of ONVO', 'info'); }
    },
    solo() {
      solo = 'match';
      grab();
      act('start');
      refresh();
    },
    options() { (solo = 'lobby'), (panel = true), refresh(); },
    back() { (solo = ''), refresh(); },
    hide() { setPanel(false), grab(); },
  };
  /** Capture the mouse while a click still counts as one. */
  function grab() {
    if (controls.device !== 'keyboard') return;
    controls.enabled(true);
    try { controls.lock(); } catch { /* the first click on the picture does it */ }
  }
  function setPanel(on) {
    panel = on;
    panelAt = performance.now();
    if (screen === 'lobby') sound.ui(on ? 'open' : 'close');
    apply();
  }
  const how = () => stage.howTo(HOW);
  function openSettings() {
    const touch = controls.device === 'touch';
    stage.settings({
      title: T.settings,
      items: [
        { key: 'sensitivity', label: T.set.sensitivity, type: 'range', value: settings.sensitivity, min: 0.3, max: 2.5, step: 0.05, format: (v) => Math.round(v * 100) + '%' },
        ...(touch ? [{ key: 'leftHanded', label: T.set.leftHanded, hint: T.set.leftHint, type: 'toggle', value: settings.leftHanded }] : []),
        { key: 'shake', label: T.set.shake, type: 'toggle', value: settings.shake }, { key: 'hints', label: T.set.hints, hint: T.set.hintsHint, type: 'toggle', value: settings.hints },
      ],
      onChange(key, value) {
        profile.set(key, value);
        useSettings();
      },
    });
  }
  function useSettings() {
    controls.mirror(!!settings.leftHanded);
    stage.root.toggleAttribute('data-left', !!settings.leftHanded);
    view.comfort?.({ shake: settings.shake && !still }); // camera shake lives in the view
    hud.settings();
  }
  /** Tell the host what I wear. Once after joining and after every change. */
  function wear() {
    if (net.phase !== 'live' && net.phase !== 'solo') return void (worn = '');
    const pick = net.shared?.lobby?.seats?.[net.me?.id]?.pick, clothes = profile.wear(pick), key = net.phase + net.me?.id + JSON.stringify(clothes);
    if (key === worn || !net.me) return;
    worn = key;
    act('wear', { ...clothes, road: profile.d.rivals.beaten });
  }

  const screens = createScreens(stage.layer('screens'), { net, profile, act, sound: sound.ui, go, how, settings: openSettings, wear });
  const hud = createHud(field, { client, view, settings, act, sound: sound.ui, onHints: (done) => profile.hintsDone(done), openLobby: () => setPanel(true), still });
  const buttons = hud.buttons;
  for (const name of ['fire', 'roll', 'special', 'ult', 'tip']) controls.attach(buttons[name], name, name === 'fire' ? { hold: true } : {});
  useSettings();

  // ---- which screen ------------------------------------------------------------------------------------------------------------
  function where() {
    if (loading.open) return 'loading';
    const lobby = net.shared?.lobby;
    stage.connection(net);
    if (net.online) solo = '';
    else {
      if (!lobby?.phase) return 'title';
      if (lobby.phase === 'lobby' && solo === 'match' && seenPhase !== 'lobby') solo = '';
      if (lobby.phase === 'lobby' && solo !== 'lobby' && solo !== 'match') return 'title';
      if (lobby.phase === 'lobby' && solo === 'match') return 'countdown';
    }
    if (!lobby?.phase || net.phase === 'joining') return 'joining';
    return lobby.phase === 'results' ? 'results' : lobby.phase === 'play' ? 'play' : lobby.phase;
  }
  function refresh() {
    if (dead) return;
    const before = screen, lobby = net.shared?.lobby;
    screen = where();
    if (lobby?.phase) seenPhase = lobby.phase;
    if (screen !== before) changed(before, lobby);
    wear();
    seatHero(lobby);
    apply();
  }
  let heroSet = '';
  /** The hero I played last time, once per seat. */
  function seatHero(lobby) {
    const id = net.me?.id, seat = lobby?.seats?.[id];
    if (!profile.loaded || !seat || heroSet === id || lobby.phase === 'play') return;
    heroSet = id;
    if (seat.pick !== profile.d.profile.hero) act('pick', { pick: profile.d.profile.hero });
  }
  function changed(before, lobby) {
    if (screen === 'lobby') {
      // Guests drop into the plaza and play at once. The host has a match to choose, so he sees the panel.
      panel = !(net.online && !net.isHost && (before === 'joining' || before === 'title' || before === 'loading'));
      panelAt = performance.now();
    }
    if (screen === 'play') {
      if (before === 'countdown') stage.countdown('GO!');
      played = true;
      if (matchKey !== lobby?.round + '') (matchKey = lobby?.round + ''), profile.begin(), (roadSeen = -1), screens.summary(null);
      hud.reset();
    }
    if (screen === 'results') {
      const r = lobby?.results, id = net.me?.id;
      if (played && r) screens.summary(profile.finish(r, id, { won: didWin(r, id), hero: r.rows?.find((x) => x.id === id)?.hero, road: r.mode === 'road' ? Math.max(roadSeen, state?.status?.road?.i ?? -1) : -1 }));
      played = false;
      if (r && didWin(r, id) && !still) stage.confetti({ count: 90, ms: 2600 });
      if (typeof document !== 'undefined' && document.pointerLockElement) document.exitPointerLock?.();
    }
    if (screen === 'title' || screen === 'lobby') hud.reset();
  }
  /** Put the chosen screen on: menus, controls and the numbers of the countdown. */
  function apply() {
    const menu = screen === 'title' || screen === 'results' || (screen === 'lobby' && panel), free = screen === 'play' || (screen === 'lobby' && !panel) || screen === 'countdown';
    screens.show(menu ? screen : screen === 'countdown' ? 'countdown' : '');
    controls.enabled(free);
    stage.root.dataset.ar = screen + (screen === 'lobby' && !panel ? '-open' : '');
  }
  function numbers() {
    const lobby = net.shared?.lobby, left = screen === 'countdown' && lobby?.phase === 'countdown' ? Math.ceil((lobby.startsAt - net.time()) / 1000 - 0.05) : null;
    const n = left !== null && left > 0 && left <= 3 ? left : null;
    if (n !== count) (count = n), n !== null && stage.countdown(n);
  }
  function chip() {
    const lobby = net.shared?.lobby;
    if (screen !== 'lobby' || panel) return '';
    const people = (net.players ?? []).filter((p) => !p.isBot && p.connected !== false), ready = people.filter((p) => lobby?.seats?.[p.id]?.ready).length;
    return (controls.device === 'touch' ? '' : 'Enter  ') + T.lobby + (net.online ? '  ' + say(T.readyCount, { n: ready, total: people.length }) : '');
  }

  // ---- size ------------------------------------------------------------------------------------------------------------------------
  function layout() {
    const w = root.clientWidth || innerWidth, h = root.clientHeight || innerHeight, form = stage.root.dataset.form, p = form === 'tall' ? clamp(Math.min(w / 390, h / 700), 0.82, 1.7) : form === 'short' ? clamp(h / 390, 0.84, 1.15) : clamp(Math.min(w / 1280, h / 720), 0.78, 2);
    stage.root.style.setProperty('--p', p.toFixed(3) + 'px');
    hud.layout({ w, h }, stage.safe ?? { x: 0, y: 0, width: w, height: h });
  }
  const watcher = new ResizeObserver(() => layout());
  watcher.observe(root);
  layout();
  void profile.load().then(() => { if (!dead) useSettings(), refresh(); });
  if (globalThis.__QA__) Object.assign(window, { __ui: { hud, screens, profile, sound, controls, stage } });

  return {
    stage,
    refresh,
    /** Controls of this frame, for client.frame(). */
    controls(dt) {
      const out = controls.poll(dt);
      if (screen === 'lobby' && controls.menu) setPanel(!panel);
      if (controls.board !== boardKey) (boardKey = controls.board), hud.board(boardKey && screen === 'play');
      const n = controls.number;
      if (n && hud.outNow) n === 1 ? hud.yell('boo') : n === 2 && hud.yell('cheer');
      else if (n && hud.defeated) hud.choose(HEROES[n - 1].id);
      else if (n && n <= EMOTES.length && screen === 'play') act('emote', { k: EMOTES[n - 1] });
      if (hud.outNow && controls.fired) hud.throwTomato();
      return out;
    },
    /** Once per frame, after the view was drawn. */
    update(next, dt) {
      state = next;
      const now = performance.now(), hidden = (screen === 'lobby' && !panel) || screen === 'countdown';
      controls.zoom(next.me?.draw ?? 0);
      for (const e of next.events) {
        if (e.name === 'my:shot') controls.shot();
        if (screen === 'play') profile.note(e, next);
      }
      const road = next.status?.road?.i;
      if (screen === 'play' && next.mode === 'road' && road > roadSeen) roadSeen = road;
      // A guest who has played for a while is asked to get ready.
      if (screen === 'lobby' && !panel && net.online && !net.isHost && now - panelAt > 32000 && !net.shared?.lobby?.seats?.[net.me?.id]?.ready && !(next.holding > 0)) setPanel(true);
      hud.update(next, dt, { screen, device: controls.device, locked: controls.locked, hidden, lobbyLine: chip() });
      sound.update(next, dt, screen === 'play' ? 'play' : hidden ? 'lobby' : screen);
      if (now - tickAt > 200) {
        tickAt = now;
        numbers();
        if (screen === 'results') screens.tick(net.shared?.lobby ?? {});
      }
      if (solo === 'match' && screen === 'countdown' && net.shared?.lobby?.phase === 'lobby' && now - panelAt > 4000) panelAt = now;
    },
    viewport(v) {
      stage.viewport(v);
      controls.viewport(v);
      layout();
    },
    focus: (active) => controls.focus(active),
    look: (x, y) => controls.look(x, y),
    sound: (on) => sound.enabled(on),
    get screen() { return screen; },
    /** Loading bar over everything: 0..1, null removes it. Only for the first load: later maps load behind the scene. */
    loading(part, label) {
      if (part !== null && part !== undefined && loadedOnce) return;
      loading.set(part, label);
      if (part === null || part === undefined) (loadedOnce ||= true), refresh();
      else if (screen !== 'loading') refresh();
    },
    dispose() {
      dead = true;
      watcher.disconnect();
      profile.dispose();
      screens.dispose();
      hud.dispose();
      controls.dispose();
      sound.dispose();
      stage.dispose();
    },
  };
}
export { CFG };
