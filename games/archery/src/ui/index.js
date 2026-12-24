// OWNER: ui role. DOM screens + small HUD widgets (coins, pause/chat buttons, prompt, toast). Contract:
//   createUI(ctx) -> { screens, depth(), clear(), showLoading(frac), showMainMenu(), showResults(payload), openShop(kind),
//                      openSettings(), openPause(where), openCharacter(), openHelp(), prompt(text|null, onTap?), toast(text, sec?),
//                      setCoinsVisible(on) }
//                      + openCoop(), openJoin(), setTeamBar(on)   (co-op screens, team bar and yard panel live in coop.js)
//                      + openCreate(), openRace()   (first-run character creation + the Tailor's free race change: create.js)
// Emits: 'ui:play' {at?:'yard'}, 'ui:results' {action:'town'|'again'}, 'ui:pause' {action:'resume'|'town'|'menu'}, 'ui:yard' {action:'reset'}
// Settings write profile prefs: prefs.volume (0..1), prefs.sensitivity (0.4..2, x look speed), prefs.quality ('high'|'low'),
// prefs.difficulty. Applying volume / sensitivity / quality is wired outside ui (see docs/ARCHITECTURE.md change requests).
// Screens use other modules only through their APIs: ctx.profile, ctx.cosmetics, ctx.chat, ctx.input, TUNE / BOW_STATS.
import { rankPlayers } from "../war/rewards.js";
import { ME, TEAMS, GAME_NAME, CHARS, isTouch, hairNames, hasHairChoice } from '../shared/constants.js';
import { CFG } from '../sim.js';
import { TUNE, applyTuning, currentTuning } from '../war/tuning.js';
import { BOW_STATS } from '../war/bows.js';
import { areModelsReady } from '../shared/characters.js';
import { createScreenStack } from './screens.js';
import { createCharPreview } from './charpreview.js';
import { gpuName } from '../shared/gfx.js';
import { createCreator } from './create.js';
import { viewMode } from '../shared/follow.js';
import { createCoopUI } from './coop.js';
import { createTutorial } from './tutorial.js';

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ordinal = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const REDUCED = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
// Tuning defaults = CFG as the sim module defines it (captured before any saved tuning is applied).
const TUNING_DEFAULTS = currentTuning();
const PREF_DEFAULTS = { volume: 0.8, music: 1, effects: 1, sensitivity: 1, quality: isTouch ? 'low' : 'high', difficulty: 'normal', shake: 1, motion: REDUCED ? 'reduced' : 'full' };

const ICON = {
  coin: '<svg class="ico coin-ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="#f2c14e" stroke="#8a6215" stroke-width="1.5"/><circle cx="10" cy="10" r="5" fill="none" stroke="#b98a24" stroke-width="1.3"/></svg>',
  pause: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><rect x="5" y="4" width="3.4" height="12" rx="1" fill="currentColor"/><rect x="11.6" y="4" width="3.4" height="12" rx="1" fill="currentColor"/></svg>',
  chat: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4.5h14v8.5H9l-4 3.2V13H3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  back: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bow: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 2.5c6 2 8.5 6.5 8.5 7.5S12 15.5 6 17.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M6 2.5v15" stroke="currentColor" stroke-width="1" opacity=".7"/><path d="M3 10h13.5m-2.5-2.2 2.6 2.2-2.6 2.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  people: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="7" cy="6.5" r="2.6" fill="currentColor"/><path d="M2.5 16c.4-3.3 2.2-5 4.5-5s4.1 1.7 4.5 5z" fill="currentColor"/><circle cx="13.6" cy="7.3" r="2.2" fill="currentColor" opacity=".7"/><path d="M12.4 11.3c.4-.2.8-.3 1.2-.3 2 0 3.5 1.5 3.9 4.6h-4" fill="currentColor" opacity=".7"/></svg>',
  target: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="10" r="4.4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="10" r="1.6" fill="currentColor"/></svg>',
  person: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="6.5" r="3.2" fill="currentColor"/><path d="M3.8 17.5c.5-4 3-6.2 6.2-6.2s5.7 2.2 6.2 6.2z" fill="currentColor"/></svg>',
  bot: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="6" width="12" height="9.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="10.6" r="1.3" fill="currentColor"/><circle cx="12" cy="10.6" r="1.3" fill="currentColor"/><path d="M10 6V3.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  link: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 11.5a3.2 3.2 0 0 0 4.5 0l2.6-2.6a3.2 3.2 0 0 0-4.5-4.5l-1 1M11.5 8.5a3.2 3.2 0 0 0-4.5 0l-2.6 2.6a3.2 3.2 0 0 0 4.5 4.5l1-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  copy: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><rect x="6.5" y="6.5" width="10" height="10.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M13.5 4.5V4a1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 4v8A1.5 1.5 0 0 0 5 13.5h.5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
  gear: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="2.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M10 2.5v2.2M10 15.3v2.2M2.5 10h2.2M15.3 10h2.2M4.7 4.7l1.6 1.6M13.7 13.7l1.6 1.6M4.7 15.3l1.6-1.6M13.7 6.3l1.6-1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  book: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 5.2C8.4 4 6 3.6 3 3.8v11.6c3-.2 5.4.2 7 1.4 1.6-1.2 4-1.6 7-1.4V3.8c-3-.2-5.4.2-7 1.4zm0 0v11.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  hood: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5c-3.6 0-6 3-6 7v8h12v-8c0-4-2.4-7-6-7z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M7 10.5c0-1.9 1.3-3.3 3-3.3s3 1.4 3 3.3V13H7z" fill="currentColor" opacity=".55"/></svg>',
  gate: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 17.5V9a6 6 0 0 1 12 0v8.5M2.5 17.5h15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 12.5h5.5m-2.2-2.3 2.3 2.3-2.3 2.3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  tap: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="4" fill="currentColor"/><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".6"/></svg>',
};
const CREST = `<svg class="crest" viewBox="0 0 100 60" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
  <path d="M50 3v54M42 20l8-17 8 17-8-6zM44 44l6 6 6-6M44 50l6 6 6-6M5 19Q50 66 95 19L50 36Z"/>
  <path d="M18 10q32 49 64 0M31 6q19 38 38 0" opacity=".65"/>
  <path d="M50 2l5 14-5-4-5 4zM9 27l30 14-19-4zM91 27L61 41l19-4z" fill="currentColor" stroke="none"/></svg>`;
// Mindytown is the world this game belongs to: the trip lands at the Archery portal (Mindytown reads mb.arrival.from).
const canTravel = () => typeof window.mindblown?.go === 'function';
function goToMindytown() {
  try { document.exitPointerLock?.(); } catch (e) {}
  try { window.mindblown.go('mindytown', {}); } catch (e) { console.warn('trip to Mindytown failed', e); }
}
const coinsHtml = n => `<span class="coins">${ICON.coin}<span class="num">${n}</span></span>`;

// Bow trade-off stats from the gameplay balance table (falls back to the sim defaults, which include tuning).
function bowNumbers(id) {
  const s = BOW_STATS[id] || {};
  return { draw: s.drawFull ?? CFG.DRAW_FULL, damage: s.damage ?? CFG.DMG, head: s.headDamage ?? CFG.HEAD_DMG, move: s.moveSpeedDrawing ?? CFG.DRAW_SPEED };
}
const STATS = [
  { k: 'draw', label: 'Full draw', unit: ' s', fmt: v => v.toFixed(2), bar: v => 1 - (v - 0.10) / 0.40, better: -1, hint: 'Time to full draw' },
  { k: 'damage', label: 'Body shot', unit: '', fmt: v => v.toFixed(0), bar: v => v / 50, better: 1, hint: 'Damage at full draw' },
  { k: 'head', label: 'Headshot', unit: '', fmt: v => v.toFixed(0), bar: v => v / 100, better: 1, hint: 'Head damage at full draw' },
  { k: 'move', label: 'Mobility', unit: ' m/s', fmt: v => v.toFixed(1), bar: v => (v - 2.5) / 3, better: 1, hint: 'Walk speed with the bow drawn' },
];

export function createUI(ctx) {
  const { bus, profile } = ctx;
  const input = ctx.input;
  const screens = createScreenStack(bus, { onUserEmpty: () => { if (playing()) input && input.lockMouse && input.lockMouse(); } });
  // 3D archer stage for the Character, Tailor, race and creation screens (charpreview.js: preview.js + race / skin)
  const preview = createCharPreview(ctx);
  const mode = () => (ctx.getMode ? ctx.getMode() : 'boot');
  const warRunning = () => !!(ctx.war && ctx.war.isRunning && ctx.war.isRunning());
  const playing = () => mode() === 'town' || (mode() === 'war' && warRunning());
  const pref = k => { const p = profile.get().prefs || {}; return p[k] ?? PREF_DEFAULTS[k]; };

  /* ---------- HUD widgets in #ui (only controls take pointer events) ---------- */
  const root = document.getElementById('ui');
  const make = (id, tag, cls) => { let e = document.getElementById(id); if (!e) { e = document.createElement(tag); e.id = id; if (cls) e.className = cls; root.appendChild(e); } return e; };
  const coinbar = make('coinbar', 'div', 'hud-chip');
  coinbar.setAttribute('role', 'status'); coinbar.setAttribute('aria-label', 'Coins');
  const hudR = make('hud-r', 'div', 'hud-group hud-group--r');
  const hudL = make('hud-l', 'div', 'hud-group hud-group--l');
  const pauseBtn = document.createElement('button'); pauseBtn.className = 'hud-btn'; pauseBtn.type = 'button';
  pauseBtn.setAttribute('aria-label', 'Pause'); pauseBtn.innerHTML = ICON.pause; hudR.appendChild(pauseBtn);
  const chatBtn = document.createElement('button'); chatBtn.className = 'hud-btn hud-btn--label'; chatBtn.type = 'button';
  chatBtn.innerHTML = `${ICON.chat}<span>Chat</span>${isTouch ? '' : '<kbd>Enter</kbd>'}`; chatBtn.setAttribute('aria-pressed', 'true');
  hudL.appendChild(chatBtn);
  const promptEl = make('prompt', 'button', 'prompt'); promptEl.type = 'button';
  const toastEl = make('toast', 'div', 'toast'); toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
  for (const e of [coinbar, hudR, hudL, promptEl, toastEl]) e.hidden = true;
  const lesson = make('tutorial', 'aside');
  lesson.hidden = true;
  lesson.innerHTML = `<span role="status"></span><button type="button" aria-label="Skip tutorial">Skip${isTouch ? '' : ' <kbd>K</kbd>'}</button>`;
  const tutorial = createTutorial(ctx, lesson, ME);

  let coinsWanted = false, chatShown = true, chatFocused = false, promptTap = null, promptText = null, toastT = 0;
  const paintCoins = () => { coinbar.innerHTML = coinsHtml(profile.coins()); };
  paintCoins();
  bus.on('profile:coins', e => {
    paintCoins();
    if (e && e.delta > 0 && !REDUCED) { coinbar.classList.remove('bump'); void coinbar.offsetWidth; coinbar.classList.add('bump'); }
  });
  bus.on('chat:focus', e => { chatFocused = !!e.focused; });
  bus.on('mode:change', e => { if (e.to === 'town') { chatShown = true; chatBtn.setAttribute('aria-pressed', 'true'); } });
  const yardChat = show => {
    chatShown = show;
    chatBtn.setAttribute('aria-pressed', String(show));
    ctx.chat?.show(show);
  };
  bus.on('yard:enter', e => { if (e.precision) yardChat(false); });
  bus.on('yard:leave', e => { if (e.precision) yardChat(true); });
  pauseBtn.addEventListener('click', () => { if (playing() && screens.depth() === 0) openPause(mode()); });
  chatBtn.addEventListener('click', () => {
    const chat = ctx.chat; if (!chat) return;
    // Desktop: open the chat line. Touch: show/hide the chat panel (tap its field to type).
    if (!isTouch) { chatShown = true; chat.show(true); chat.focus(); }
    else { chatShown = !chatShown; chat.show(chatShown); }
    chatBtn.setAttribute('aria-pressed', String(chatShown));
  });
  promptEl.addEventListener('click', () => promptTap && promptTap());

  // Read the same tie-breaks as the result screen, only while held.
  const standings = make('standings', 'section', 'standings');
  standings.hidden = true;
  const hideRanks = () => { standings.hidden = true; };
  const ranking = () => {
    const state = ctx.war.getState();
    if (!state) return '';
    return `<table class="board"><thead><tr><th>#</th><th>Archer</th><th>Kills</th><th>Deaths</th></tr></thead>
      <tbody>${rankPlayers(state).map((p,i) => `<tr class="${p.id === ME ? 'me' : ''}"><td>${i+1}</td>
        <td><span class="dot" style="background:${esc(TEAMS[p.team]?.color || p.color)}"></span>${esc(p.name)}</td>
        <td>${p.kills}</td><td>${p.deaths}</td></tr>`).join('')}</tbody></table>`;
  };
  addEventListener('keydown', e => {
    if (e.code !== 'Tab' || e.altKey || e.ctrlKey || chatFocused || screens.depth() || !warRunning()) return;
    e.preventDefault();
    if (e.repeat) return;
    standings.innerHTML = lastHeld = ranking(); standings.hidden = false;
  });
  addEventListener('keyup', e => { if (e.code === 'Tab') hideRanks(); });
  addEventListener('blur', hideRanks);
  bus.on('mode:change', hideRanks);
  let lastHeld = '';
  let lastBoard = '';
  setInterval(() => {
    if (screens.top()?.id === 'standings' && warRunning()) {
      const board = document.querySelector('#panel .board');
      const html = ranking();
      if (board && html !== lastBoard) board.outerHTML = lastBoard = html;
    }
    else lastBoard = '';
    if (standings.hidden) return;
    if (screens.depth() || !warRunning()) hideRanks();
    else { const html = ranking(); if (html !== lastHeld) standings.innerHTML = lastHeld = html; }
  }, 350);

  // HUD visibility follows mode + screen stack (cheap check once per frame; only touches the DOM on change).
  const setHidden = (e, h) => { if (e.hidden !== h) e.hidden = h; };
  function tickHud() {
    const open = screens.depth() > 0, m = mode(), live = playing() && !open;
    if (!standings.hidden && !live) hideRanks();
    if (root.dataset.mode !== m) root.dataset.mode = m;
    setHidden(coinbar, !(coinsWanted && !open));
    setHidden(hudR, !live);
    setHidden(hudL, !(live && m === 'town' && !!ctx.chat));
    setHidden(promptEl, !(promptText && !open));
    coop.tickTeamBar(m === 'war' && warRunning() && !open);
    coop.tickYard(m === 'town' && !open);
    tutorial.tick(live && m === 'war');
  }
  // rAF stops in hidden tabs; a slow timer keeps the HUD honest there (and in the ?test=1 harness). Started at the end.
  // rAF drives it normally; a 250 ms watchdog covers tabs where rAF is paused (hidden / not fronted).
  let hudLast = 0;
  const hudLoop = () => { hudLast = performance.now(); tickHud(); requestAnimationFrame(hudLoop); };
  const startHud = () => { requestAnimationFrame(hudLoop); setInterval(() => { if (performance.now() - hudLast > 300) tickHud(); }, 250); };

  // Losing the pointer lock while playing (Esc, alt-tab) opens the pause menu.
  let wasLocked = false;
  document.addEventListener('pointerlockchange', () => {
    const locked = !!document.pointerLockElement;
    if (wasLocked && !locked && playing() && screens.depth() === 0 && !chatFocused) openPause(mode());
    wasLocked = locked;
  });

  /* ---------- shared bits ---------- */
  const header = (title, { back = true, coins = false, sub = '' } = {}) => `
    <header class="scr-head">
      ${back ? `<button class="icon-btn" data-act="back" aria-label="Back">${ICON.back}</button>` : '<span class="icon-spacer"></span>'}
      <div class="scr-titles"><h2>${esc(title)}</h2>${sub ? `<p class="scr-sub">${sub}</p>` : ''}</div>
      ${coins ? `<div class="coin-chip" aria-label="${profile.coins()} coins">${coinsHtml(profile.coins())}</div>` : '<span class="icon-spacer"></span>'}
    </header>`;
  const wireBack = panel => panel.querySelectorAll('[data-act="back"]').forEach(b => b.onclick = () => screens.pop());

  function controlsHtml() {
    const rows = isTouch
      ? [['Move', 'Left thumb'], ['Look', 'Drag the right side'], ['Shoot', 'Hold FIRE, let go'], ['Dodge', 'DODGE button'], ['Talk / shop', 'Tap the prompt']]
      : [['Move', '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>'], ['Look', 'Mouse'], ['Shoot', 'Hold left click, let go'], ['Dodge', '<kbd>Space</kbd> or right click'], ['Talk / shop', '<kbd>E</kbd>'], ['Chat', '<kbd>Enter</kbd>'], ['Standings', 'Hold <kbd>Tab</kbd>'], ['Pause', '<kbd>Esc</kbd>']];
    return `<dl class="keys">${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  }

  /* ---------- Co-op, team bar, yard panel (coop.js) ---------- */
  const coop = createCoopUI(ctx, { screens, header, wireBack, toast: (t, s) => toast(t, s), esc, ICON, pref, segmented });

  /* ---------- Character creation (first run) + race change (Tailor): create.js ---------- */
  const creator = createCreator(ctx, { screens, preview, header, esc, toast: (t, s) => toast(t, s), ICON });

  function chooseBow(start, { preview: trial = false, selected = profile.get().equipped.bow, label = 'Play' } = {}) {
    const bows = ctx.cosmetics.catalog.bows.filter(b => trial || profile.owns('bows', b.id));
    const eq=profile.get().equipped, stage=ctx.town.stage;
    const overlay=document.getElementById('overlay');
    let drag=null;
    const down=e=>{if(e.target===overlay){drag=e.clientX;overlay.setPointerCapture(e.pointerId);}};
    const move=e=>{if(drag!==null){stage.turn((e.clientX-drag)*.011);drag=e.clientX;}};
    const up=()=>{drag=null;};
    const gestures=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up]];
    const canStyle = hasHairChoice(eq.race, eq.skin);
    let armor = eq.outfit, hair = eq.hair, helmet = eq.helmet;
    const currentLook = () => ({char:eq.character, outfit:armor, race:eq.race, skin:eq.skin, bow:selected, hair, helmet});
    function display(tab) {
      stage.show(currentLook());
      stage.view(tab);
      if(tab==='bow') stage.replay();
    }
    if (!bows.some(b => b.id === selected)) selected = bows[0].id;
    screens.push({
      id: 'loadout', layout: 'stage', escPops: !trial, onClose() {
        stage.hide(); preview.thumbs([]);
        for(const [name,fn] of gestures) overlay.removeEventListener(name,fn);
      },
      render(panel) {
        for(const [name,fn] of gestures) overlay.addEventListener(name,fn);
        panel.innerHTML = header('Equipment', { back: !trial,
          sub: trial ? 'Try any bow and armor in this match' : 'Your collection' }) +
          '<div class="gear-tabs"><button class="btn" data-gear="bows">Bows</button><button class="btn" data-gear="armor">Armor</button>' +
          (canStyle ? '<button class="btn" data-gear="hair">Hair</button>' : '') + '</div>' +
          '<div class="loadout-grid">' + bows.map(b => `<button type="button" data-pick="${b.id}"
            aria-pressed="${selected === b.id}" style="--accent:${b.look.tint}">
            <canvas width="224" height="224" aria-hidden="true"></canvas>
            <strong>${esc(b.name)}</strong><small>${bowNumbers(b.id).draw.toFixed(2)} s draw</small>
          </button>`).join('') + '</div><p class="loadout-note" aria-live="polite"></p>' +
          `<button class="btn primary big loadout-start">${ICON.bow}<span>${esc(label)}</span></button>`;
        wireBack(panel);
        const items = panel.querySelectorAll('[data-pick]');
        function select(id) {
          selected = id; display("bow");
          for (const el of items) el.setAttribute('aria-pressed', String(el.dataset.pick === id));
          panel.querySelector('.loadout-note').textContent = bows.find(b => b.id === id).desc + '  ·  ' + bowNumbers(id).damage + ' body / ' + bowNumbers(id).head + ' head';
        }
        for (const el of items) {
          ctx.cosmetics.renderPreview(el.querySelector('canvas'), {kind:'bows', id:el.dataset.pick});
          el.onclick = () => select(el.dataset.pick);
        }
        select(selected);
        const grid = panel.querySelector('.loadout-grid');
        const note = panel.querySelector('.loadout-note');
        const tabs = panel.querySelectorAll('[data-gear]');
        const sets = ctx.cosmetics.catalog.outfits.filter(o => trial || profile.owns('outfits', o.id));
        function showHair() {
          grid.innerHTML = hairNames(eq.race, eq.skin).map((name,i) => `<button type="button" data-cut="${i}">
            <canvas width="168" height="168" aria-hidden="true"></canvas><strong>${name}</strong></button>`).join('');
          note.innerHTML = '<label class="helmet-choice"><input type="checkbox" data-helmet> Show helmet</label>Drag to rotate';
          const toggle = note.querySelector('[data-helmet]'), cuts = [...grid.querySelectorAll('[data-cut]')];
          function refreshHair() {
            display('hair');
            toggle.checked = helmet;
            cuts.forEach((b,i) => b.setAttribute('aria-pressed', String(i === hair)));
          }
          toggle.onchange = () => { helmet = toggle.checked; refreshHair(); };
          cuts.forEach((b,i) => b.onclick = () => { hair = i; helmet = false; refreshHair(); });
          refreshHair();
          preview.thumbs(cuts.map((b,i) => ({canvas:b.firstElementChild, hairstyle:true, look:{...currentLook(),hair:i,helmet:false}})));
        }
        function showGear(tab) {
          preview.thumbs([]);
          tabs.forEach(b => {
            const active = b.dataset.gear === tab;
            b.classList.toggle('primary', active);
            b.setAttribute('aria-pressed', String(active));
          });
          if (tab === 'hair') return showHair();
          if (tab === 'bows') {
            grid.replaceChildren(...items);
            select(selected);
            return;
          }
          grid.innerHTML = sets.map(o => `<button type="button" data-armor="${o.id}" style="--accent:${o.tint}">
            <canvas width="224" height="224" aria-hidden="true"></canvas><strong>${esc(o.name)}</strong></button>`).join('');
          const choices = grid.querySelectorAll('[data-armor]');
          function wear(id) {
            armor = id; display("clothes");
            choices.forEach(el => el.setAttribute('aria-pressed', String(el.dataset.armor === id)));
            note.textContent = sets.find(o => o.id === armor).name + ' / ' + bows.find(b => b.id === selected).name;
          }
          choices.forEach(el => {
            ctx.cosmetics.renderPreview(el.querySelector('canvas'), { kind: 'outfits', id: el.dataset.armor });
            el.onclick = () => wear(el.dataset.armor);
          });
          wear(armor);
        }
        tabs.forEach(b => b.onclick = () => showGear(b.dataset.gear));
        showGear(trial && new URLSearchParams(location.search).has('outfit') ? 'armor' : 'bows');
        panel.querySelector('.loadout-start').onclick = () => {
          if (hair !== eq.hair || helmet !== eq.helmet) profile.setRace(eq.race,eq.skin,hair,helmet);
          if (trial) profile.grant('outfits', armor);
          if (armor !== profile.get().equipped.outfit) ctx.cosmetics.equip('outfits', armor);
          if (trial) profile.grant('bows', selected);
          if (ctx.cosmetics.equip('bows', selected)) start();
        };
      }
    });
  }

  /* ---------- Main menu ---------- */
  const mainMenu = {
    id: 'menu', layout: 'side',
    render(panel) {
      const p = profile.get(), best = profile.stat ? profile.stat('yardBest') : 0;
      const challenge = ctx.progress?.challengeText();
      panel.innerHTML = `
        <div class="title-block">${CREST}<h1 class="game-title">${esc(GAME_NAME)}</h1>
          <div class="title-rule" aria-hidden="true"></div>
          </div>
        <nav class="menu-stack" aria-label="Main menu">
          <p id="challenge" role="status">${esc(challenge || '')}</p>
          <button class="btn primary big" id="battle">${ICON.bow}<span>Find match</span></button>
          <button class="btn" id="play">${ICON.hood}<span>Enter town</span></button>
          <button class="btn" id="party">${ICON.person}<span>Party &amp; co-op</span></button>
          <div class="menu-row">
            <button class="btn" id="yard" title="Training yard${best ? ' · Best ' + (best|0) : ''}">${ICON.target}<span>Training yard</span></button>
            <button class="btn" id="journey">${ICON.book}<span>Progress</span></button>
          </div>
          <div class="menu-row">
            <button class="btn" id="quick">${ICON.bot}<span>Fight bots</span></button>
            ${ctx.progress ? `<button class="btn" id="leaderboard">${ICON.people}<span>Rankings</span></button>` : ''}
          </div>
          <div class="menu-row">
            <button class="btn" id="char">${ICON.hood}<span>Character</span></button>
            <button class="btn" id="gear">${ICON.bow}<span>Equipment</span></button>
          </div>
          <div class="menu-row">
            <button class="btn" id="settings">${ICON.gear}<span>Settings</span></button>
            <button class="btn" id="help">${ICON.book}<span>Controls</span></button>
          </div>
          ${canTravel() ? `<button class="btn" id="mindytown">${ICON.gate}<span>Go to Mindytown</span></button>` : ''}
        </nav>
        <div class="menu-foot"><span>${esc(p.name)} · Lv. ${profile.stat("level") || 1}</span>${coinsHtml(p.coins)}</div>`;
      panel.querySelector('#battle').onclick = () => bus.emit('ui:arena');
      panel.querySelector('#quick').onclick = () => bus.emit('ui:quick');
      panel.querySelector('#party').onclick = () => coop.openCoop();
      panel.querySelector('#leaderboard')?.addEventListener('click', () => ctx.progress.openBoard());
      panel.querySelector('#play').onclick = () => bus.emit('ui:play', {});
      panel.querySelector('#journey').onclick = () => ctx.progress.openJourney();
      panel.querySelector('#yard').onclick = () => bus.emit('ui:play', {at:'yard'});
      panel.querySelector('#gear').onclick = () => chooseBow(() => screens.pop(), {label:'Equip'});
      panel.querySelector('#char').onclick = openCharacter;
      panel.querySelector('#settings').onclick = openSettings;
      panel.querySelector('#help').onclick = openHelp;
      panel.querySelector('#mindytown')?.addEventListener('click', goToMindytown);
      ctx.progress?.renderToday(panel);
    },
  };

  /* ---------- Controls ---------- */
  function openHelp() {
    screens.push({ id: 'help', escPops: true, render(panel) {
      panel.innerHTML = `${header('Controls')}
        ${controlsHtml()}
        <ul class="rules">
          <li>Hold until the ring turns gold for full damage.</li>
          <li>Place the centre dot on your target. Lead moving targets.</li>
          <li>The aiming ring turns gold at full draw and red when cover blocks the shot.</li>
          <li>Headshots deal extra damage. ${isTouch ? "Tap the diamond" : "Press Q"} when charged for a double-damage shot.</li>
          <li>Walk through the town gate to join the battle. Bots fill any empty places.</li>
          <li>The first solo round lasts ${CFG.INTRO_T} seconds or ${CFG.INTRO_KILLS} kills. Standard arena matches go to ${CFG.KILLS_TO_WIN}.</li>
        </ul>
        <div class="actions"><button class="btn primary" data-act="back2">Got it</button></div>`;
      wireBack(panel); panel.querySelector('[data-act="back2"]').onclick = () => screens.pop();
    } });
  }

  /* ---------- Character select ---------- */
  function openCharacter() {
    screens.push({ id: 'character', escPops: true, layout: 'wide', onClose: () => preview.detach(), render(panel) {
      const p = profile.get(), cur = p.equipped.character, models = areModelsReady();
      panel.innerHTML = `${header('Character')}
        <div class="split">
          <div class="stage"><canvas class="stage-3d" tabindex="0" aria-label="${esc(cur)} preview. Drag or use arrow keys to turn."></canvas>
            <div class="stage-name">${esc(cur)}</div></div>
          <div class="side">
            <div class="char-grid" role="radiogroup" aria-label="Archer">
              ${CHARS.map(c => `<button class="tile${c === cur ? ' sel' : ''}" role="radio" aria-checked="${c === cur}" data-fk="c-${c}" data-c="${c}">${esc(c)}</button>`).join('')}
            </div>
            <div class="actions worn-gear">
              <button class="btn small" data-fk="cape" aria-pressed="${p.stats.level >= 7 && !!p.prefs.cape}" ${p.stats.level >= 7 ? '' : 'disabled'}>${p.stats.level >= 7 ? (p.prefs.cape ? 'Hide cape' : 'Wear cape') : 'Cape · Lv 7'}</button>
              <button class="btn small" data-fk="crown" aria-pressed="${!!p.stats.leagueCrests && !p.prefs.hideCrown}" ${p.stats.leagueCrests ? '' : 'disabled'}>${p.stats.leagueCrests ? (p.prefs.hideCrown ? 'Wear crown' : 'Hide crown') : 'Crown · Gold'}</button>
            </div>
            <p class="note">${models ? 'Outfits are cosmetic.' : 'Models didn’t load, so you’ll appear as a simple archer.'}</p>
            <div class="actions"><button class="btn" data-act="chooseRace">Appearance</button><button class="btn primary" data-act="done">Done</button></div>
          </div>
        </div>`;
      panel.querySelector('[data-act="chooseRace"]').onclick=()=>creator.openRace();
      panel.querySelector('[data-fk="cape"]').onclick = () => { profile.setPref('cape', !p.prefs.cape); screens.refresh(); };
      panel.querySelector('[data-fk="crown"]').onclick = () => { profile.setPref('hideCrown', !p.prefs.hideCrown); screens.refresh(); };
      wireBack(panel); panel.querySelector('[data-act="done"]').onclick = () => screens.pop();
      panel.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { profile.equip('character', b.dataset.c); screens.refresh(); });
      preview.attach(panel.querySelector('.stage-3d'), { char: cur, outfit: p.equipped.outfit, bow: p.equipped.bow, race: p.equipped.race, skin: p.equipped.skin, hair: p.equipped.hair, helmet: p.equipped.helmet });
    } });
  }

  /* ---------- Settings ---------- */
  function slider({ id, label, min, max, step, value, text }) {
    return `<div class="field"><label for="${id}">${label}</label>
      <div class="slider"><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}">
      <output for="${id}" id="${id}-v">${text(value)}</output></div></div>`;
  }
  function segmented(name, label, opts, cur) {
    return `<div class="field"><span class="field-label" id="${name}-l">${label}</span>
      <div class="seg" role="radiogroup" aria-labelledby="${name}-l">${opts.map(([v, t]) =>
        `<button role="radio" aria-checked="${v === cur}" class="${v === cur ? 'sel' : ''}" data-fk="${name}-${v}" data-seg="${name}" data-v="${v}">${t}</button>`).join('')}</div></div>`;
  }
  function openSettings() {
    screens.push({ id: 'settings', layout:'wide', escPops: true, render(panel) {
      const t = currentTuning(), pct = v => Math.round(v * 100) + '%';
      panel.innerHTML = `${header('Settings')}
        <div class="preferences"><section class="group"><h3>Sound</h3>
          ${slider({ id: 'set-vol', label: 'Master volume', min: 0, max: 1, step: 0.05, value: pref('volume'), text: pct }).replace('<input', '<input autofocus')}
          ${slider({ id: 'set-music', label: 'Music', min: 0, max: 1, step: 0.05, value: pref('music'), text: pct })}
          ${slider({ id: 'set-effects', label: 'Effects', min: 0, max: 1, step: 0.05, value: pref('effects'), text: pct })}
        </section>
        <section class="group"><h3>Controls</h3>
          ${slider({ id: 'set-sens', label: 'Look sensitivity', min: 0.4, max: 2, step: 0.05, value: pref('sensitivity'), text: v => (+v).toFixed(2) + '×' })}
          ${segmented('tutorial', 'Next match tutorial', [['skip', 'Off'], ['active', 'On']], pref('tutorial') === 'active' ? 'active' : 'skip')}
        </section>
        <section class="group"><h3>Graphics</h3>
          ${segmented('quality', 'Quality', [['low', 'Low'], ['high', 'High']], pref('quality'))}
          ${/^Intel(?!.*Arc)/.test(gpuName) && /Windows/.test(navigator.userAgent) ? `<p class="note">This browser draws with ${esc(gpuName)}, the built-in chip. If your PC also has a graphics card: Windows Settings › System › Display › Graphics, add this browser, choose High performance, then restart it.</p>` : ''}
          <p class="note">Choose Low for a higher frame rate.</p>
        </section>
        <section class="group"><h3>Comfort</h3>
          ${slider({ id: 'set-shake', label: 'Screen shake', min: 0, max: 1, step: 0.05, value: pref('shake'), text: pct })}
          ${segmented('motion', 'Reduced motion', [['full', 'Off'], ['reduced', 'On']], pref('motion'))}
          <p class="note">Disables shake, recoil effects, sway and slow motion.</p>
        </section>
        </div>${ctx.testMode ? `<details class="group"${screens.top()?.tuneOpen ? ' open' : ''}><summary><h3>Advanced controls</h3></summary>
          ${TUNE.map(x => slider({ id: 'tune-' + x.k, label: x.label, min: x.min, max: x.max, step: x.step, value: t[x.k], text: v => (+v).toFixed(2).replace(/\.?0+$/, '') + x.unit })).join('')}
          <div class="actions"><button class="btn small" data-act="reset" data-fk="reset">Reset to defaults</button></div>
        </details>` : ''}
        <div class="actions"><button class="btn primary" data-act="done">Done</button></div>`;
      wireBack(panel); panel.querySelector('[data-act="done"]').onclick = () => screens.pop();
      const out = (inp, txt) => { const o = panel.querySelector(`#${inp.id}-v`); if (o) o.textContent = txt; };
      for (const [id, key] of [['vol', 'volume'], ['music', 'music'], ['effects', 'effects']]) {
        const vol = panel.querySelector('#set-' + id);
        vol.oninput = () => out(vol, pct(+vol.value));
        vol.onchange = () => profile.setPref(key, +vol.value);
      }
      const shk = panel.querySelector('#set-shake'); shk.oninput = () => out(shk, pct(+shk.value)); shk.onchange = () => profile.setPref('shake', +shk.value);
      const sens = panel.querySelector('#set-sens'); sens.oninput = () => out(sens, (+sens.value).toFixed(2) + '×'); sens.onchange = () => profile.setPref('sensitivity', +sens.value);
      panel.querySelectorAll('[data-seg]').forEach(b => b.onclick = () => { profile.setPref(b.dataset.seg, b.dataset.v); screens.refresh(); });
      if (!ctx.testMode) return;
      const det = panel.querySelector('details'); det.ontoggle = () => { if (screens.top()?.id === 'settings') screens.top().tuneOpen = det.open; };
      TUNE.forEach(x => {
        const inp = panel.querySelector('#tune-' + x.k);
        inp.oninput = () => { applyTuning({ ...currentTuning(), [x.k]: +inp.value }); out(inp, (+inp.value).toFixed(2).replace(/\.?0+$/, '') + x.unit); };
        inp.onchange = () => profile.setTuning(currentTuning());
      });
      panel.querySelector('[data-act="reset"]').onclick = () => { applyTuning(TUNING_DEFAULTS); profile.setTuning(currentTuning()); screens.refresh(); toast('Bow feel reset'); };
    } });
  }

  /* ---------- Pause ---------- */
  function openPause(where) {
    const resume = () => { screens.pop(true); bus.emit('ui:pause', { action: 'resume' }); };
    screens.push({ id: 'pause', keys: { Escape: resume, KeyP: resume }, render(panel) {
      panel.innerHTML = `<h2 class="center-title">${where === "war" && ctx.net?.isOnline() ? "Match in progress" : "Paused"}</h2><div class="title-rule" aria-hidden="true"></div>
        <nav class="menu-stack" aria-label="Pause menu">
          <button class="btn primary big" id="resume">Resume</button>
          ${where === "war" ? '<button class="btn" id="ranks">Match standings</button>' : ""}
          ${where === "town" ? '<button class="btn" id="notices">Today’s challenges</button>' : ""}
          <button class="btn" id="perspective">Camera<span class="btn-note">${viewMode.third?'Third person':'First person'} <kbd>V</kbd></span></button>
          <button class="btn" id="settings">Settings</button>
          <button class="btn" id="help">Controls</button>
          ${where === 'war' ? '<button class="btn" id="town">Leave match</button>' : ''}
          <button class="btn" id="menu">Main menu</button>
          ${canTravel() ? '<button class="btn" id="mindytown">Go to Mindytown</button>' : ''}
        </nav>
        ${where === 'war' ? '<p class="note center">Leaving ends the match with no coins.</p>' : ''}`;
      panel.querySelector('#ranks')?.addEventListener('click', () => screens.push({
        id: 'standings', escPops: true, render(el) {
          el.innerHTML = header('Match standings') + ranking();
          wireBack(el);
        }
      }));
      panel.querySelector('#resume').onclick = resume;
      panel.querySelector('#notices')?.addEventListener('click', () => ctx.progress.openNotice());
      panel.querySelector('#perspective').onclick=()=>{viewMode.third=!viewMode.third;screens.refresh();};
      panel.querySelector('#settings').onclick = openSettings;
      panel.querySelector('#help').onclick = openHelp;
      const t = panel.querySelector('#town'); if (t) t.onclick = () => bus.emit('ui:pause', { action: 'town' });
      panel.querySelector('#menu').onclick = () => bus.emit('ui:pause', { action: 'menu' });
      panel.querySelector('#mindytown')?.addEventListener('click', goToMindytown);
    } });
  }

  /* ---------- Results ---------- */
  function showResults(r) {
    screens.clear();
    const rows = r.rows || [], me = rows.find(p => p.me) || {}, w = r.rewards || { total: 0, kills: 0, killCoins: 0, placeCoins: 0, place: me.place };
    const team = r.mode === 'team' || (r.teams && r.teams.length);
    const online = r.online ?? coop.isOnlineMatch();
    const again = () => bus.emit('ui:results', { action: 'again' });
    const town = () => { bus.emit('ui:results', { action: 'town' }); input && input.lockMouse && input.lockMouse(); };
    screens.push({
      id: 'results', layout: 'wide', keys: online && team ? {} : { KeyR: again },
      render(panel) {
        const place = w.place || me.place || rows.length;
        const outcome = ctx.progress?.currentResult?.();
        const earned = w.total + (outcome?.bonusCoins || 0);
        panel.innerHTML = team ? `${coop.teamResultsHtml(r, w, coinsHtml, ordinal)}
          <div class="actions">
            ${online ? '' : `<button class="btn primary big" id="again">Play again${isTouch ? '' : ' <kbd>R</kbd>'}</button>`}
            <button class="btn ${online ? 'primary' : ''} big" id="town">Back to town</button>
          </div>` : `
          <div class="result-head ${r.won ? 'won' : ''}">
            <p class="eyebrow">${r.won ? 'Victory' : outcome?.intro ? 'First battle complete' : 'Defeat'}</p>
            <h2 class="result-title">${ordinal(place)} <span>of ${rows.length}</span></h2>
          </div>
          <div class="result-grid">
            <div class="stats3">
              <div class="stat"><span class="stat-n" data-tick="${me.kills ?? w.kills ?? 0}">${REDUCED ? me.kills ?? w.kills ?? 0 : 0}</span><span class="stat-l">Kills</span></div>
              <div class="stat"><span class="stat-n" data-tick="${me.deaths ?? 0}">${REDUCED ? me.deaths ?? 0 : 0}</span><span class="stat-l">Deaths</span></div>
              <div class="stat stat--gold"><span class="stat-n">+<span id="earned">${REDUCED ? w.total : 0}</span></span><span class="stat-l">Coins earned</span></div>
            </div>
            <div class="parch">
              <table class="board"><caption class="sr">Scoreboard</caption>
                <thead><tr><th scope="col">#</th><th scope="col">Archer</th><th scope="col" class="n">Kills</th><th scope="col" class="n">Deaths</th></tr></thead>
                <tbody>${rows.map((p, i) => `<tr class="${p.me ? 'me' : ''}${i === 0 && p.kills > 0 ? ' mvp' : ''}" style="--i:${i}"><td>${p.place}</td><td><span class="dot" style="background:${esc(p.color)}"></span>${esc(p.name)}${p.me ? ' <span class="you">you</span>' : p.bot ? ' <span class="bot-tag">bot</span>' : ''}${i === 0 && p.kills > 0 ? ' <span class="mvp-badge">MVP</span>' : ''}</td><td class="n">${p.kills}</td><td class="n">${p.deaths}</td></tr>`).join('')}</tbody>
              </table>
              <p class="breakdown">${w.kills} kill${w.kills === 1 ? '' : 's'} × 10 = ${w.killCoins} · ${ordinal(place)} place = ${w.placeCoins} · you have ${coinsHtml(r.coins ?? profile.coins())}</p>
            </div>
          </div>
          <div class="actions">
            <button class="btn primary big" id="again">Play again${isTouch ? '' : ' <kbd>R</kbd>'}</button>
            <button class="btn big" id="town">Back to town</button>
          </div>`;
        panel.querySelector('#town').onclick = town;
        const ag = panel.querySelector('#again'); if (ag) ag.onclick = again;
        if (outcome?.after) {
          if (outcome.trial) {
            const label = panel.querySelector('.result-head .eyebrow');
            label.textContent += ' · ' + outcome.trial.name + ' trial';
          }
          panel.classList.add('jr-results');
          const details = document.createElement('section');
          details.className = 'jr-board';
          const summary = document.createElement('button');
          summary.className = 'jr-disclose';
          summary.setAttribute('aria-expanded', 'false');
          summary.setAttribute('aria-controls', 'jr-standings');
          summary.onclick = () => summary.setAttribute('aria-expanded', String(summary.getAttribute('aria-expanded') === 'false'));
          summary.textContent = team ? 'Team standings' : 'Match standings';
          const table = panel.querySelector(team ? '.team-boards' : '.result-grid > .parch');
          table.id = 'jr-standings';
          const stats = panel.querySelector('.stats3'), breakdown = panel.querySelector('.breakdown');
          const notes = [
            'Kills +' + w.killCoins, (team ? 'Team +' : 'Placement +') + w.placeCoins,
            outcome.introCoins ? 'First battle +' + outcome.introCoins : '',
            outcome.dailyCoins ? 'Daily bonus +' + outcome.dailyCoins : ''
          ];
          breakdown.textContent = notes.filter(Boolean).join('  ·  ');
          if (outcome.challenge || outcome.streak > 1) {
            const banner = document.createElement('strong');
            banner.textContent = [outcome.challenge, outcome.streak > 1 ? outcome.streak + ' wins in a row' : ''].filter(Boolean).join('  ·  ');
            breakdown.append(banner);
          }
          panel.querySelector('.result-head').after(stats, breakdown, details);
          details.append(summary, table);
          panel.querySelector('.result-grid')?.remove();
        }
        if (ctx.progress) {
          const slot = document.createElement('div');
          slot.id = 'progress-results';
          panel.insertBefore(slot, panel.querySelector(':scope > .actions'));
          ctx.progress.renderResults(slot);
        }
        resultsJuice(panel, r);
        const n = panel.querySelector('#earned');
        if (!REDUCED && pref('motion') !== 'reduced' && earned > 0) {
          const t0 = performance.now(), D = 700;
          const step = now => { const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3); if (!n.isConnected) return; n.textContent = Math.round(earned * e); if (k < 1) requestAnimationFrame(step); };
          requestAnimationFrame(step);
        } else n.textContent = earned;
      },
    });
  }

  // Results moment: stat counters tick up one after another; a win rains confetti over the panel (CSS, no canvas).
  function resultsJuice(panel, r) {
    const motionOff = REDUCED || pref('motion') === 'reduced';
    const ticks = [...panel.querySelectorAll('[data-tick]')];
    ticks.forEach((el, i) => {
      const to = +el.dataset.tick || 0;
      if (motionOff || !to) { el.textContent = to; return; }
      const t0 = performance.now() + 250 + i * 220, D = 260 + 40 * Math.min(10, to);
      const step = now => { if (!el.isConnected) return; const k = Math.max(0, Math.min(1, (now - t0) / D)); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); else el.classList.add('ticked'); };
      requestAnimationFrame(step);
    });
    if (r.won && !motionOff) {
      const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
      const cols = ['#ffd23f', '#fff1b8', '#f4a63a', '#8ec0ff', '#ff9a86'];
      box.innerHTML = Array.from({ length: 28 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${cols[i % cols.length]};animation-delay:${(i % 7) * 0.12}s;animation-duration:${1.8 + (i % 5) * 0.3}s;--dx:${((i * 53) % 80) - 40}px"></i>`).join('');
      panel.appendChild(box);
    }
  }

  /* ---------- Shops (Bowyer = bows, Tailor = outfits) ---------- */
  const SHOP = {
    bows: { title: 'Bowyer', line: 'Compare each bow with yours.' },
    outfits: { title: 'Tailor', line: 'Unlock new armor as you level up.' },
  };
  function openShop(kind, selected) {
    const cos = ctx.cosmetics; if (!cos) return;
    const S = SHOP[kind] || { title: 'Shop', line: '' };
    let sel = (cos.list(kind).find(i => i.id === selected) || cos.list(kind).find(i => i.equipped) || cos.list(kind)[0] || {}).id;
    screens.push({ id: 'shop:' + kind, escPops: true, layout: 'wide', onClose: () => preview.detach(), render(panel) {
      const items = cos.list(kind);
      if (kind === 'bows') items.sort((a,b) => a.price - b.price);
      const it = items.find(i => i.id === sel) || items[0], coins = profile.coins(), p = profile.get();
      if (!it) { panel.innerHTML = `${header(S.title)}<p class="note">Nothing for sale yet. Come back later.</p>`; wireBack(panel); return; }
      const eqItem = items.find(i => i.equipped) || it;
      const short = Math.max(0, it.price - coins);
      const tracked = kind === 'bows' && ctx.progress?.snapshot().bow?.id === it.id;
      const goal = kind === 'bows' && !it.owned ? `<button class="btn${short && !tracked ? ' primary' : ''}" data-act="track" data-fk="track" ${tracked ? 'disabled' : ''}>${tracked ? 'Tracked' : 'Set goal'}</button>` : '';
      const rarity = { hunting:'Common', recurve:'Rare', long:'Rare', heavy:'Epic', wild:'Epic', frost:'Epic', storm:'Legendary', void:'Mythic' };
      let action;
      if (it.equipped) action = `<button class="btn big" disabled data-fk="act">Equipped</button>`;
      else if (it.owned) action = `<button class="btn primary big" data-act="equip" data-fk="act">Equip</button>`;
      else if (it.level) action = `<button class="btn big" disabled>Unlock at level ${it.level}</button>`;
      else if (short) action = `<span class="shortfall">${coinsHtml(short)} to go</span>`;
      else action = `<button class="btn primary big" data-act="buy" data-fk="act">Buy for ${coinsHtml(it.price)}</button>`;
      const statsHtml = kind === 'bows' ? (() => {
        const a = bowNumbers(it.id), b = bowNumbers(eqItem.id);
        return `<ul class="statbars" aria-label="Bow stats">${STATS.map(s => {
          const v = a[s.k], d = v - b[s.k], frac = Math.max(0.04, Math.min(1, s.bar(v)));
          const good = d * s.better > 1e-6, bad = d * s.better < -1e-6;
          const delta = it.id === eqItem.id || (!good && !bad) ? '' : `<span class="delta ${good ? 'up' : 'down'}">${good ? '▲' : '▼'} ${d > 0 ? '+' : '−'}${s.fmt(Math.abs(d))}</span>`;
          return `<li><span class="stat-name" tabindex="0" data-tip="${s.hint}">${s.label}</span>
            <span class="bar" aria-hidden="true"><i style="width:${(frac * 100).toFixed(0)}%"></i>${it.id !== eqItem.id ? `<b style="left:${(Math.max(0.04, Math.min(1, s.bar(b[s.k]))) * 100).toFixed(0)}%"></b>` : ''}</span>
            <span class="stat-val">${s.fmt(v)}${s.unit}${delta}</span></li>`;
        }).join('')}</ul>${it.id !== eqItem.id ? `<p class="note">Compared with ${esc(eqItem.name)}</p>` : ''}`;
      })() : '';
      panel.innerHTML = `${header(S.title, { coins: true, sub: esc(S.line) })}
        <div class="split">
          <div class="col">
          <div class="stage">
            <canvas class="stage-3d" tabindex="0" aria-label="${esc(it.name)} on your archer. Drag or use arrow keys to turn."></canvas>
            <div class="stage-name">${kind === 'bows' ? `<span class="rarity r-${rarity[it.id]}">${rarity[it.id]}</span>` : ''}${esc(it.name)}</div>
          </div>
            <div class="detail">
              <p class="desc">${esc(it.desc || (kind === 'outfits' ? 'Cosmetic armor. Your movement and defense stay the same.' : ''))}</p>
              ${statsHtml}
              <div class="actions">${action}${goal}${kind === 'outfits' ? `<button class="btn" data-act="race" data-fk="race">${ICON.person}<span>Change race</span></button>` : ''}</div>
            </div>
          </div>
          <div class="side">
            <ul class="shop-list" role="listbox" aria-label="${S.title} items">
              ${items.map(i => `<li role="none"><button class="shop-item${i.id === it.id ? ' sel' : ''}" role="option" aria-selected="${i.id === it.id}" data-fk="i-${i.id}" data-id="${i.id}">
                <canvas width="96" height="96" data-prev="${i.id}" aria-hidden="true"></canvas>
                <span class="si-name">${esc(i.name)}</span>
                <span class="si-state">${i.equipped ? '<span class="badge on">Equipped</span>' : i.owned ? '<span class="badge">Owned</span>' : i.level ? `Lv. ${i.level}` : coinsHtml(i.price)}</span>
              </button></li>`).join('')}
            </ul>
          </div>
        </div>`;
      wireBack(panel);
      panel.querySelectorAll('canvas[data-prev]').forEach(c => cos.renderPreview(c, { kind, id: c.dataset.prev }));
      const c3 = panel.querySelector('.stage-3d');
      if (c3) preview.attach(c3, { shop: true, char: p.equipped.character, outfit: kind==='outfits' ? it.id : p.equipped.outfit, bow: kind==='bows' ? it.id : p.equipped.bow, ultimate:kind==='bows', race: p.equipped.race, skin: p.equipped.skin, hair: p.equipped.hair, helmet: p.equipped.helmet });
      const raceBtn = panel.querySelector('[data-act="race"]'); if (raceBtn) raceBtn.onclick = () => creator.openRace();
      // A display can open an item beyond the first row of the mobile strip.
      const list=panel.querySelector('.shop-list'), active=list.querySelector('.sel');
      if(active && list.scrollWidth>list.clientWidth){
        const a=active.getBoundingClientRect(), l=list.getBoundingClientRect();
        list.scrollLeft+=a.left-l.left+(a.width-l.width)/2;
      }
      panel.querySelectorAll('.shop-item').forEach(b => b.onclick = () => { sel = b.dataset.id; screens.refresh(); });
      panel.querySelector('[data-act="track"]')?.addEventListener('click', () => {
        if (ctx.progress.setGoal(it.id)) { toast('Saving for ' + it.name); screens.refresh(); }
      });
      if (active && list.scrollHeight > list.clientHeight) {
        const a = active.getBoundingClientRect(), l = list.getBoundingClientRect();
        if (a.top < l.top || a.bottom > l.bottom) list.scrollTop += a.top - l.top + (a.height - l.height) / 2;
      }
      const buyBtn = panel.querySelector('[data-act="buy"]');
      if (buyBtn) buyBtn.onclick = () => {
        const res = cos.buy(kind, it.id);
        if (res.ok) { cos.equip(kind, it.id); toast(`${it.name} bought and equipped`); }
        else toast(res.reason === 'coins' ? 'Not enough coins' : res.reason === 'owned' ? 'You already own this' : 'Can’t buy that right now');
        screens.refresh();
      };
      const eqBtn = panel.querySelector('[data-act="equip"]');
      if (eqBtn) eqBtn.onclick = () => { if (cos.equip(kind, it.id)) toast(`${it.name} equipped`); screens.refresh(); };
    } });
  }

  /* ---------- Loading ---------- */
  function showLoading(frac) {
    window.__boot?.set('archers', frac); // the loading screen is ui/boot.js: it is up before this module exists
  }

  /* ---------- Small widgets ---------- */
  function prompt(text, onTap) {
    // Town passes the action ("Talk to the Bowyer"); the ui adds the key / tap hint. Older text ending in "press E" is trimmed.
    const t = text ? String(text).replace(/\s*[—–-]\s*press e\s*$/i, '') : null;
    promptText = t; promptTap = onTap || null;
    // A prompt without onTap is information only (e.g. the notice board): no key / tap hint.
    const hint = !onTap ? '' : isTouch ? `<span class="tap">${ICON.tap}Tap</span>` : '<kbd>E</kbd>';
    if (t) promptEl.innerHTML = `${hint}<span>${esc(t)}</span>`;
    promptEl.setAttribute('aria-label', t ? `${t}${isTouch || !onTap ? '' : ' (E)'}` : '');
    setHidden(promptEl, !(t && screens.depth() === 0));
  }
  function toast(text, sec = 2) {
    if (!text) { clearTimeout(toastT); toastEl.hidden = true; return; }
    toastEl.textContent = text; toastEl.hidden = false; toastEl.classList.remove('show'); void toastEl.offsetWidth; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; toastEl.classList.remove('show'); }, sec * 1000);
  }

  startHud();
  return {
    screens,
    hasTutorial: tutorial.enabled,
    depth: () => screens.depth(),
    showLoading,
    showMainMenu() { screens.clear(); screens.push(mainMenu); },
    chooseBow, showResults, openShop, openSettings, openPause, openCharacter, openHelp,
    openCreate: () => creator.openCreate(), openRace: race => creator.openRace(race),
    openCoop: () => coop.openCoop(), openJoin: () => coop.openJoin(), setTeamBar: on => coop.setTeamBar(on),
    clear: () => screens.clear(),
    prompt, toast,
    setCoinsVisible(on) { coinsWanted = !!on; setHidden(coinbar, !(coinsWanted && screens.depth() === 0)); },
  };
}
