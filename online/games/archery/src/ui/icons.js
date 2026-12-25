// Drawings of the interface: icons, crests, hats, heroes, pictures of modes and maps. All SVG text made here, nothing from a player.
import { TEAMS } from '../config.js';
import { HATS } from '../data/hats.js';
import { HERO } from '../data/heroes.js';
import { getMap } from '../data/maps.js';
import { HAT_ICONS, PORTRAITS } from '../data/portraits.js';
import { PICTURES } from '../data/pictures.js';

const wrap = (body, box = 24, extra = '') => `<svg viewBox="0 0 ${box} ${box}" aria-hidden="true" focusable="false"${extra}>${body}</svg>`;
const line = (d, w = 2.2) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const solid = (d) => `<path d="${d}" fill="currentColor"/>`;

export const ICON = {
  bow: line('M6 3c9 2 13 8 13 18M6 3 19 21M4 14l9-9M13 5l-4 .3M13 5l-.4 4'),
  arrow: solid('M3 10.6h11.2V6.2L22 12l-7.8 5.8v-4.4H3z'),
  hat: solid('M7 15c.4-6 1.6-10 5-10s4.6 4 5 10c2.6.5 5 1.3 5 2.6 0 1.9-4.5 2.9-10 2.900S2 19.5 2 17.600c0-1.3 2.4-2.1 5-2.600z'),
  home: solid('M11 3h2v4.200l5-1.700v2.400l-5 1.700v3.200l6-2v2.400l-6 2V19h4v2H7v-2h4v-3.800l-6-2v-2.400l6 2V9.600L6 7.900V5.500l5 1.700z'),
  hand: solid('M7 11V5.500a1.3 1.3 0 0 1 2.6 0V10h.6V3.800a1.3 1.3 0 0 1 2.6 0V10h.6V4.800a1.3 1.3 0 0 1 2.6 0V11h.6V7.500a1.3 1.3 0 0 1 2.6 0V15c0 4-2.7 6.5-6.4 6.5-3 0-4.7-1.3-6.2-3.900L3.7 13.800c-.8-1.4 1-2.6 2.1-1.500z'),
  bell: solid('M12 2.500c.9 0 1.5.6 1.5 1.500v.6c3 .7 4.7 3.1 4.7 6.2 0 4 1.2 5.2 2.3 6.200v1H3.500v-1c1.1-1 2.3-2.2 2.3-6.2 0-3.1 1.7-5.5 4.7-6.200V4c0-.9.6-1.5 1.5-1.500zM9.5 19.500h5a2.5 2.5 0 0 1-5 0z'),
  lock: solid('M7 10V7.500a5 5 0 0 1 10 0V10h1.500v11h-13V10zm2.2 0h5.600V7.500a2.8 2.8 0 0 0-5.6 0z'),
  heart: solid('M12 21C5 15.5 2.5 12 2.5 8.3 2.5 5.3 4.7 3 7.5 3c1.9 0 3.5 1 4.5 2.700C13 4 14.6 3 16.5 3c2.8 0 5 2.3 5 5.300C21.5 12 19 15.5 12 21z'),
  crown: solid('M3 18.5 2 7l5.2 4.200L12 4l4.8 7.200L22 7l-1 11.500zM3.5 20h17v1.800h-17z'),
  star: solid('m12 2 2.9 6.6 7.1.7-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.300l7.1-.7z'),
  target: line('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 2.4) + '<circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
  tomato: solid('M12 8c5.5-2.5 9.5 1 9.5 6 0 4.5-4 8-9.5 8s-9.5-3.5-9.5-8c0-5 4-8.5 9.5-6z') + line('M12 8c-.5-2 .3-3.8 2-5M12 7.5 8 5.500M12 7.500l4.5-1.3', 1.8),
  up: solid('M12 3 4 12h5v8.500h6V12h5z'),
  drop: line('M4 5c3 0 3 2 6 2M4 5v5M14 4v9M14 13l-4-4M14 13l4-4', 2.2) + line('M3 19c2-2 4-2 6 0s4 2 6 0 4-2 6 0', 2.2),
  head: '<circle cx="12" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/>' + solid('M12 1.500v5M12 15.500v6M2.5 11h5M16.5 11h5') + line('M12 1.500v5M12 15.500v6M2.5 11h5M16.5 11h5', 2.2) + '<circle cx="12" cy="11" r="1.8" fill="currentColor"/>',
  roll: line('M5.5 16.500a8 8 0 1 1 6.7 3.500M12.2 20l3.3-2.600M12.2 20l3 3', 2.4),
  smile: solid('M12 2.500a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zM8.5 8a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm7 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM6.5 13.500h11c-.6 3-2.7 5-5.5 5s-4.9-2-5.5-5z'),
  gear: line('M12 8.500a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM12 2.500v3M12 18.500v3M2.5 12h3M18.5 12h3M5.3 5.300l2.1 2.100M16.6 16.600l2.1 2.100M18.7 5.300l-2.1 2.100M7.4 16.600l-2.1 2.1', 2.3),
  help: line('M8.5 8.500C8.7 6 10 5 12 5c2.2 0 3.7 1.3 3.7 3.3 0 2.7-3.7 2.9-3.7 5.7', 2.4) + '<circle cx="12" cy="18.5" r="1.6" fill="currentColor"/>',
  users: solid('M8.5 4a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zM2 20c0-4.5 2.5-7.5 6.5-7.500S15 15.5 15 20zM16.5 6a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM16.5 20c0-2.6-.6-4.7-1.8-6.3.6-.2 1.2-.300 1.8-.300 3.3 0 5.5 2.5 5.5 6.600z'),
  play: solid('M6 3.500v17L21 12z'),
  check: line('M4 12.5 9.5 18 20 6.5', 3.2),
  x: line('M5 5l14 14M19 5 5 19', 3),
  left: line('M15 4 7 12l8 8', 3), right: line('m9 4 8 8-8 8', 3),
  swap: line('M4 8h14l-4-4M20 16H6l4 4', 2.4), eye: solid('M12 5c5 0 8.7 3.5 10.5 7-1.8 3.5-5.5 7-10.5 7S3.3 15.5 1.5 12C3.3 8.5 7 5 12 5zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'),
  map: solid('m9 4 6 2.500L21 4v14.500L15 21l-6-2.500L3 21V6.500zM9 6.300v10.200l6 2.400V8.700z'), clock: line('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5.500l3.5 2', 2.3),
  list: line('M4 6h16M4 12h16M4 18h16', 2.6), plus: line('M12 4v16M4 12h16', 3), bot: solid('M11 2h2v3h5.500A2.5 2.5 0 0 1 21 7.500v9a2.5 2.5 0 0 1-2.5 2.500h-13A2.5 2.5 0 0 1 3 16.500v-9A2.5 2.5 0 0 1 5.5 5H11zM8.5 9a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.600zm7 0a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.600zM8 14.500V16h8v-1.500zM7 21h10v1.500H7z'),
  // special arrows and ultimates
  gust: line('M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7', 2.3), boom: solid('m12 1.5 2.3 5.7 5.5-2.8-1.9 5.8 5.6 2-5.6 2.4 1.7 5.7-5.4-2.500L12 22.500l-2.2-4.7-5.4 2.5 1.7-5.7-5.6-2.4 5.6-2-1.9-5.8 5.5 2.800z'),
  flare: '<circle cx="12" cy="12" r="4.2" fill="currentColor"/>' + line('M12 2v3.500M12 18.500V22M2 12h3.500M18.5 12H22M5 5l2.5 2.500M16.5 16.5 19 19M19 5l-2.5 2.500M7.5 16.5 5 19'), bramble: line('M3 20c4-1 4-6 8-7s6-4 9-9M8 15l-3-3M11.5 13l-1-4.500M15 10.500l4 1M17.5 7.5 14 5', 2.2),
  ice: line('M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M12 6 9.5 3.500M12 6l2.5-2.500M12 18l-2.5 2.500M12 18l2.5 2.5', 2), rod: solid('M13.5 1.5 4 13.500h6.500L9 22.500l10.5-13H13z'),
  magnet: solid('M4 3h5v9a3 3 0 0 0 6 0V3h5v9a8 8 0 0 1-16 0zM4 3h5v3.500H4zM15 3h5v3.500h-5z'),
  falcon: solid('M12 21c-1.5-3-2-5-2-7C6 14 2.5 11 1.5 5.5 5 8 8 8.5 10.3 8.500c.2-2 .8-3.5 1.7-4.5.9 1 1.5 2.5 1.7 4.5 2.3 0 5.3-.5 8.8-3C21.5 11 18 14 14 14c0 2-.5 4-2 7z'), dragon: solid('M3 4c4 .5 7 2 9 4.500L14 4l1.5 4L21 6l-2.5 4.5 3 2.5-5 .5C16 18 13 20.5 8.5 21c2-1.5 3-3 3-5C8 17 5 16 3 13.500c2 0 3.5-.5 4.5-1.500C5 11 3.5 8 3 4z'),
  sunbeam: solid('M12 1.5 13.8 9 22.5 12l-8.7 3L12 22.5 10.2 15 1.5 12l8.7-3z'), monkey: solid('M12 3c4 0 7 2.7 7.3 6.3 1.7.2 2.7 1.2 2.7 2.700s-1.2 2.6-3 2.700c-1 3.5-3.6 6.3-7 6.300s-6-2.8-7-6.300c-1.8-.1-3-1.2-3-2.700s1-2.5 2.7-2.700C5 5.7 8 3 12 3zM9 9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm6 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm-6.5 6c.6 1.7 1.9 2.7 3.5 2.700s2.9-1 3.5-2.700z'),
  hedge: solid('M3 21V11a4 4 0 0 1 4-4 5 5 0 0 1 10 0 4 4 0 0 1 4 4v10zM8 12.5 6 15l2 1zM13 10l-2 2.5 2.5.5zM17 14l-2.5 2 2.5 1z'), snowball: solid('M13 4a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z') + line('M1.5 8H5M1 12.500h2.500M1.5 17H5', 2.2),
  cloud: solid('M7 14.500a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 7a3.8 3.8 0 0 1 .5 7.500zM12.5 15.5 8.5 20h2.800L10 23.500l5-5h-2.800l1.6-3z'), rift: line('M12 12c0-1.2 1.8-1.2 1.8.4 0 2-3.6 2.3-4.1-.4-.6-3.3 4.8-4.6 6.6-1 2 4.2-3 8.2-7.3 5.8-5-2.8-4-10.3 1.5-12C15 3.5 19.5 6 21 9.5', 2.1),
  shield: solid('M12 2 4 5v6c0 5.5 3.5 9 8 11 4.5-2 8-5.5 8-11V5z'), swap2: line('M7 7a7 7 0 0 1 11 2M17 17a7 7 0 0 1-11-2M18 4v5h-5M6 20v-5h5', 2.3),
};
ICON.swap2 = ICON.swap2 ?? ICON.swap;
export const icon = (name) => wrap(ICON[name] ?? ICON.star);

/** Falcon in a circle, dragon in a diamond: colour and shape together say which side something belongs to. */
export function crest(team, { size = '' } = {}) {
  const t = TEAMS[team];
  if (!t) return wrap(ICON.crown);
  const back = team === 0 ? '<circle cx="24" cy="24" r="21" fill="#0d2a5c" stroke="#8ec0ff" stroke-width="3"/>' : '<path d="M24 2 46 24 24 46 2 24z" fill="#5c160d" stroke="#ff9a86" stroke-width="3" stroke-linejoin="round"/>';
  return `<svg viewBox="0 0 48 48" aria-hidden="true"${size}>${back}<g transform="translate(${team === 0 ? '11 11.5' : '12.5 12'}) scale(${team === 0 ? 1.08 : 0.96})" color="#fff">${ICON[t.crest]}</g></svg>`;
}

// ---- hats: small drawings, 32 x 32. Replaced by the baked sheet as soon as data/portraits.js names one ------------------
const H = {
  feather: ['#3f8f4f', 'M5 22c2-9 6-13 11-13s9 4 11 13z', '#e9e2c6', 'M18 11C22 4 27 3 30 3c-1 5-5 9-10 10z'],
  straw: ['#e6c25c', 'M9 20c0-8 3-11 7-11s7 3 7 11zM2 22c0-3 28-3 28 0s-28 3-28 0z', '#b5472f', 'M9 17h14v3H9z'],
  pot: ['#8d99a8', 'M6 10h20v11a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z', '#59636f', 'M4 9h24v3H4zM26 14h5v3h-5z'],
  jester: ['#c43d6b', 'M7 24C5 15 3 13 1 13c4-5 11-3 15 3v8z', '#3d7fc4', 'M25 24c2-9 4-11 6-11-4-5-11-3-15 3v8z', '#ffd45c', 'M1 11h4v4H1zM27 11h4v4h-4z'],
  falcon: ['#9a6b43', 'M6 24C5 12 10 6 17 6s11 6 9 18z', '#ffcf4a', 'M22 13l8 3-8 3z', '#1b1b22', 'M16 11h4v4h-4z'],
  flower: ['#c96f43', 'M8 18h16l-2 9H10z', '#4b9b45', 'M15 18V10h2v8z', '#ff6fa8', 'M16 2l3 4 4 1-3 3 1 4-5-2-5 2 1-4-3-3 4-1z'],
  skull: ['#e8e2d0', 'M5 15C5 8 10 5 16 5s11 3 11 10c0 4-2 6-4 7v4H9v-4c-2-1-4-3-4-7z', '#3a3038', 'M9 13h5v5H9zM18 13h5v5h-5z', '#c9bfa5', 'M3 4l5 5-4 2zM29 4l-5 5 4 2z'],
  weathercock: ['#c9a24a', 'M15 14h2v13h-2zM9 19h14v2H9z', '#d3553c', 'M8 14c0-6 5-7 8-4 2-4 6-5 9-3-3 1-3 3-3 5 0 3-6 5-14 2z'],
  snowglobe: ['#bfe6ff', 'M16 3a10 10 0 1 1 0 20 10 10 0 0 1 0-20z', '#6b4a35', 'M7 22h18v5H7z', '#fff', 'M10 18c4-4 8-4 12 0z'],
  banana: ['#ffd83d', 'M6 8c1 11 8 17 20 16-1-2-2-2-3-3C14 21 10 15 9 7z', '#f0b429', 'M9 6c3 9 8 13 17 13 0-2-1-3-2-4C17 14 13 11 12 5z'],
  nest: ['#9b7040', 'M3 18c0 6 6 9 13 9s13-3 13-9z', '#6f4c28', 'M3 17h26v3H3z', '#cfe8ee', 'M10 10a4 5 0 1 1 0 9 4 5 0 0 1 0-9zM19 9a4 5 0 1 1 0 9 4 5 0 0 1 0-9z'],
  sunhat: ['#f0a63b', 'M9 19c0-7 3-10 7-10s7 3 7 10zM0 22c0-4 32-4 32 0s-32 4-32 0z', '#e0605e', 'M9 16h14v3H9z'],
  chicken: ['#fdf7ea', 'M5 16c0-3 4-3 6-1 2-7 5-10 9-9 4 1 4 5 3 8 3 1 4 4 3 7-2 5-7 6-12 5S5 21 5 16z', '#e4452f', 'M18 6l1-4 2 2 2-2 1 4z', '#ffb52e', 'M24 10l5 1-5 3z', '#222', 'M20 9h2v2h-2z'],
  cheese: ['#ffcb3d', 'M3 21 24 7c4 1 6 5 6 9v7H3z', '#e59f1c', 'M9 19h4v3H9zM18 14h4v4h-4zM22 20h4v3h-4z'],
  cake: ['#f6d9e6', 'M5 17h22v9H5z', '#d86a9b', 'M5 15h22v4c-3 3-4-1-7 1s-5-1-8 1-5-1-7-2z', '#ffd45c', 'M15 7h2v8h-2z', '#ff8b2c', 'M16 2c2 2 1 4 0 4s-2-2 0-4z'],
  teapot: ['#6fa8c9', 'M8 12c4-4 12-4 16 0 3 5 1 12-3 13H11c-4-1-6-8-3-13z', '#4b7f9f', 'M24 14l6-3-3 9zM8 14c-6-1-6 8 0 8v-2c-3 0-3-5 0-4zM14 6h4v3h-4z'],
  bucket: ['#9aa7b4', 'M6 11h20l-3 15H9z', '#6c7985', 'M5 9h22v3H5z', '#55b7ff', 'M8 12h16v3c-4 2-10 2-16 0z'],
  beehive: ['#e9b23f', 'M9 24c-3-2-4-5-3-7 0-3 2-4 3-5 1-4 3-7 7-7s6 3 7 7c1 1 3 2 3 5 1 2 0 5-3 7z', '#b97a1e', 'M7 13h18v2H7zM6 19h20v2H6z', '#3a2712', 'M14 21h4v3h-4z'],
  fish: ['#4fb0c9', 'M2 16c5-8 15-9 21-2l7-5c-1 5-1 9 0 14l-7-5C17 25 7 24 2 16z', '#dff4f8', 'M3 17c5 6 13 7 19 2-6 1-13 0-19-2z', '#17242b', 'M8 13h2v2H8z'],
  castle: ['#cbbfa4', 'M6 12h3V9h3v3h2V6h4v6h2V9h3v3h3v14H6z', '#7b5a3c', 'M14 20a2 2 0 0 1 4 0v6h-4z', '#e0523d', 'M16 1l6 2-6 2z'],
  anvil: ['#6d7480', 'M2 11h9V8h18c0 5-4 7-8 8l1 4h4v5H8v-5h4l1-4C8 16 4 15 2 11z', '#98a1ae', 'M11 8h18v2H11z'],
  pie: ['#c98a46', 'M4 16h24l-4 10H8z', '#edbd72', 'M3 15c2-7 24-7 26 0-2 3-4 0-6 2s-4-1-7 1-5-1-7-1-4 1-6-2z', '#8f4b2b', 'M12 11h2v3h-2zM18 11h2v3h-2z'],
  laurel: ['#5aa54a', 'M16 26C7 26 3 20 4 9c3 1 4 3 4 5 1-2 1-4 0-7 4 2 5 5 4 8zM16 26c9 0 13-6 12-17-3 1-4 3-4 5-1-2-1-4 0-7-4 2-5 5-4 8z'],
  crown: ['#ffc93c', 'M4 25 2 9l7 6 7-10 7 10 7-6-2 16z', '#d8463c', 'M14 18h4v4h-4z', '#e0962a', 'M4 24h24v3H4z'],
  golden: ['#ffe071', 'M4 25 2 7l7 7 7-12 7 12 7-7-2 18z', '#ffa51f', 'M4 24h24v4H4z', '#fff', 'M14 16h4v5h-4z'],
};
/** Picture of hat number k. */
export function hatIcon(k) {
  const hat = HATS[k];
  if (HAT_ICONS && hat) {
    const { file, columns } = HAT_ICONS, rows = Math.ceil(HATS.length / columns), at = (n, of) => (of > 1 ? (n / (of - 1)) * 100 : 0);
    return `<i class="ar-hatpic" style="background-image:url(./${String(file).replace(/^\.?\//, '')});background-size:${columns * 100}% ${rows * 100}%;background-position:${at(k % columns, columns)}% ${at(Math.floor(k / columns), rows)}%"></i>`;
  }
  const parts = H[hat?.id] ?? H.feather;
  let body = '';
  for (let i = 0; i < parts.length; i += 2) body += `<path d="${parts[i + 1]}" fill="${parts[i]}" stroke="#17202c" stroke-width="1.1" stroke-linejoin="round"/>`;
  return wrap(body, 32);
}

let serial = 0; // gradients need names of their own: a hidden twin with the same name would leave the visible drawing without colour
const EMBLEM = { fox: 'falcon', rook: 'boom', wren: 'flare', hawk: 'monkey', moss: 'bramble', snowdrop: 'ice', kite: 'rod', raven: 'rift' };
/** Face of a hero: the baked portrait, or a badge with his element until it exists. */
export function heroFace(id, kind = 'face') {
  const file = PORTRAITS[id]?.[kind] ?? PORTRAITS[id]?.face, color = HERO[id]?.color ?? '#DCB97E';
  if (file) return `<img class="ar-face" alt="" draggable="false" src="./${String(file).replace(/^\.?\//, '')}">`;
  const key = 'e' + ++serial;
  return `<svg viewBox="0 0 64 64" class="ar-face" aria-hidden="true"><defs><radialGradient id="${key}" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="#0b1a2b"/></radialGradient></defs><rect width="64" height="64" fill="url(#${key})"/><g transform="translate(14 14) scale(1.5)" color="#fff" opacity=".95">${ICON[EMBLEM[id] ?? 'bow']}</g></svg>`;
}
export const hasBody = (id) => !!PORTRAITS[id]?.body;

// ---- pictures of maps and modes ------------------------------------------------------------------------------------
/** The plan of a map drawn from its own data: walls by height, stands, drums. */
export function mapPlan(id) {
  const map = getMap(id), { x0, x1, z0, z1 } = map.bounds, pad = 4, w = x1 - x0 + pad * 2, d = z1 - z0 + pad * 2, view = Math.max(d, (w * 9) / 16);
  const tone = (h) => (h < 1.3 ? '#a08a63' : h < 2.5 ? '#c9b083' : '#f0dcae');
  let body = '';
  if (map.shape.type === 'oct') {
    const { hx, hz, cut } = map.shape, a = cut - hz, b = cut - hx;
    body += `<path d="M${-a} ${-hz}H${a}L${hx} ${-b}V${b}L${a} ${hz}H${-a}L${-hx} ${b}V${-b}z" fill="#33506b" stroke="#DCB97E" stroke-width=".6"/>`;
  } else body += `<rect x="${x0}" y="${z0}" width="${x1 - x0}" height="${z1 - z0}" rx="1" fill="${map.edge === 'fall' ? '#4c6275' : '#3d5f43'}" stroke="#DCB97E" stroke-width=".6"/>`;
  if (map.segment) for (let x = map.segment; x < x1; x += map.segment) body += `<path d="M${x} ${z0}V${z1}M${-x} ${z0}V${z1}" stroke="#09131E" stroke-width=".35" opacity=".7"/>`;
  for (const s of map.solids) body += s.type === 'cyl' ? `<circle cx="${s.x}" cy="${s.z}" r="${s.r}" fill="${tone(s.h)}"/>` : `<rect x="${s.x0}" y="${s.z0}" width="${s.x1 - s.x0}" height="${s.z1 - s.z0}" rx=".3" fill="${tone(s.h)}"/>`;
  for (const p of map.pads) body += `<circle cx="${p.x}" cy="${p.z}" r="1.5" fill="#E35BB0"/>`;
  map.stands.forEach((s, i) => (body += i === 0 ? `<circle cx="${s.x}" cy="${s.z}" r="2.6" fill="${TEAMS[0].color}" stroke="#fff" stroke-width=".5"/>` : `<path d="M${s.x} ${s.z - 3.2}l3.2 3.2-3.2 3.2-3.2-3.200z" fill="${TEAMS[1].color}" stroke="#fff" stroke-width=".5"/>`));
  return `<svg viewBox="${x0 - pad} ${(z0 + z1) / 2 - view / 2} ${w} ${view}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
}
const hatAt = (id, x, y, s, turn = 0) => {
  const parts = H[id];
  let body = '';
  for (let i = 0; i < parts.length; i += 2) body += `<path d="${parts[i + 1]}" fill="${parts[i]}" stroke="#17202c" stroke-width="1.2" stroke-linejoin="round"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s}) translate(-16 -16)">${body}</g>`;
};
const post = (x, team) => `<path d="M${x - 2} 34h4v50h-4z" fill="#7a5230"/><path d="M${x - 16} 46h32v4h-32zM${x - 16} 62h32v4h-32z" fill="#8d6238"/>` + (team === 0 ? `<circle cx="${x}" cy="82" r="9" fill="#3E8BFF" stroke="#fff" stroke-width="2"/>` : `<path d="M${x} 71l11 11-11 11-11-11z" fill="#FF5A3C" stroke="#fff" stroke-width="2"/>`);
const SCENES = {
  heist: ['#2d6aa8', '#9fd0f2', post(30, 0) + post(130, 1) + hatAt('feather', 30, 34, 0.8, -8) + hatAt('pot', 20, 44, 0.55) + hatAt('cake', 42, 60, 0.55) + hatAt('chicken', 80, 34, 1.05, -14) + hatAt('teapot', 100, 56, 0.6, 20) + hatAt('straw', 130, 34, 0.75, 6)],
  showdown: ['#a7512f', '#ffd9a0', '<path d="M0 74h160v26H0z" fill="#6d5a45"/><path d="M16 74v26M52 74v26M108 74v26M144 74v26" stroke="#3f3226" stroke-width="3"/>' + hatAt('falcon', 42, 48, 1.25, -6) + hatAt('skull', 118, 48, 1.25, 6) + '<g transform="translate(80 48)"><path d="M-13-13 13 13M13-13-13 13" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M-13-13l1 8 7-7zM13-13l-1 8-7-7z" fill="#fff"/></g>'],
  festival: ['#7b3f8c', '#ffc6df', hatAt('straw', 80, 86, 1) + hatAt('bucket', 80, 70, 0.95, 4) + hatAt('cheese', 81, 54, 0.9, -5) + hatAt('teapot', 80, 37, 0.85, 6) + hatAt('crown', 80, 18, 0.95) + '<g fill="#FFC93C"><circle cx="24" cy="26" r="3"/><circle cx="138" cy="36" r="3"/><circle cx="34" cy="66" r="2"/><circle cx="126" cy="70" r="2"/></g><g fill="#7FE0D4"><path d="M44 18l5 3-4 4zM118 16l-5 3 4 4zM20 48l5 3-4 4zM144 56l-5 3 4 4z"/></g>'],
  road: ['#2e5d3b', '#d6efb0', '<path d="M20 100C60 90 20 70 70 62s90-6 74-34" fill="none" stroke="#e8d5a3" stroke-width="9" stroke-linecap="round"/>' + [[24, 92, 0], [58, 70, 1], [100, 58, 2], [138, 40, 3]].map(([x, y, i]) => `<circle cx="${x}" cy="${y}" r="7" fill="${i < 2 ? '#FFC93C' : '#09131E'}" stroke="#fff" stroke-width="2"/>`).join('') + hatAt('crown', 142, 16, 0.7)],
};
function scenePicture(id) {
  const [deep, light, body] = SCENES[id] ?? SCENES.heist, key = 's' + ++serial;
  return `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${key}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${deep}"/><stop offset="1" stop-color="${light}"/></linearGradient></defs><rect width="160" height="100" fill="url(#${key})"/>${body}</svg>`;
}
/** Picture of a mode or a map: the rendered one when it exists. */
export function picture(id, kind) {
  const file = PICTURES[id];
  if (file) return `<img class="ar-pic" alt="" draggable="false" src="./${String(file).replace(/^\.?\//, '')}">`;
  return kind === 'map' ? mapPlan(id) : scenePicture(id);
}

/** The king, for decrees. mood: pleased, bored, outraged. */
export const king = (mood = 'pleased') => `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#5b1730" stroke="#DCB97E" stroke-width="3"/><path d="M17 33c0-10 6-15 15-15s15 5 15 15c0 11-6 19-15 19s-15-8-15-19z" fill="#f2c6a0"/><path d="M16 36c2 16 9 23 16 23s14-7 16-23c-4 4-8 5-10 4-3-2-9-2-12 0-2 1-6 0-10-4z" fill="#fff3df"/><path d="M15 24 12 8l9 7 11-11 11 11 9-7-3 16c-10-4-24-4-34 0z" fill="#FFC93C" stroke="#7a4b12" stroke-width="1.5"/><g fill="#2a1420"><circle cx="25.5" cy="30" r="2.3"/><circle cx="38.5" cy="30" r="2.3"/></g>${mood === 'outraged' ? '<path d="M20 25l8 3M44 25l-8 3" stroke="#2a1420" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="32" cy="45" rx="5" ry="4" fill="#7c1f2e"/>' : mood === 'bored' ? '<path d="M21 26h8M35 26h8" stroke="#2a1420" stroke-width="2.5" stroke-linecap="round"/><path d="M28 45h8" stroke="#7c1f2e" stroke-width="2.5" stroke-linecap="round"/>' : '<path d="M21 25c2-2 5-2 7 0M36 25c2-2 5-2 7 0" fill="none" stroke="#2a1420" stroke-width="2" stroke-linecap="round"/><path d="M26 43c3 5 9 5 12 0z" fill="#7c1f2e"/>'}<circle cx="32" cy="36" r="3" fill="#e79a7c"/></svg>`;
