// UI. All screens and the HUD on shared/stage.js. SKELETON: flow, clock, stars, names, seasons called out.
// docs/PLAN.md section 7 has the layout, the custom parts (year ring, belly bar, season cards, results album) and all texts.
import { createStage } from '../../../../shared/stage.js';
import { HOUSES } from '../data/rules.js';
import { SEASONS } from '../data/seasons.js';
import { CALLS, HOW, META, TAGLINE, TITLE } from '../strings.js';
import { createControls } from './controls.js';

/**
 * @param {HTMLElement} root
 * @param {{game:any, net:()=>any, client:any, world:import('../world/world.js').World, actors:any, sound:any, lobby:any}} o
 */
export function createUI(root, { game, net, client, world, actors, sound, lobby }) {
  loadFonts();
  const stage = createStage(root, {
    game, title: TITLE, tagline: TAGLINE, skin: 'parchment', art: { background: 'scene' },
    fonts: { display: "Vollkorn, Georgia, serif", body: "Source, system-ui, sans-serif" },
    sound: (name) => sound.ui(name),
  });
  const controls = createControls({ canvas: world.canvas, layer: stage.layer('world'), client }), at = {}, head = {};
  let screen = 'title', seen = -1;
  return {
    stage, controls,
    /** What is on screen: title joining lobby countdown play results */
    get screen() {
      return screen;
    },
    /** Whenever shared facts, players or the connection changed */
    refresh() {
      screen = stage.flow({
        net: net(), def: lobby.def, title: { meta: META, how: HOW },
        results: (r) => ({ ...r, title: r.winner >= 0 ? HOUSES[r.winner].name + ' house wins the year' : 'The village rests', rows: r.rows.map((x) => ({ ...x, score: x.stars, color: HOUSES[x.house]?.color })), columns: [{ key: 'score', label: 'Stars' }] }),
      });
      controls.enabled(screen === 'play' || screen === 'lobby');
    },
    /** Every frame, after the world camera. @param {import('../net/client.js').View} view */
    update(view, dt) {
      controls.update(dt);
      const m = view.match, playing = screen === 'play' && !!m;
      world.camera.shot = playing ? (m.kind === 'season' ? null : m.kind === 'count' ? 'count' : m.kind === 'contest' ? 'contest' : m.kind === 'intro' ? 'intro' : 'feast') : screen === 'title' ? 'title' : screen === 'results' ? 'feast' : 'lobby';
      if (playing && m.seg !== seen) {
        seen = m.seg;
        if (m.kind === 'season') stage.announce(CALLS[SEASONS[m.season].id].text, SEASONS[m.season].hint);
      }
      if (playing) {
        stage.hud.timer(Number.isFinite(view.left) ? view.left : 0);
        stage.hud.score({ list: HOUSES.slice(0, m.houses).map((h, i) => ({ id: h.id, name: h.name, color: h.color, score: view.shared.houses[i].banked + view.shared.houses[i].stake, me: view.me?.info.house === i })) });
      }
      for (const b of view.bodies.values()) {
        actors.head(b, view, head);
        world.project(head.x, head.y, head.z, at);
        if (screen === 'title' || at.behind) stage.hud.remove('body-' + b.id);
        else stage.hud.tag('body-' + b.id, { x: at.x, y: at.y, name: b.info.name, color: HOUSES[b.info.house]?.color, me: b.id === view.myId });
      }
    },
    /** @param {string} name one of EVENTS @param {any} data @param {import('../net/client.js').View} view */
    event(name, data, view) {},
    viewport(v) {
      stage.viewport(v);
      controls.viewport(v);
    },
    focus: (on) => controls.focus(on),
    dispose: () => stage.dispose(),
  };
}

/** Two families, two files each: plain Latin first, then the letters of Šarko, Đoko and Kuči. The text is readable before they arrive. */
function loadFonts() {
  const LATIN = 'U+0000-00FF, U+0131, U+2000-206F, U+20AC, U+2122, U+2212', MORE = 'U+0100-024F, U+1E00-1EFF';
  const add = (family, weight, unicodeRange, file) =>
    file.then((r) => r.arrayBuffer()).then((bytes) => document.fonts.add(new FontFace(family, bytes, { weight, unicodeRange }))).catch(() => {});
  // ONVO wants every path as a plain string.
  add('Vollkorn', '400 900', LATIN, fetch('./assets/fonts/vollkorn.woff2'));
  add('Vollkorn', '400 900', MORE, fetch('./assets/fonts/vollkorn-ext.woff2'));
  add('Source', '200 900', LATIN, fetch('./assets/fonts/source.woff2'));
  add('Source', '200 900', MORE, fetch('./assets/fonts/source-ext.woff2'));
}
