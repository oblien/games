// Pictures of the interface: painted icons and portraits from the atlases, drawn shapes for teams, marks, hats and the wordmark.
import { icon as stageIcon, ICONS as STAGE } from '../../../../shared/stage.js';
import { CLASS_IDS } from '../data/classes.js';
import { MARKS } from '../data/marks.js';
import { TITLE } from '../data/strings.js';
import { h } from './dom.js';
import { COLUMNS, ICONS, ROWS } from './icons.js';

/** The opening of the painted gate, in shares of gate.webp and gate-frame.webp. art/tools/ui.mjs cuts it. */
export const GATE = { x0: 377 / 1280, x1: 903 / 1280, y0: 0, y1: 441 / 720, grille: { x: 366 / 1280, w: 554 / 1280, h: 476.5 / 720 } };

// ---------------------------------------------------------------- atlases
/** background-position of an icon by file name */
export function iconAt(name) {
  const cell = ICONS[name] ?? 0;
  return ((cell % COLUMNS) / (COLUMNS - 1)) * 100 + '% ' + (Math.floor(cell / COLUMNS) / (ROWS - 1)) * 100 + '%';
}
export const faceAt = (cls) => (Math.max(0, CLASS_IDS.indexOf(cls)) / (CLASS_IDS.length - 1)) * 100 + '% 0';
export const icon = (name, cls = '') => h('i', { class: 'ic ' + cls, style: { 'background-position': iconAt(name) }, 'aria-hidden': 'true' });
export const face = (cls, extra = '') => h('i', { class: 'fc ' + extra, style: { 'background-position': faceAt(cls) }, 'aria-hidden': 'true' });

// ---------------------------------------------------------------- drawn shapes
const svg = (body, box = '0 0 24 24') => '<svg viewBox="' + box + '" aria-hidden="true" focusable="false">' + body + '</svg>';
const DARK = 'stroke="#140a05" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
/** Team shapes: triangle for Tusk Clan, circle for Lion Watch, square for everybody else. */
export const SHAPES = {
  triangle: svg('<path d="M12 3.2 21.6 20H2.4Z" fill="var(--c)" stroke="#140a05" stroke-width="2" stroke-linejoin="round"/>'),
  circle: svg('<circle cx="12" cy="12" r="8.8" fill="var(--c)" stroke="#140a05" stroke-width="2"/>'),
  square: svg('<rect x="3.6" y="3.6" width="16.8" height="16.8" rx="3" fill="var(--c)" stroke="#140a05" stroke-width="2"/>'),
};
const c = (id) => MARKS[id].color;
/** The five marks, big and readable from far away. */
export const MARK_ART = {
  cracked: svg(`<path d="M24 4 41 10v13c0 11-7 18-17 22C14 41 7 34 7 23V10Z" fill="${c('cracked')}" ${DARK}/><path d="M24 4 41 10v13c0 11-7 18-17 22l-3-13 7-6-9-6 6-7Z" fill="#c9480f"/><path d="m25 4-6 9 9 6-7 7 4 18" fill="none" stroke="#140a05" stroke-width="3.4" stroke-linejoin="bevel"/><path d="M12 13.5 20 10" stroke="#fff" stroke-opacity=".75" stroke-width="2.4" stroke-linecap="round"/>`, '0 0 48 48'),
  charged: svg(`<path d="M28 3 9 27h11l-4 18 23-26H27Z" fill="${c('charged')}" ${DARK}/><path d="M28 3 9 27h11L25 10Z" fill="#c9fff6"/>`, '0 0 48 48'),
  venom: svg(`<path d="M24 3c7 11 14 17 14 27a14 14 0 0 1-28 0C10 20 17 14 24 3Z" fill="${c('venom')}" ${DARK}/><path d="M16 27c0-5 3-9 6-13" stroke="#eaffc9" stroke-width="3.2" stroke-linecap="round" fill="none"/><circle cx="29" cy="33" r="3" fill="#4d8f1f"/><circle cx="22" cy="37" r="2" fill="#4d8f1f"/>`, '0 0 48 48'),
  frozen: svg(`<path d="M24 3 35 15 30 45H18L13 15Z" fill="${c('frozen')}" ${DARK}/><path d="m24 3-5 13 5 29 5-29Z" fill="#dff6ff"/><path d="M13 15h22" stroke="#140a05" stroke-opacity=".45" stroke-width="1.6"/><path d="M9 24 4 34l6 8 3-6ZM39 24l5 10-6 8-3-6Z" fill="${c('frozen')}" ${DARK}/>`, '0 0 48 48'),
  judged: svg(`<g ${DARK} fill="${c('judged')}"><path d="m24 2 4 8h-8ZM24 46l4-8h-8ZM2 24l8-4v8ZM46 24l-8-4v8ZM8.5 8.500l8.5 3-5.5 5.500ZM39.5 39.500l-8.5-3 5.5-5.500ZM39.5 8.500l-3 8.5-5.5-5.500ZM8.5 39.500l3-8.5 5.5 5.500Z"/></g><circle cx="24" cy="24" r="10.5" fill="${c('judged')}" ${DARK}/><circle cx="21" cy="21" r="4" fill="#fff3c9"/>`, '0 0 48 48'),
};
const CHICKEN = '<path d="M9.2 5.800c-.5-1.9.9-3.2 2-2.7.3-1.3 2-1.5 2.6-.2 1.2-.6 2.6.6 2 2.2 1.7 1.1 2.6 2.9 2.7 4.900l2.9 1.700c.5.3.4 1-.1 1.200l-2.7.9c-.1 1-.5 1.9-1 2.7.4 1.5.9 3 1.7 4.700H4.900c1.8-3 1.5-5.6 1.3-8.4-.2-2.9.4-5.6 3-7Z"/><circle cx="14.3" cy="9.3" r="1.35" fill="#140a05"/>';
const GLYPHS = {
  chicken: svg('<g fill="currentColor">' + CHICKEN + '</g>'),
  peck: svg('<g fill="currentColor" transform="rotate(38 12 12)">' + CHICKEN + '</g><path d="M17.5 21.500h5M19 18.200l3.5-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
  egg: svg('<path d="M12 2.600c4.2 0 7.6 6 7.6 11.100a7.6 7.6 0 0 1-15.2 0C4.4 8.6 7.8 2.6 12 2.600Z" fill="currentColor"/><path d="M8.3 12.500c.2-2.2 1.1-4.2 2.3-5.6" stroke="#fff" stroke-width="1.7" stroke-linecap="round" fill="none"/>'),
  wing: svg('<path d="M2.5 6.500c7-3.5 14.5-2.5 19 1.5-1.5.6-2.7.7-3.8.6 1 .9 1.9 1.3 3 1.5-1.7 1.2-3.3 1.5-4.9 1.3.7.8 1.4 1.3 2.3 1.6-2 1.2-3.9 1.2-5.6.7.4.7 1 1.2 1.7 1.600C8.7 17.5 3.5 13.5 2.5 6.500Z" fill="currentColor"/><path d="M4 19h5M11 21h5" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".7"/>'),
  bawk: svg('<g fill="currentColor" transform="translate(-3.5 2) scale(.86)">' + CHICKEN + '</g><path d="M18.5 7.500c1.7 2.4 1.7 5.6 0 8M21.3 5.300c2.8 3.7 2.8 8.7 0 12.4" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>'),
  hush: svg('<path d="M4 3.500h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4.500v-4.500H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z" fill="currentColor"/><path d="m8.5 6.5 7 7m0-7-7 7" stroke="#140a05" stroke-width="2.6" stroke-linecap="round"/>'),
  fist: svg('<path d="M6 9.500V6.700a1.7 1.7 0 0 1 3.3-.3 1.8 1.8 0 0 1 3.4-.3 1.8 1.8 0 0 1 3.4.6 1.7 1.7 0 0 1 2.9 1.200v5.600c0 3-1.8 5-4.2 5.600V22H8.300v-2.700C6 18 4.6 15.8 4.6 13V9.800l4.2 2.9" fill="currentColor"/>'),
  rmb: svg('<path d="M12 2a6.5 6.5 0 0 1 6.5 6.500v7a6.5 6.5 0 0 1-13 0v-7A6.5 6.5 0 0 1 12 2Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12.9 3v7.200h4.900V8.500A5.7 5.7 0 0 0 12.9 3Z" fill="currentColor"/>'),
  lmb: svg('<path d="M12 2a6.5 6.5 0 0 1 6.5 6.500v7a6.5 6.5 0 0 1-13 0v-7A6.5 6.5 0 0 1 12 2Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M11.1 3v7.200H6.200V8.500A5.7 5.7 0 0 1 11.1 3Z" fill="currentColor"/>'),
  arrow: svg('<path d="M12 2 22 20 12 15.5 2 20Z" fill="currentColor"/>'),
};
/** SVG text of a small symbol: own drawings first, then the set of shared/stage.js. */
export const glyphHtml = (name) => GLYPHS[name] ?? SHAPES[name] ?? (name in STAGE ? stageIcon(name) : '');
export const glyph = (name, cls = '', style) => h('span', { class: 'gl ' + cls, html: glyphHtml(name), style, 'aria-hidden': 'true' });
export const markArt = (id, cls = '') => h('span', { class: 'gl ' + cls, html: MARK_ART[id] ?? '', 'aria-hidden': 'true' });

// Hats as they sit on a chicken: the same comb and beak below each of them.
const HEN = '<ellipse cx="32" cy="58" rx="19" ry="15" fill="#fff6e2" stroke="#140a05" stroke-width="2.6"/><path d="m44 54 12 4-11 5Z" fill="#ffb02e" stroke="#140a05" stroke-width="2.4" stroke-linejoin="round"/><circle cx="37" cy="54" r="2.8" fill="#140a05"/><path d="M41 64c1 4-1 7-4 7s-3-4-1-7Z" fill="#e2452e" stroke="#140a05" stroke-width="2"/>';
const LINE = 'stroke="#140a05" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const HAT_ART = {
  none: '<path d="M22 44c-2-7 3-10 6-7 1-6 8-6 9-1 4-3 8 1 6 7Z" fill="#e2452e" ' + LINE + '/>',
  party: '<path d="M32 6 46 44c-9 4-19 4-28 0Z" fill="#ff5fc4" ' + LINE + '/><path d="m27 20 12 5M23 31l19 6" stroke="#ffe27a" stroke-width="4"/><circle cx="32" cy="7" r="5" fill="#ffe27a" ' + LINE + '/>',
  pot: '<path d="M13 22h38v18c-8 7-30 7-38 0Z" fill="#7d8794" ' + LINE + '/><path d="M8 24h8M48 24h8" ' + LINE + '/><ellipse cx="32" cy="22" rx="19" ry="5" fill="#aab4c0" ' + LINE + '/><path d="M19 30v9" stroke="#d6dde5" stroke-width="3" stroke-linecap="round"/>',
  flower: '<g ' + LINE + ' fill="#ff8ab8"><circle cx="32" cy="18" r="7"/><circle cx="42" cy="25" r="7"/><circle cx="38" cy="37" r="7"/><circle cx="26" cy="37" r="7"/><circle cx="22" cy="25" r="7"/></g><circle cx="32" cy="29" r="6.5" fill="#ffd54a" ' + LINE + '/>',
  wizard: '<path d="M36 2c-3 8 4 10 2 14l10 26c-10 5-22 5-32 0Z" fill="#5a4bd6" ' + LINE + '/><path d="M8 42c14 8 34 8 48 0-3 8-13 9-24 9S11 50 8 42Z" fill="#7a6bf0" ' + LINE + '/><path d="m31 24 2 4 4 .5-3 3 1 4-4-2-4 2 1-4-3-3 4-.5Z" fill="#ffe27a"/>',
  horns: '<path d="M17 27C5 26 4 13 9 6c1 9 6 13 13 14ZM47 27c12-1 13-14 8-21-1 9-6 13-13 14Z" fill="#f6e9cf" ' + LINE + '/><path d="M15 43c0-28 34-28 34 0-10 4-24 4-34 0Z" fill="#8d8375" ' + LINE + '/><path d="M32 22v23M15 41c10 4 24 4 34 0" stroke="#d3a044" stroke-width="4.5"/>',
  halo: '<ellipse cx="32" cy="20" rx="19" ry="7" fill="none" stroke="#140a05" stroke-width="9"/><ellipse cx="32" cy="20" rx="19" ry="7" fill="none" stroke="#ffe27a" stroke-width="5"/><path d="M23 45c-1-6 3-8 5-5 1-5 7-5 8 0 3-3 7 0 5 5Z" fill="#e2452e" ' + LINE + '/>',
  crown: '<path d="m13 44-4-26 12 9 11-16 11 16 12-9-4 26c-11 4-27 4-38 0Z" fill="#ffd54a" ' + LINE + '/><circle cx="32" cy="35" r="3.5" fill="#e2452e"/><circle cx="21" cy="36" r="2.5" fill="#3f8cff"/><circle cx="43" cy="36" r="2.5" fill="#3f8cff"/>',
};
export const hatArt = (id, cls = '') => h('span', { class: 'gl ' + cls, html: svg(HEN + (HAT_ART[id] ?? HAT_ART.none), '3 0 58 74'), 'aria-hidden': 'true' });

// ---------------------------------------------------------------- the wordmark
const tusk = '<svg viewBox="0 0 60 120" aria-hidden="true"><defs><linearGradient id="tk" x1="0" x2="1"><stop stop-color="#fff9e6"/><stop offset=".45" stop-color="#f1dcae"/><stop offset="1" stop-color="#a87a45"/></linearGradient></defs><path d="M50 3C44 30 47 58 40 78c-4 12-12 20-24 24L8 78C26 66 36 36 50 3Z" fill="url(#tk)" stroke="#140a05" stroke-width="5" stroke-linejoin="round"/><path d="M42 34c-4 16-8 32-18 42" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/><path d="m2 78 13-9 14 28-15 14c-8-6-12-18-12-33Z" fill="#4b433b" stroke="#140a05" stroke-width="5" stroke-linejoin="round"/><path d="m9 87 8-6 5 12-8 6Z" fill="#d3a044" stroke="#140a05" stroke-width="2.5"/></svg>';
/** TITLE in heavy letters between two tusks. The last word stands below the others. */
export function wordmark(cls = '') {
  const words = TITLE.split(' '), last = words.length > 1 ? words.pop() : '', line = (text, extra) => h('span', { class: 'wm-l ' + extra, 'data-t': text }, text);
  return h('div', { class: 'wm ' + cls, role: 'heading', 'aria-level': '1', 'aria-label': TITLE, style: { '--n': String(Math.max(6, words.join(' ').length)) } }, h('span', { class: 'wm-k wm-k1', html: tusk }), h('span', { class: 'wm-t', 'aria-hidden': 'true' }, line(words.join(' '), 'wm-1'), last && line(last, 'wm-2')), h('span', { class: 'wm-k wm-k2', html: tusk }));
}

// ---------------------------------------------------------------- files
const FILES = { gate: 'gate.webp', frame: 'gate-frame.webp', grille: 'portcullis.webp', panel: 'panel.webp', wood: 'wood.webp', icons: 'icons.webp', faces: 'portraits.webp', 'map-tusk': 'map-tusk.webp', 'map-lion': 'map-lion.webp' };
/** Puts every picture into a CSS variable --img-<name> on root and loads the typeface. Files that fail leave plain colours. */
export async function loadArt(assets, root) {
  const picture = async (name, file) => {
    try {
      const url = await assets.url('ui/' + file), img = new Image();
      img.src = url;
      await img.decode?.().catch(() => {});
      root.style.setProperty('--img-' + name, 'url("' + url + '")');
      root.dataset['has' + name.replace(/\W/g, '')] = '';
    } catch (error) {
      console.warn('[ui] ' + file + ' did not load', error?.message);
    }
  };
  const font = (async () => {
    try {
      const face = new FontFace('Rubik', await assets.bytes('ui/Rubik.woff2').then((b) => b.slice(0)), { weight: '300 900' });
      document.fonts.add(await face.load());
    } catch (error) {
      console.warn('[ui] font did not load', error?.message);
    }
  })();
  await Promise.all([font, ...Object.entries(FILES).map(([name, file]) => picture(name, file))]);
}
