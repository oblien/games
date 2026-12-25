// Menus, HUD and controls: wires stage.js, our own HUD, the moments of a match and the devices together. Owner: interface.
import { createStage } from '../../../../shared/stage.js';
import { loadTypeface } from '../../../../shared/stage-css.js';
import { COMBOS } from '../data/awards.js';
import { HERO_IDS, heroOf } from '../data/heroes.js';
import { TEAMS } from '../data/modes.js';
import { TEXT, fill } from '../data/strings.js';
import { CHAIN, ULT } from '../data/tuning.js';
import { ACT, LIVE, teamOf } from '../protocol.js';
import { createControls } from './controls.js';
import { css, el, flag, show, svg } from './dom.js';
import { createHud } from './hud.js';
import { createPrompts } from './logic.js';
import { LOGO, posters } from './logo.js';
import { createMoments } from './moments.js';
import { addCombo, addMatch, createStore } from './store.js';

const VARS = {
  '--st-accent': '#f0c266', '--st-accent2': '#4ae8ff', '--st-on': '#1c1204', '--st-bg': '#0a1020', '--st-bg2': '#1b1440', '--st-ink': '#f4f7ff', '--st-dim': 'rgb(214 224 255/.78)',
  '--st-panel': 'rgb(10 16 32/.8)', '--st-panel2': 'rgb(130 160 255/.09)', '--st-line': 'rgb(224 178 90/.32)', '--st-hud': 'rgb(10 16 32/.84)', '--st-hud-ink': '#f4f7ff',
  '--st-good': '#52e39a', '--st-bad': '#ff5a68', '--st-warn': '#ffb648', '--st-info': '#4ae8ff',
  '--st-r': 'calc(10*var(--u))', '--st-r2': 'calc(7*var(--u))', '--st-rb': 'calc(8*var(--u))', '--st-ds': '.01em', '--st-dt': 'uppercase', '--st-dk': '1.16',
};
const PROMPT_AT = { shoot: 'shoot', power: 'shoot', tackle: 'shoot', pass: 'pass', more: 'pass', hop: 'hop', skill: 'skill', ult: 'ult' };
const font = (name) => './assets/ui/font_' + name + '.woff2';

/**
 * @param {HTMLElement} root
 * @param {{game:any, client:ReturnType<typeof import('../net/client.js').createClient>, view:any, sound:any, canvas:HTMLElement}} o
 */
export function createUi(root, { game, client, view, sound, canvas }) {
  const stage = createStage(root, {
    game, title: TEXT.title, tagline: TEXT.tagline, skin: 'glass', vars: VARS, strings: TEXT.stage, sound: sound.ui, art: { background: 'scene', logo: LOGO },
    fonts: { display: { family: 'LF Title', src: font('title') }, body: { family: 'LF Body', src: font('body') } },
  });
  loadTypeface({ family: 'LF Num', src: font('num') }).catch(() => {});
  const store = createStore(game.storage), faces = {}, art = {}, offs = [];
  /** 'loading' 'title' 'joining' 'lobby' 'warmup' 'countdown' 'play' 'results' 'best' (replay of the best goal) */
  let screen = 'loading', loaded = false, warm = false, warmRoom = false, best = false, def = client.lobby.def, backdrop = null, device = '', shownPhase = '', counted = '', tally = { blown: 0, longest: 0 };

  const act = (name, data) => {
    const reply = Promise.resolve(client.act(name, data));
    reply.catch((e) => { if (/\s/.test(e?.message ?? '')) stage.toast(e.message, { icon: 'info', tone: 'warn' }); });
    return reply;
  };
  const hud = createHud({ stage, view, client, faces, art, onEmote: () => stage.root.querySelector('.st-emote-b')?.click(), onSettings: openSettings });
  const moments = createMoments({ stage, client, hud, sound: sound.ui, act, go });
  const controls = createControls({
    stage, view, canvas,
    press: (name, data) => { client.press(name, data); sound.press?.(name, data); },
    on(what, data, more) {
      if (what === 'emote') client.press('emote', { id: data });
      else if (what === 'camera') change('tactic', !store.data.set.tactic);
      else if (what === 'menu') moments.menu(data, more);
      else if (what === 'done') did(data.what, data.data);
      else if (what === 'denied') sound.ui('error');
    },
  });
  stage.emotes({ items: TEXT.emotes.map((e, i) => ({ id: i, label: e.say, icon: e.icon })), onEmote: (id) => client.press('emote', { id }), key: 'KeyT' });

  // ---------------------------------------------------------------------------------------------------- the first minutes
  const tip = { cap: el('kbd.lf-key'), text: el('span'), node: null };
  tip.node = el('div.lf-prompt', { role: 'status', hidden: true }, tip.cap, tip.text, el('i'));
  stage.layer('hud').append(tip.node);
  const facts = { moved: 0, sprinted: 0, shots: 0, held: 0, passes: 0, tackles: 0, hops: 0, skills: 0, ults: 0, bent: 0 };
  let prompts = createPrompts(store.data.seen), tipNow = null, kickedAt = 0, sprintFor = 0;
  function did(what, data) {
    if (what === 'move') facts.moved += data;
    else if (what === 'kick') { facts.shots++; if (data.p > 0.4) facts.held++; kickedAt = performance.now(); }
    else if (what === 'tackle') facts.tackles++; else if (what === 'hop') facts.hops++; else if (what === 'skill') facts.skills++; else if (what === 'ult') facts.ults++;
  }
  function teach(dt, live, playing) {
    const me = live.bodies[live.me], o = live.ball;
    if (!playing || !me || store.data.matches >= 2) { showTip(null); return; }
    const now = performance.now(), rival = o && o.owner >= 0 && teamOf(o.owner) !== me.team ? live.bodies[o.owner] : null, near = (b, d) => !!b && Math.hypot(b.x - me.x, b.z - me.z) < d, bending = now - kickedAt < 900 && o?.last === live.me;
    sprintFor = controls.control.sprint && me.speed > 6 ? sprintFor + dt : 0;
    if (sprintFor > 0.5) facts.sprinted = 1;
    if (bending && o) { const c = controls.control, v = Math.hypot(o.vx, o.vz) || 1; if (Math.abs(c.x * o.vz - c.z * o.vx) / v > 0.6) facts.bent = 1; }
    const id = prompts.step(dt, {
      ...facts, mine: live.situation === 'mine', theirs: live.situation === 'theirs', near: near(rival, 4), charge: o?.charge ?? 0, skillReady: me.cd <= 0.05 && live.situation !== 'theirs', ultReady: me.ult >= ULT.max, bending,
      slideNear: live.situation === 'mine' && live.bodies.some((b) => b && b.team !== me.team && (b.act === ACT.windup || b.act === ACT.slide) && near(b, 5)),
      mate: live.target >= 0 || live.bodies.some((b) => b && b.team === me.team && b !== me && !b.keeper),
    });
    if (prompts.changed) { prompts.changed = false; store.save(); }
    showTip(id, live);
  }
  function showTip(id, live) {
    const mate = id === 'pass' || id === 'more' ? live.bodies[live.target]?.name ?? 'A FRIEND' : '', key = id && id + device + mate;
    if (key === tipNow) return;
    tipNow = key;
    for (const n of Object.values(controls.nodes)) flag(n, 'data-tip', false);
    show(tip.node, !!id);
    if (!id) return;
    const T = TEXT.prompts, at = PROMPT_AT[id], touch = device === 'touch', pad = device === 'gamepad';
    let line = touch ? T[id] : pad && id === 'run' ? T.runPad : T[id + 'Keys'] ?? T[id], cap = touch || !at ? '' : pad ? controls.pads[at] : controls.caps()[at];
    const found = /^\[(\w+)\] (.*)$/.exec(line);
    if (found) { cap = found[1] === 'WASD' && controls.keys === 'classic' ? '↑←↓→' : found[1]; line = found[2]; }
    tip.text.textContent = fill(line, { name: mate.toUpperCase() }); tip.cap.textContent = cap; show(tip.cap, !!cap); flag(tip.cap, 'data-mouse', device === 'keyboard' && at && (cap === 'L' || cap === 'R') ? cap : null);
    const node = at && controls.nodes[at], box = stage.root.getBoundingClientRect(), s = stage.safe;
    if (node) flag(node, 'data-tip', true);
    // On touch the bubble sits right above its button, on the stick side for running, otherwise in the lower middle.
    let x = s.x + s.width / 2, y = s.y + s.height - (stage.root.dataset.form === 'wide' ? 150 * stage.unit : 90);
    if (touch) { if (node) { const r = node.getBoundingClientRect(); x = r.left - box.left + r.width / 2; y = r.top - box.top - 12; } else { x = s.x + s.width * (store.data.set.left ? 0.76 : 0.24); y = s.y + s.height - 190; } }
    const w = tip.node.offsetWidth / 2 + 8, clampX = Math.min(s.x + s.width - w, Math.max(s.x + w, x));
    // The HUD layer starts at the safe corner.
    css(tip.node, 'translate', `${Math.round(clampX - s.x)}px ${Math.round(y - s.y)}px`); css(tip.node, '--tail', Math.round(x - clampX) + 'px'); flag(tip.node, 'data-tail', touch && !!node);
  }

  // ---------------------------------------------------------------------------------------------------- settings and career
  function apply() {
    const s = store.data.set;
    view.options?.({ tactic: s.tactic, reduce: s.reduce }); controls.options({ left: s.left, keys: s.keys });
    sound.audio?.volume?.('music', s.music); sound.audio?.volume?.('sfx', s.sfx); sound.audio?.volume?.('ambience', s.sfx);
    flag(stage.root, 'data-calm', s.reduce); flag(stage.root, 'data-left', s.left);
  }
  function change(key, value) { store.data.set[key] = value; apply(); relayout(); store.save(); }
  function openSettings() {
    const s = store.data.set, T = TEXT.settings, toggle = (key, icon) => ({ key, label: T[key === 'tactic' ? 'camera' : key][0], hint: T[key === 'tactic' ? 'camera' : key][1], type: 'toggle', value: s[key], icon });
    stage.settings({
      title: T.title,
      items: [toggle('tactic', 'eye'), toggle('left', 'hand'), toggle('reduce', 'sparkle'), toggle('coach', 'chat'),
        ...(device === 'touch' ? [] : [{ key: 'keys', label: T.keys[0], type: 'choice', value: s.keys, values: [{ value: 'mouse', label: T.keyValues[0] }, { value: 'classic', label: T.keyValues[1] }] }]),
        { key: 'music', label: T.music, type: 'range', value: s.music, min: 0, max: 1, step: 0.1 }, { key: 'sfx', label: T.sfx, type: 'range', value: s.sfx, min: 0, max: 1, step: 0.1 },
        { key: 'prompts', label: T.prompts[0], hint: T.prompts[1], type: 'toggle', value: store.data.matches < 2, icon: 'star' }],
      onChange(key, value) {
        if (key !== 'prompts') return change(key, value);
        store.data.matches = value ? 0 : 2; store.data.seen = {}; Object.assign(facts, Object.fromEntries(Object.keys(facts).map((k) => [k, 0]))); prompts = createPrompts(store.data.seen); store.save();
      },
    });
  }
  let book = null;
  function openCareer() {
    book?.remove();
    const c = store.data.career, T = TEXT.career, close = () => { sound.ui('close'); book?.remove(); book = null; };
    const cell = (label, value) => el('li', {}, el('b', {}, String(value)), el('small', {}, label));
    book = el('div.lf-book', { role: 'dialog', 'aria-label': T.title, onclick: (e) => { if (e.target === book) close(); } }, el('div.lf-book-in', {},
      el('button.lf-gear.lf-x', { type: 'button', 'aria-label': TEXT.lobby.back, onclick: close }, svg('x')), el('h2', {}, T.title),
      el('ul.lf-stats', {}, cell(T.matches, c.matches), cell(T.wins, c.wins), cell(T.goals, c.goals), cell(T.flux, c.flux), cell(T.assists, c.assists), cell(T.saves, c.saves), cell(T.overloads, c.overloads), cell(T.longest, c.longest + ' m')),
      el('h3', {}, T.combosTitle, el('small', {}, fill(T.found, { n: store.data.combos.length, all: Object.keys(COMBOS).length }))),
      el('ul.lf-combos', {}, ...Object.entries(COMBOS).map(([id, x]) => { const has = store.data.combos.includes(id); return el('li' + (has ? '.has' : ''), {}, svg(has ? 'star' : 'lock'), el('span', {}, el('b', {}, x.name), el('small', {}, has ? x.text : T.unknown))); }))));
    stage.layer('top').append(book);
    book.querySelector('button').focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------------------------------------------- screens
  /** Runs on every change of the screen, also when a button of the stage did it. */
  function onScreen(now) {
    if (now === screen) return;
    const before = screen;
    screen = now; shownPhase = '';
    flag(stage.root, 'data-lf', now);
    const playing = now === 'play' || now === 'warmup' || now === 'best';
    view.show(now === 'title' || now === 'joining' || now === 'loading' ? 'menu' : now === 'results' ? 'podium' : 'match', client.net.shared?.lobby?.results);
    controls.enabled(now === 'play' || now === 'warmup');
    if (now === 'warmup' || (now === 'play' && before !== 'best')) hud.clear();
    if (now === 'results' && before !== 'best') bookResult();
    if (!playing) { showTip(null); stage.hint(null); }
    moments.changed(now); relayout();
    sound.screen?.(now);
  }
  function go(what) {
    sound.ui(what === 'lobby' ? 'close' : 'tap');
    if (what === 'warmup') { warm = true; warmRoom = client.net.online; stage.play(); onScreen('warmup'); }
    else if (what === 'lobby') { warm = false; changed(); }
    else if (what === 'settings') openSettings();
    else if (what === 'career') openCareer();
    else if (what === 'best') { const at = client.net.shared?.lobby?.results?.replay; if (at && client.playBest(at)) { best = true; stage.play(); onScreen('best'); } }
    else if (what === 'replayEnd' && best) { best = false; changed(); }
  }
  /** Goals and passes of the finished match go into my career, once per round. */
  function bookResult() {
    const L = client.net.shared?.lobby, r = L?.results, id = L?.round + ':' + L?.endsAt, row = r?.rows?.find((x) => x.id === client.net.me?.id);
    if (!r || counted === id) return;
    counted = id;
    if (row) { addMatch(store.data, { row, win: teamOf(row.slot) === r.win, tally }); store.save(); }
    tally = { blown: 0, longest: 0 };
  }
  /** Menus. Call whenever shared state, players or the connection changed. */
  function changed() {
    if (!loaded || !client.net) return;
    const net = client.net, L = net.shared?.lobby, phase = L?.phase;
    if (warm && (net.online !== warmRoom || (phase !== 'lobby' && phase !== 'countdown'))) warm = false;
    if (best && phase !== 'results') { best = false; client.replay.stop(); }
    if (warm || best) { stage.connection(net); moments.changed(screen); return; }
    const teams = net.shared?.match?.names, shownDef = teams?.[0] ? { ...def, teams: TEAMS.map((t, i) => ({ ...t, name: teams[i] })) } : def, s = net.shared?.match?.series ?? [0, 0];
    const now = stage.flow({
      net, def: shownDef, onScreen, soloLobby: true,
      title: { meta: TEXT.facts, backdrop, how: TEXT.how.map((c, i) => (i ? c : { ...c, keys: TEXT.controls.keys, touch: TEXT.controls.touch })), extra: [{ icon: 'trophy', label: TEXT.career.open, onClick: openCareer }, { icon: 'gear', label: TEXT.settings.title, onClick: openSettings }] },
      results: (r) => ({
        ...r, subtitle: [r?.subtitle, s[0] + s[1] ? fill(TEXT.lobby.series, { a: s[0], b: s[1] }) : ''].filter(Boolean).join('  '), confetti: !store.data.set.reduce,
        columns: ['points', 'goals', 'assists', ...(stage.root.dataset.form === 'wide' ? ['steals', 'saves'] : []), 'passes'].map((key) => ({ key, label: TEXT.results[key] })),
      }),
    });
    if (now !== screen) onScreen(now); else moments.changed(screen);
  }
  function relayout() { hud.layout(device === 'touch'); moments.relayout(screen); tipNow = ''; }
  const watcher = new ResizeObserver(relayout);
  watcher.observe(stage.root); offs.push(() => watcher.disconnect());

  return {
    stage, controls, hud, store, moments,
    get input() { return controls.input; },
    get screen() { return screen; },
    changed,
    /** The sandbox does not load <img src="./assets/...">, only fetch(). So every picture goes through assets.url(). */
    async load() {
      const url = (path) => view.ctx.assets.url(path).catch(() => undefined), icons = {};
      const [, , ...pictures] = await Promise.all([
        store.load(),
        Promise.all(['kira', 'nova', 'zane'].map((id) => url('ui/poster_' + id + '.jpg'))).then(([kira, nova, zane]) => { backdrop = posters({ kira, nova, zane }); }),
        ...def.picks.map(async (p) => ({ ...p, icon: (icons[p.id] = await url(p.icon)), image: await url(p.image) })),
      ]);
      def = { ...def, picks: pictures };
      for (const id of [...HERO_IDS, 'warden']) if (icons[id] || heroOf(id).ready !== false) faces[id] = icons[id] ?? (await url('ui/face_' + id + '.webp'));
      await Promise.all(['scoreboard', 'player_plate', 'hex_socket', 'ult_medallion'].map(async (n) => { art[n] = await url('ui/hud_' + n + '.webp'); }));
      hud.art(); apply(); prompts = createPrompts(store.data.seen);
    },
    loading(ratio) { stage.loading(Math.min(0.99, ratio), TEXT.loading[Math.min(TEXT.loading.length - 1, Math.floor(ratio * TEXT.loading.length))], { tips: TEXT.tips, backdrop: backdrop ?? 'skin' }); },
    ready() { loaded = true; stage.loading(null); changed(); },
    /** Read the devices. Once per rendered frame, before client.frame(). @returns the control object of net/client.js */
    poll(dt, live) { return controls.poll(dt, live, (screen === 'play' || screen === 'warmup') && LIVE.has(live.phase) && !client.replay.active); },
    frame(dt, f) {
      const live = client.live, over = screen === 'play' || screen === 'warmup' || screen === 'best', playing = over && screen !== 'best' && LIVE.has(live.phase) && !f.replay;
      if (controls.device !== device) { device = controls.device; relayout(); }
      if (best && !client.replay.active) { best = false; changed(); }
      if (warm) { const L = client.net.shared?.lobby; stage.countdown(L?.phase === 'countdown' ? Math.max(1, Math.ceil((L.startsAt - client.net.time()) / 1000)) : null); }
      if (screen === 'play' && live.phase !== shownPhase) {
        if (live.phase === 'intro') { tally = { blown: 0, longest: 0 }; view.show('line'); } else if (shownPhase === 'intro' || shownPhase === '') view.show('match');
        if (live.phase === 'half') moments.changed(screen);
        shownPhase = live.phase;
      }
      hud.frame(dt, f, live, { on: over && live.phase !== 'intro', coach: store.data.set.coach });
      moments.frame(f, live, screen);
      controls.paint(f, playing);
      teach(dt, live, playing);
    },
    event(name, d, info) {
      hud.event(name, d, info);
      if (info.replay) return;
      const me = client.me;
      if (name === 'trap' && d.why === 'pass' && d.from === me && d.plus) facts.passes++;
      if (name === 'overload' && d.hit?.includes(me)) tally.blown++;
      if (name === 'goal' && d.value && d.s === me && !d.own) tally.longest = Math.max(tally.longest, d.dist ?? 0);
      const combo = name === 'combo' ? d.id : name === 'goal' && d.value ? d.combo : null;
      if (combo && d.s === me && addCombo(store.data, combo)) { store.save(); stage.toast(fill(TEXT.career.newCombo, { name: COMBOS[combo].name }), { icon: 'star', tone: 'accent' }); }
    },
    handlers: { viewport: (v) => { stage.viewport(v); controls.viewport(v); view.viewport?.(v); relayout(); }, focus: (on) => controls.focus(on) },
    dispose() { for (const f of offs) f(); controls.dispose(); hud.dispose(); moments.dispose(); book?.remove(); stage.dispose(); },
  };
}
export { CHAIN };
