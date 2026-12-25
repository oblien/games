// Menus, HUD, bubbles, captions, hints. Reads the View and net.shared. Owned by the ui package.
// Baseline: the shared stage in paper colours, clock, score, name tags and goal captions.
import { createStage } from '../../../../shared/stage.js';
import { loadTypeface } from '../../../../shared/stage-css.js';
import { KIDS, SIDES } from '../data.js';
import { lobby } from '../net/lobby.js';
import { createControls } from './controls.js';
import { STRINGS } from './strings.js';

/**
 * @param {HTMLElement} root @param {{ game: object, canvas: HTMLCanvasElement, sound: (name: string) => void }} o
 */
export function createUI(root, { game, canvas, sound }) {
  // The frame allows only blob: and data: pictures, so every <img> and CSS picture is fetched first.
  const logo = new Image();
  logo.alt = STRINGS.title;
  fetch('./assets/lettering.webp').then((r) => r.blob()).then((b) => { logo.src = URL.createObjectURL(b); }).catch(() => {});
  loadTypeface({ family: 'Caveat', src: './assets/Hand.ttf' }).catch(() => {}); // handwriting: notebook, hints, scribbles
  const stage = createStage(root, {
    game, title: STRINGS.title, tagline: STRINGS.tagline, skin: 'comic', sound, art: { logo, background: 'scene' },
    fonts: { display: { family: 'Bangers', src: './assets/Bangers.ttf' }, body: { family: 'Barlow', src: './assets/Barlow.ttf' } },
    vars: { '--st-bg': '#fef7dd', '--st-bg2': '#f3e3b0', '--st-scrim': 'rgba(26,49,65,.28)', '--st-accent': '#f9d01e', '--st-on': '#1a3141', '--st-accent2': '#e66442', '--st-panel': '#fef7dd', '--st-panel2': '#f6e9bf', '--st-line': '#1d171c', '--st-ink': '#1a3141', '--st-dim': '#6d6a5a', '--st-hud': '#fef7dd', '--st-hud-ink': '#1a3141', '--st-good': '#2fa79b', '--st-bad': '#e66442' },
  });
  const controls = createControls(canvas, stage.layer('world')), spot = {}, at = {};
  let net = null, screen = 'load';
  const ui = {
    stage, controls,
    attach(n) { net = n; },
    get screen() { return screen; },
    loading(p, label) { stage.loading(p, label, { tips: STRINGS.load }); },
    /** Call it when the network, the roster or shared facts changed. */
    refresh() {
      if (!net || screen === 'load') return;
      const now = stage.flow({
        net, def: lobby.def,
        title: { meta: ['1-8 players', '3 minutes'], how: [{ icon: 'up', title: 'Get it up', text: 'Flick the ball, or ask for a lob.', keys: '[L] Flick  [K] Pass', touch: 'FLICK lifts the ball' }, { icon: 'kick', title: 'Wait for the gold', text: 'Press KICK when the ring closes. Perfect timing is a bicycle kick.', keys: '[Space] Kick', touch: 'KICK in the gold ring' }] },
        results: (r) => ({ ...r, columns: [{ key: 'points', label: 'Points' }, { key: 'style', label: 'Style' }] }),
      });
      screen = now === 'loading' ? 'load' : now;
      controls.input.enabled(screen === 'play');
    },
    ready() { screen = 'title'; stage.loading(null); ui.refresh(); },
    /** @param {import('../contract/view.js').Frame} F */
    update({ V, engine, actors }) {
      if (V.screen !== 'play') return;
      stage.hud.timer(V.clock);
      stage.hud.score({ teams: SIDES.map((s, i) => ({ name: s.name, color: s.color, score: V.score[i], me: i === V.side })) });
      for (const k of V.kids) {
        const p = actors.spot(k.slot, 'crown', spot);
        if (!p) continue;
        engine.screen(p.x, p.y + 0.25, p.z, at);
        stage.hud.tag(k.slot, { x: at.x, y: at.y, name: k.name, color: SIDES[k.side].color, me: k.me, alpha: at.front ? 1 : 0 });
      }
      for (const e of V.events) {
        if (e.name === 'goal') stage.announce(STRINGS.strike[e.k] ?? 'GOAL!', { sub: V.kids.find((k) => k.slot === e.by)?.name + '  +' + e.value, tone: SIDES[e.side].color });
        if (e.name === 'post') stage.toast(STRINGS.post);
      }
      const r = V.ring;
      controls.input.setButton('kick', { glow: !!r?.gold && r.mine, label: r?.mine ? { bicycle: 'BICYCLE', volley: 'VOLLEY', header: 'HEADER', bikebike: 'B.I.K.E.' }[r.kind] : 'KICK', charge: V.me?.st === 'charge' ? V.me.hold : 0 });
      controls.input.setButton('burst', { cooldown: V.me ? V.me.cool * 2 : 0 });
    },
    get insets() { const s = stage.safe; return { top: s.y ?? 0, left: s.x ?? 0, right: Math.max(0, root.clientWidth - (s.x ?? 0) - (s.width ?? root.clientWidth)), bottom: Math.max(0, root.clientHeight - (s.y ?? 0) - (s.height ?? root.clientHeight)) }; },
    viewport(v) { stage.viewport(v); controls.input.viewport(v); },
    focus(active) { controls.input.focus(active); },
    dispose() { controls.input.dispose(); stage.dispose(); },
  };
  return ui;
}
export { KIDS };
