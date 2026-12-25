// Stickers of the interface: goods, jobs, buttons, awards, hats and small clerk heads. Drawn for this game, 48 x 48, ink outline, flat colours.
// No DOM in here: everything returns SVG text, so Node tests can check that no name is missing.
import { GOODS, THINGS, THING } from '../data/goods.js';
import { BADGES, HATS } from '../data/people.js';

const INK = '#17161c', SUN = '#ffc83d', BERRY = '#ff4f9a', SKY = '#4fc3ff', LIME = '#9be15d', TEAL = '#1fa7a0', CARD = '#d99c61', PAPER = '#fffbf1', CORAL = '#ff6f5e', PLUM = '#5a3a8c';
const p = (d, f = 'none', w = 3) => `<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const o = (x, y, r, f = 'none', w = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
const e = (x, y, rx, ry, f = 'none', w = 3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
const b = (x, y, w, h, r, f = 'none', s = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${INK}" stroke-width="${s}"/>`;
const f = (d, c) => `<path d="${d}" fill="${c}"/>`; // flat, no outline
const l = (d, c = INK, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
export const svg = (inner, view = '0 0 48 48') => `<svg viewBox="${view}" aria-hidden="true" focusable="false">${inner}</svg>`;

const star = (x, y, r, c = SUN, w = 3) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? r * 0.5 : r;
    d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1);
  }
  return p(d + 'Z', c, w);
};
const heart = (c = BERRY) => p('M24 41C10 31 5 23 7 15c2-7 12-9 17-1 5-8 15-6 17 1 2 8-3 16-17 26z', c);
const drop = (c = SKY) => p('M24 5c6 9 14 16 14 25a14 14 0 0 1-28 0C10 21 18 14 24 5z', c) + l('M17 31a7 7 0 0 0 6 7', '#fff', 3);
const bolt = (c = SUN) => p('M28 4 10 27h11l-3 17 20-24H26z', c);
const box = (c = CARD) => p('M6 15 24 7l18 8v19l-18 8-18-8z', c) + p('M6 15l18 8 18-8M24 23v19', 'none') + f('M20 9.4 38 17.3v5l-3-1.3v-2.2L16.5 11z', '#fff3d9');
const mask = '<path d="M5 17c6-5 13-4 19 0 6-4 13-5 19 0 1 9-3 16-11 16-4 0-6-3-8-5-2 2-4 5-8 5C8 33 4 26 5 17z" fill="#3a3d48" stroke="#17161c" stroke-width="3" stroke-linejoin="round"/>' + e(15, 23, 4.5, 3.2, '#fff', 0) + e(33, 23, 4.5, 3.2, '#fff', 0) + f('M16 21.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6zM34 21.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z', INK);
const wrench = (c = '#c9d2e0') => p('M31 6a11 11 0 0 0-10 15L6 36a4.5 4.5 0 0 0 6 6l15-15A11 11 0 0 0 42 17l-7 5-6-2-2-6z', c);
const mop = (c = SKY) => l('M35 5 20 28', INK, 8) + l('M35 5 20 28', CARD, 3) + p('M11 25l17 9c0 6-3 9-6 10l-3-4-2 4-4-3-3 3-3-4-4 1c1-7 4-13 8-16z', c);
const cart = p('M4 9h6l5 21h20l5-15H12', '#dfe7f2') + o(18, 38, 3.6, SUN) + o(33, 38, 3.6, SUN) + l('M20 16l2 13M28 16v13M35 16l-2 13', INK, 2);
const crown = (c = SUN) => p('M7 37 4 14l11 8 9-14 9 14 11-8-3 23z', c) + o(24, 29, 3, BERRY, 2);
const hen = p('M9 25c0-9 7-15 15-15 3-6 9-5 9-1 6 1 8 6 7 10l5 3-6 3c0 10-7 16-16 16C14 41 9 34 9 25z', '#fff') + p('M22 10c-1-5 3-7 5-4 2-3 6-1 5 3', CORAL) + o(33, 18, 2, INK, 0) + p('M38 20l6 3-6 3z', SUN, 2.5) + p('M15 27c4 7 11 7 14 1', BERRY, 2.5);
const hand = (c = SUN) => p('M14 26V13a3 3 0 0 1 6 0v9-13a3 3 0 0 1 6 0v13-11a3 3 0 0 1 6 0v12-7a3 3 0 0 1 6 0v14c0 9-6 14-13 14-6 0-9-3-12-8L6 29c-2-4 3-7 6-4z', c);

/** @type {Record<string, string>} */
export const ICON = {
  // goods, keys of GOODS
  milk: p('M13 18l5-10h13l5 10v23H13z', '#fff') + f('M14.5 25h20v8h-20z', SKY) + p('M13 18h23M18 8v-3h13v3', 'none') + o(24.5, 29, 3, '#fff', 2),
  cereal: b(10, 6, 28, 36, 3, CORAL) + o(24, 27, 8, SUN, 2.5) + l('M16 13h16', '#fff', 4),
  eggs: e(15, 19, 6, 8, '#fff8ee') + e(33, 19, 6, 8, '#fff8ee') + e(24, 17, 6, 9, '#fff') + p('M5 23h38l-3 16H8z', '#c9b6ff') + l('M16 25v11M24 25v11M32 25v11', INK, 2),
  jam: b(9, 17, 30, 25, 7, '#d8246c') + b(11, 7, 26, 10, 3, SUN) + b(14, 24, 20, 10, 2, '#fff', 2) + f('M24 26c2 0 4 1 4 3s-2 3-4 3-4-1-4-3 2-3 4-3z', '#d8246c'),
  soda: b(13, 6, 22, 36, 5, SKY) + l('M14 13h20M14 35h20', INK, 2) + p('M18 28c3-6 8 2 12-6', 'none', 4) + l('M18 28c3-6 8 2 12-6', '#fff', 2.5),
  tp: b(7, 14, 30, 24, 6, '#fff') + e(34, 26, 7, 12, '#fff') + e(34, 26, 2.6, 4.6, CARD, 2) + l('M7 32c-3 3-2 8 1 10', INK, 3) + l('M15 15v22M23 15v22', '#d9cfbb', 2),
  cheese: p('M4 30 36 10c6 3 8 9 8 18H4z', SUN) + p('M4 30h40v10H4z', '#ffb21f') + o(30, 22, 3.2, '#ffdf85', 2) + o(16, 35, 2.4, '#ffdf85', 2) + o(34, 35, 2.4, '#ffdf85', 2),
  chips: p('M10 7c9 3 19 3 28 0-3 11-3 23 0 34-9-3-19-3-28 0 3-11 3-23 0-34z', '#2f9be0') + o(24, 24, 8, SUN, 2.5) + l('M14 11c7 2 13 2 20 0M14 37c7-2 13-2 20 0', '#fff', 2),
  melon: o(24, 26, 17, '#3f9b46') + l('M15 13c-5 9-5 18 0 27M24 9v34M33 13c5 9 5 18 0 27', '#8fdc6a', 3.4) + p('M24 9c0-4 3-5 6-5', 'none', 3),
  fish: p('M4 24c8-13 23-13 31 0 3-4 6-6 9-7-2 5-2 9 0 14-3-1-6-3-9-7-8 13-23 13-31 0z', '#7fb7d8') + o(13, 22, 2, INK, 0) + l('M20 17c3 4 3 10 0 14', INK, 2),
  ketchup: p('M19 13h11l5 9v17a3 3 0 0 1-3 3H17a3 3 0 0 1-3-3V22z', '#e23b2e') + p('M21 4h7l1 9h-9z', '#fff') + b(17, 25, 15, 10, 2, '#fff', 2) + f('M24.500 27a3 3 0 1 1 0 6 3 3 0 0 1 0-6z', '#e23b2e'),
  // things
  box: box(), mop: mop(), megaphone: p('M7 19h9L37 7v32L16 28H7z', BERRY) + p('M13 28l3 13h6l-3-12', '#fff') + l('M42 17c2 4 2 8 0 12', INK, 3), coin: o(24, 24, 17, SUN) + o(24, 24, 11.5, '#ffdf85', 2) + l('M28 19c-2-3-8-2-8 1 0 4 8 3 8 7 0 3-6 4-8 1M24 14v3M24 31v3', INK, 3),
  sack: p('M17 13c-9 7-12 14-11 22 1 5 5 7 18 7s17-2 18-7c1-8-2-15-11-22z', '#b98a5d') + p('M16 6l4 7h8l4-7c-5 3-11 3-16 0z', '#b98a5d') + l('M20 26l8 8M28 26l-8 8', INK, 3),
  sample: p('M4 28h40l-4 9H8z', '#dfe7f2') + b(10, 18, 8, 10, 2, SUN) + b(20, 18, 8, 10, 2, CORAL) + b(30, 18, 8, 10, 2, LIME), mug: p('M9 15h24v20a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7z', '#fff') + p('M33 20h5a5 5 0 0 1 0 14h-5', 'none') + l('M16 10c-2-3 2-4 0-7M25 10c-2-3 2-4 0-7', INK, 2.5) + f('M12 20h18v4H12z', '#7a4a2a'),
  // jobs
  till: p('M8 24h32l3 17H5z', TEAL) + b(12, 14, 24, 12, 3, '#cfeee6') + b(17, 6, 14, 8, 2, '#17161c') + l('M20 10h8', LIME, 2.5) + l('M12 32h24', INK, 2.5) + l('M20 37h8', '#fff', 3),
  spill: p('M8 32c-5-6 3-10 7-8-2-8 8-9 10-3 5-7 14-1 10 5 7-1 10 7 4 10-4 8-26 8-31-4z', SKY) + drop().replace(/^/, '<g transform="translate(14 0) scale(.42)">') + '</g>',
  shelf: g('rotate(-28 24 26)', b(9, 9, 30, 32, 3, TEAL) + l('M9 20h30M9 31h30', INK, 3) + b(14, 12, 7, 7, 1, SUN, 2) + b(25, 23, 7, 7, 1, BERRY, 2)) + l('M4 44h40', INK, 3),
  thief: mask, fight: star(24, 24, 21, CORAL) + star(24, 24, 11, SUN, 2.5), rage: o(24, 27, 15, CORAL) + l('M14 21l7 3M34 21l-7 3', INK, 3.4) + o(18.500, 27, 2, INK, 0) + o(29.500, 27, 2, INK, 0) + p('M17 36c4-4 10-4 14 0', 'none') + l('M9 12C6 9 9 7 7 4M39 12c3-3 0-5 2-8', INK, 3),
  goat: p('M14 14C8 13 7 6 11 4c0 5 4 5 7 7M34 14c6-1 7-8 3-10 0 5-4 5-7 7', '#d9cfbb') + p('M13 15c3-5 19-5 22 0 1 8-2 17-6 21-2 3-8 3-10 0-4-4-7-13-6-21z', '#fff') + o(19, 21, 2, INK, 0) + o(29, 21, 2, INK, 0) + e(24, 32, 5, 3.4, '#ffc4d2', 2) + p('M21 38c0 4 2 6 3 7 1-1 3-3 3-7', '#fff', 2.5),
  raccoon: p('M9 18 8 7l9 5M39 18l1-11-9 5', '#7b7f8c') + p('M7 24c2-10 9-14 17-14s15 4 17 14c0 9-9 16-17 16S7 33 7 24z', '#a7abb8') + p('M10 24c4-5 9-4 14 0 5-4 10-5 14 0-2 6-8 7-14 2-6 5-12 4-14-2z', '#2b2d36', 2) + o(18, 24, 2, '#fff', 0) + o(30, 24, 2, '#fff', 0) + e(24, 32, 3, 2.2, INK, 0),
  truck: p('M4 13h25v21H4z', '#fff') + p('M29 20h9l6 8v6H29z', BERRY) + o(13, 36, 4.4, SUN) + o(35, 36, 4.4, SUN) + f('M8 19h17v5H8z', BERRY),
  fridge: b(12, 4, 24, 40, 4, '#dff1ff') + l('M12 18h24M17 9v5M17 23v9', INK, 3), piano: p('M7 12h34v14H7z', '#2b2d36') + p('M5 26h38v7H5z', '#fff') + l('M13 26v4M20 26v4M28 26v4M35 26v4', INK, 3) + l('M10 33v9M38 33v9', INK, 4),
  cake: p('M7 28h34v13H7z', '#ffc9dc') + p('M12 17h24v11H12z', '#fff3e2') + p('M18 9h12v8H18z', '#ffc9dc') + l('M7 33c4 5 7-2 11 2s7-2 11 2 8-1 12-2', '#fff', 3) + o(24, 6, 2.6, CORAL, 2), statue: p('M16 40V24c0-3 3-5 8-5s8 2 8 5v16z', '#c9d2e0') + o(24, 13, 7, '#c9d2e0') + l('M19 15c3 3 7 3 10 0', INK, 3.4) + b(10, 38, 28, 6, 1, '#9aa5b8'),
  van: p('M3 15h27l9 8 5 3v9H3z', LIME) + p('M30 19l7 6h-7z', '#dff1ff', 2.5) + o(13, 36, 4.4, SUN) + o(34, 36, 4.4, SUN) + f('M8 20h16v6H8z', '#fff'), leak: b(8, 6, 32, 20, 4, '#b8e4ff') + l('M14 13h20', '#fff', 3) + g('translate(4 23) scale(.36)', drop()) + g('translate(20 27) scale(.4)', drop()) + g('translate(31 22) scale(.3)', drop()),
  fuse: bolt(), wrong: box('#ffb6d2') + g('translate(17 13) scale(.62)', o(24, 24, 20, BERRY, 4) + l('M15 15l18 18M33 15 15 33', '#fff', 6)), help: p('M6 8h36v24H26l-9 9v-9H6z', '#fff') + l('M20 16c0-5 9-5 9 0 0 3-5 3-5 7', INK, 4) + o(24, 28, 2.2, INK, 0),
  // awards, aprons, upgrades
  crown: crown(), target: o(24, 24, 18, '#fff') + o(24, 24, 11.5, CORAL) + o(24, 24, 4.500, '#fff', 2.5), fox: p('M7 8l9 6h16l9-6-1 17L24 43 8 25z', '#ff8a3d') + p('M8 25l9-3 7 9 7-9 9 3-16 18z', '#fff', 2.5) + o(17, 23, 2, INK, 0) + o(31, 23, 2, INK, 0) + e(24, 40, 3, 2.4, INK, 0),
  ball: o(24, 24, 18, '#7a5cff') + o(19, 16, 2.2, INK, 0) + o(27, 14, 2.2, INK, 0) + o(26, 21, 2.2, INK, 0) + l('M11 29c2 5 6 8 11 8', '#c9b6ff', 3), plane: p('M5 26 43 6 32 42l-9-12z', '#fff') + p('M23 30 43 6 17 27l1 13z', SKY, 2.5), egg: p('M24 5c8 0 14 13 14 23a14 14 0 0 1-28 0C10 18 16 5 24 5z', '#fff8ee') + p('M11 26l5-4 5 6 5-6 5 5 6-4', 'none') , domino: g('rotate(-14 16 26)', b(6, 11, 14, 29, 3, '#fff')) + g('rotate(16 32 26)', b(26, 10, 14, 29, 3, '#fff') + l('M27 24h12', INK, 2) + o(33, 17, 2, INK, 0) + o(33, 31, 2, INK, 0)),
  swap: p('M5 11h23V4l15 11-15 11v-7H5z', BERRY) + p('M43 30H20v-7L5 34l15 11v-7h23z', SKY), arm: p('M8 30c0-9 5-9 7-15 1-4 3-8 8-8 4 0 5 4 3 7l-4 5c5-2 14-1 17 5 3 8-3 15-15 15C14 39 8 38 8 30z', '#ffb59e') + l('M22 27c4-3 9-2 11 1', INK, 2.5), mask, cart, clock: o(24, 25, 17, SUN) + l('M24 14v11l8 5', INK, 4), map: p('M5 11l12-5 14 5 12-5v31l-12 5-14-5-12 5z', '#a8e6cf') + l('M17 6v31M31 11v31', INK, 2.5) + l('M20 26c4-6 8 4 14-4', CORAL, 3.5),
  fire: p('M25 4c2 8 14 13 14 25a15 15 0 0 1-30 0c0-7 5-10 6-16 4 2 5 4 6 7 3-4 5-9 4-16z', CORAL) + p('M25 25c1 4 6 6 6 11a7 7 0 0 1-14 0c0-4 3-5 4-8 2 1 3 0 4-3z', SUN, 2.5), star: star(24, 25, 20), drop: drop(), hand: hand(), cash: b(4, 13, 40, 24, 3, LIME) + o(24, 25, 7, '#dff8c4', 2.5) + l('M9 18v14M39 18v14', INK, 2.500), wrench: wrench(), heart: heart(), smile: o(24, 24, 18, SUN) + o(17, 20, 2.6, INK, 0) + o(31, 20, 2.6, INK, 0) + p('M14 28c4 8 16 8 20 0z', '#fff', 3),
  bolt: bolt(), shield: p('M24 4 41 10v13c0 11-7 18-17 21C14 41 7 34 7 23V10z', SKY) + l('M16 24l6 6 11-12', '#fff', 5), sun: o(24, 24, 9, SUN) + l('M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4', INK, 4), arrow: p('M24 5l16 18H31v19H17V23H8z', LIME), gift: b(7, 19, 34, 24, 3, BERRY) + b(4, 12, 40, 9, 2, '#ffb6d2') + f('M20 13h8v29h-8z', SUN) + p('M24 12C14 12 12 3 18 4c4 0 6 8 6 8s2-8 6-8c6-1 4 8-6 8z', SUN, 2.5), lock: p('M14 22v-7a10 10 0 0 1 20 0v7', 'none', 5) + b(9, 21, 30, 22, 5, SUN) + l('M24 29v6', INK, 5), flag: l('M11 5v39', INK, 5) + p('M12 7h28l-7 9 7 9H12z', CORAL),
  // interface
  hangers: p('M24 14c-6-5-1-11 3-8s1 6-3 8v4L43 33c2 2 0 5-2 5H7c-2 0-4-3-2-5l19-15', '#fff'), users: o(17, 16, 8, SKY) + p('M3 41c0-10 6-15 14-15s14 5 14 15z', SKY) + l('M38 14v14M31 21h14', INK, 5), rules: b(8, 6, 32, 38, 3, PAPER) + b(17, 3, 14, 7, 2, SUN, 2.5) + l('M15 18h18M15 26h18M15 34h11', INK, 3), gear: p('M20 4h8l1 6 5 2 5-3 5 6-4 5 1 5 5 3-3 7-6-1-4 4 1 6-8 2-3-5h-5l-4 4-6-4 2-6-3-4-6-1v-8l6-2 2-5-3-5 6-5 5 3 5-2z', '#dfe7f2', 2.6) + o(24, 24, 6.500, PAPER, 3), lefts: p('M31 7 13 24l18 17z', SUN), rights: p('M17 7l18 17-18 17z', SUN), check: l('M8 26l11 11L41 11', INK, 11) + l('M8 26l11 11L41 11', LIME, 5.5), cross: l('M11 11l26 26M37 11 11 37', INK, 11) + l('M11 11l26 26M37 11 11 37', CORAL, 5.500), dots: o(10, 24, 4, INK, 0) + o(24, 24, 4, INK, 0) + o(38, 24, 4, INK, 0), eye: p('M3 24c10-17 32-17 42 0-10 17-32 17-42 0z', '#fff') + o(24, 24, 7.500, SKY) + o(24, 24, 2.6, INK, 0),
  door: b(11, 5, 26, 38, 2, CORAL) + o(31, 25, 2.2, SUN, 2) + l('M6 43h36', INK, 4), timecard: b(9, 9, 30, 34, 3, PAPER) + l('M15 19h18M15 26h18M15 33h10', INK, 2.6) + b(18, 3, 12, 11, 2, TEAL), bot: b(9, 14, 30, 25, 7, '#c9d2e0') + l('M24 14V7', INK, 3) + o(24, 5.500, 3, CORAL, 2.5) + b(14, 21, 20, 10, 5, INK, 0) + o(19, 26, 2.4, LIME, 0) + o(29, 26, 2.4, LIME, 0), play: p('M13 6l27 18-27 18z', LIME), speaker: p('M5 18h9L27 7v34L14 30H5z', '#fff') + l('M33 17c4 4 4 10 0 14M39 11c7 7 7 19 0 26', INK, 3.500), hen, zzz: l('M6 26h12L6 40h12', INK, 4.5) + l('M22 14h11L22 27h11', INK, 4) + l('M36 5h8l-8 9h8', INK, 3.500),
  boss: o(24, 20, 14, '#ffd9b8') + p('M9 17C9 6 16 2 24 2s15 4 15 15c-5-3-9-5-15-5S14 14 9 17z', PLUM) + p('M24 25c-4-4-14-3-15 4 5 1 10 1 15-1 5 2 10 2 15 1-1-7-11-8-15-4z', '#2b2038', 2) + o(19, 19, 1.900, INK, 0) + o(29, 19, 1.900, INK, 0) + p('M11 46c0-7 5-11 13-11s13 4 13 11z', PLUM), horn: p('M7 19h9L37 7v32L16 28H7z', '#fff') + p('M13 28l3 13h6l-3-12', CORAL) + l('M42 17c2 4 2 8 0 12', INK, 3.500),
  shove: p('M4 30c0-6 4-8 9-8l6-11c2-4 7-2 6 2l-3 8h8c5 0 5 5 3 6 3 1 2 5 0 6 2 1 1 5-1 5 1 2 0 5-3 5H14C8 43 4 38 4 30z', '#fff') + l('M36 12l7-4M38 20h8M36 28l6 3', INK, 3.500), slap: g('rotate(-16 20 28)', hand('#fff')) + l('M39 8l4-4M41 16h6M37 5V1', INK, 3.500), grab: hand('#fff'), five: g('translate(-4 2) scale(.8)', hand(LIME)) + g('translate(52 2) scale(-.8 .8)', hand(SKY)), dance: o(26, 9, 6, SUN) + l('M25 16l-3 12 8 6-2 10M22 28l-7 5-6-4M24 19l-10-3-5-7M25 19l10 1 6-7', INK, 5), pack: box(), out: b(6, 6, 22, 36, 2, CORAL) + p('M20 19h12v-7l12 12-12 12v-7H20z', SUN), warn: p('M24 5l21 37H3z', SUN) + l('M24 18v11', INK, 5) + o(24, 35.500, 2.6, INK, 0), kitty: heart(), pause: l('M17 10v28M31 10v28', INK, 8),
};
ICON.magnet = ICON.target, ICON.news = ICON.megaphone;

export const icon = (name) => svg(ICON[name] ?? ICON.warn);
/** Sticker of an item type, for a box with the picture of what is inside */
export function thingIcon(t, a = 0) {
  if (t === THING.BOX) return svg(box() + g('translate(13 13) scale(.62)', `<circle cx="24" cy="24" r="25" fill="${PAPER}" stroke="${INK}" stroke-width="3.500"/>` + g('translate(5 5) scale(.8)', ICON[GOODS[a]?.id] ?? '')));
  return icon((GOODS[t] ?? THINGS[t])?.id);
}
/** Icon of a job on the receipt. */
export function jobIcon(job) {
  if ((job.k === 'restock' || job.k === 'help') && GOODS[job.p]) return icon(GOODS[job.p].id);
  if (job.k === 'big') return icon(['fridge', 'piano', 'cake', 'statue'][job.p] ?? 'fridge');
  if (job.k === 'animal') return icon(job.p === 7 ? 'raccoon' : 'goat');
  return icon({ till: 'till', restock: 'box', help: 'help', van: 'van' }[job.k] ?? job.k);
}

// ---------------------------------------------------------------------------------------------- clerk heads

/** Badge shape of a colour, so nobody has to tell colours apart */
export const badge = (i, color) => svg({ circle: o(24, 24, 15, color, 4), heart: heart(color), square: b(9, 9, 30, 30, 4, color, 4), star: star(24, 25, 20, color, 4), triangle: p('M24 7l19 33H5z', color, 4), moon: p('M33 39A18 18 0 1 1 26 6a14 14 0 1 0 14 22c-1 4-3 8-7 11z', color, 4), diamond: p('M24 4l17 20-17 20L7 24z', color, 4), bolt: bolt(color) }[BADGES[i] ?? 'circle']);

const dome = (c) => p('M9 23C9 11 15 6 24 6s15 5 15 17z', c);
const HAT = {
  cap: (c) => dome(c) + p('M24 22c8-2 18-1 21 3-5 3-13 3-21 1z', c), paper: () => p('M8 22 24 6l16 16z', '#fff') + p('M6 22h36l-3 6H9z', '#fff'), beanie: (c) => dome(c) + b(7, 18, 34, 8, 4, '#fff') + o(24, 5, 4.5, '#fff'),
  visor: (c) => b(9, 17, 30, 7, 3, c) + p('M22 22c9-2 20 0 23 4-6 3-15 3-23 0z', c), chef: () => p('M12 23c-9-2-8-13 1-13 3-8 19-8 22 0 9 0 10 11 1 13z', '#fff') + b(11, 20, 26, 7, 2, '#fff'), melon: () => dome('#3f9b46') + l('M17 9c-2 4-3 8-3 13M24 7v15M31 9c2 4 3 8 3 13', '#8fdc6a', 3),
  shower: () => p('M7 24C5 9 15 5 24 5s19 4 17 19c-4-3-7 1-11-1-4 2-8 2-12 0-4 2-7-2-11 1z', '#ffb6d2') + o(17, 13, 2.2, '#fff', 0) + o(28, 10, 2.2, '#fff', 0) + o(33, 17, 2.2, '#fff', 0), headset: (c) => p('M8 27C6 5 42 5 40 27', 'none', 7) + l('M8 27C6 5 42 5 40 27', c, 2.6) + b(3, 24, 9, 13, 4, c) + b(36, 24, 9, 13, 4, c),
  box: () => p('M7 8h34v17H7z', CARD) + l('M24 8v17', '#fff3d9', 4), disco: () => o(24, 13, 11, '#c9d2e0') + l('M14 10h20M13 16h22M20 3v20M28 3v20', INK, 1.6) + o(20, 9, 2, '#fff', 0), cone: () => p('M12 24 21 3h6l9 21z', '#ff8a3d') + l('M17 14h14', '#fff', 4) + b(7, 21, 34, 6, 2, '#ff8a3d'),
  goose: () => p('M11 23c-1-8 6-11 13-10V6c0-5 8-5 8 0l5 3-5 2v4c5 3 6 5 5 8z', '#fff') + o(29, 6.500, 1.400, INK, 0), fox: () => p('M8 21 9 4l10 8h10l10-8 1 17z', '#ff8a3d') + p('M12 13l1-5 4 4zM36 13l-1-5-4 4z', '#fff', 2), crown: () => p('M9 23 7 7l9 6 8-9 8 9 9-6-2 16z', SUN), propeller: (c) => dome(c) + l('M24 6V2', INK, 3) + e(16, 2.500, 7, 2.2, CORAL, 2) + e(32, 2.500, 7, 2.2, SKY, 2) + l('M24 7v15', INK, 2), none: (c) => p('M15 14c0-8 5-4 6-9 4 2 4 5 3 8 4-1 5-5 9-4 0 4-1 6-4 8', c),
};
const FACE = {
  calm: 'M19 37c3 2 7 2 10 0', proud: 'M16 35c4 6 12 6 16 0z', sad: 'M18 39c3-4 9-4 12 0', shout: 'M20 34h8v7h-8z', stun: 'M18 38l3-2 3 2 3-2 3 2',
};
/**
 * Head of a clerk, for places where the real portrait would be too small or is not there yet.
 * @param {{color?:string, hat?:number, bot?:boolean, mood?:keyof typeof FACE}} who
 */
export function head({ color = '#ff6f5e', hat = 0, bot = false, mood = 'calm' } = {}) {
  const shut = mood === 'stun', brow = mood === 'sad' ? 'M13 24l6-2M35 24l-6-2' : mood === 'proud' ? 'M13 23c2-2 4-2 6-1M35 23c-2-2-4-2-6-1' : '';
  return svg((bot ? b(8, 15, 32, 29, 9, '#8f98a8') : p('M8 30c0-10 7-15 16-15s16 5 16 15-7 15-16 15S8 40 8 30z', INK, 2)) +
    (shut ? l('M15 26l5 5M20 26l-5 5M28 26l5 5M33 26l-5 5', '#fff', 2.6) : `<ellipse cx="17.500" cy="29" rx="4.400" ry="5.200" fill="${bot ? LIME : '#fff'}"/><ellipse cx="30.500" cy="29" rx="4.400" ry="5.200" fill="${bot ? LIME : '#fff'}"/><circle cx="18.500" cy="30" r="2.100" fill="${INK}"/><circle cx="29.500" cy="30" r="2.100" fill="${INK}"/>`) +
    l(brow || 'M0 0', '#fff', 2) + `<path d="${FACE[mood]}" fill="${mood === 'proud' || mood === 'shout' ? '#fff' : 'none'}" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` + (HAT[HATS[hat]] ?? HAT.cap)(bot ? '#aab3c2' : color), '0 -1 48 48');
}
export const hatIcon = (i, color) => svg(HAT[HATS[i]]?.(color) ?? '', '0 -4 48 36');

/** Emotes, the position is the number in the `emote` press. Texts are TEXT.emotes */
export const EMOTES = [
  svg(o(24, 24, 19, SUN) + l('M12 18l7 3-7 3M36 18l-7 3 7 3', INK, 3) + p('M12 28h24c-1 10-23 10-24 0z', '#fff') + l('M10 33c-3 2-3 6-1 7M38 33c3 2 3 6 1 7', SKY, 3.4)), svg(heart()), svg(o(24, 24, 19, '#ffe08a') + o(16, 19, 4.500, '#fff', 2) + o(32, 19, 4.500, '#fff', 2) + o(16, 19, 1.600, INK, 0) + o(32, 19, 1.600, INK, 0) + e(24, 34, 5, 6.500, INK, 0)),
  icon('rage'), svg(o(24, 24, 19, '#a9ddf5') + l('M12 17l6-2M36 17l-6-2', INK, 3) + o(17, 23, 2.4, INK, 0) + o(31, 23, 2.4, INK, 0) + p('M17 35c4-4 10-4 14 0', 'none') + p('M34 27c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z', SKY, 2)), icon('hen'), svg(g('translate(-3 6) scale(.78)', hand(SUN)) + g('translate(51 6) scale(-.78 .78)', hand(SUN)) + l('M24 2v5M14 4l3 4M34 4l-3 4', INK, 3)), icon('zzz'),
];
/** Icons of CALLS, by position */
export const CALL_ICONS = ['horn', 'pack', 'till', 'mop', 'thief', 'five', 'dance'];
