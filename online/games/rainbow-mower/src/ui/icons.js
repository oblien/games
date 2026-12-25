// All drawings of the interface. White shapes with a thick ink edge, like the icons of the original game (coin, bolt, width,
// strength, speed, pack, star, lock, clock, flame are its drawings). 24 x 24, no emoji.
const INK = '#2a1840';
const svg = (body, box = '0 0 24 24') => `<svg viewBox="${box}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;
/** filled shape with an ink edge */
const s = (d, fill = '#fff', w = 2) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
/** ink line */
const l = (d, w = 2.2, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
/** white line with an ink edge */
const w = (d, inner = 2.4, outer = 5.6, c = '#fff') => l(d, outer) + l(d, inner, c);
const o = (x, y, r, fill = '#fff', e = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${e}"/>`;
const dot = (x, y, r, fill = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

const DRAW = {
  coin: o(12, 12.8, 9.4, '#e08a00') + o(12, 11.4, 9.4, '#ffcf2e') + `<circle cx="12" cy="11.4" r="5.9" fill="#ffe46b" stroke="#e08a00" stroke-width="1.6"/>` + l('M8.2 7.4a6 6 0 0 1 4-1.6', 1.8, '#fff'),
  coins: o(8.6, 14.8, 6.4, '#ffcf2e') + o(15.4, 9.2, 6.8, '#ffe46b') + l('M12.6 6.6a4.2 4.2 0 0 1 3-1.2', 1.6, '#fff') + l('M15.4 6.9v4.6', 2.2, '#c26a00'),
  cash: s('M2.5 7.2 19.8 4.4l1.9 10.4L4.4 17.6z', '#8ff07a') + s('M2.5 9.4h18.6v10.4H2.5z', '#c6ffb4') + o(11.8, 14.6, 2.9, '#fff', 1.8) + dot(5.4, 14.6, 1.1) + dot(18.2, 14.6, 1.1),
  bolt: s('M13.6 2 4.8 13.4h6.1L9.6 22l9.2-12.2h-6.3z'),
  power: s('M13.6 2 4.8 13.4h6.1L9.6 22l9.2-12.2h-6.3z'),
  width: w('M2.8 12h18.4M2.8 12 7 7.8M2.8 12 7 16.2M21.2 12 17 7.8M21.2 12 17 16.2', 2.2, 5),
  wide: s('M2 13.6h20l-1.8 5.6H3.8z') + s('M6.2 13.2 8.4 7h7.2l2.2 6.2z', '#ffd23a') + l('M4.6 19.4l1-2.4M9 19.4l1-2.4M13.4 19.4l1-2.4M17.8 19.4l1-2.4', 1.7) + l('M4 9.2 1.8 11M20 9.2l2.2 1.8', 2),
  speed: w('M4.8 6.4 11 12l-6.2 5.6M12.8 6.4 19 12l-6.2 5.6', 2.4, 5.4),
  strength: s('M3 7.8h3.6v8.4H3zM17.4 7.8H21v8.4h-3.6z') + w('M6.8 12h10.4', 2.2, 4.4),
  pack: l('M9 5.5V4.2a3 3 0 0 1 6 0v1.3', 2) + `<rect x="4.5" y="5.5" width="15" height="16" rx="4.5" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="7.5" y="13" width="9" height="5.5" rx="1.8" fill="#ffe0b8" stroke="${INK}" stroke-width="1.8"/>`,
  star: s('m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z', 'currentColor') + `<path d="M9.4 9.6 12 5.6" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>`,
  lock: l('M8 10.5V8a4 4 0 0 1 8 0v2.5', 2.4) + `<rect x="5" y="10.2" width="14" height="10.5" rx="3" fill="#fff" stroke="${INK}" stroke-width="2"/>` + dot(12, 15.4, 1.7),
  clock: o(12, 12, 9) + l('M12 7v5.2l3.4 2'),
  flame: s('M12 2.5c1 3.4 5.8 5.6 5.8 11a5.8 5.8 0 0 1-11.6 0c0-2.6 1.4-4.2 2.6-5.3.2 1.6.8 2.6 1.8 3 0-3.6.4-6.2 1.4-8.7z', '#ff7a1a') + `<path d="M12 12.4c.8 1.6 2.6 2.4 2.6 4.4a2.6 2.6 0 0 1-5.2 0c0-1.6 1.2-2.6 2.6-4.4z" fill="#ffe14a"/>`,
  bomb: l('M15 7.6c1.2-2.6 3-3.4 5-3', 2.4) + o(10.4, 14, 7.6, '#4a3f78') + `<circle cx="7.8" cy="11.2" r="2" fill="#fff" opacity=".75"/>` + s('m20.4 1.6.7 1.9 1.9.7-1.9.8-.7 1.8-.8-1.8-1.8-.8 1.8-.7z', '#ffd23a', 1.2),
  mole: s('M2.2 20.4c1.2-4 4.6-6 9.8-6s8.6 2 9.8 6z', '#b98556') + s('M6.6 16.6c0-6 1.8-10.8 5.4-10.8s5.4 4.8 5.4 10.8z', '#7a5a4a') + dot(9.8, 10.6, 1.1) + dot(14.2, 10.6, 1.1) + `<ellipse cx="12" cy="13" rx="1.9" ry="1.4" fill="#ff8fb0" stroke="${INK}" stroke-width="1.3"/>`,
  magnet: s('M3.4 3.6h5.4v8.2a3.2 3.2 0 0 0 6.4 0V3.6h5.4v8.2a8.6 8.6 0 0 1-17.2 0z', '#ff4d6a') + s('M3.4 3.6h5.4v3.8H3.4zM15.2 3.6h5.4v3.8h-5.4z', '#fff'),
  leaf: s('M20.8 3.2C10.6 3.4 4.4 7.4 4.4 13.6c0 3.8 2.6 6 6 6C16.8 19.6 20.6 13 20.8 3.2z', '#7be04a') + l('M3 21.6C5.4 16.8 9 12.4 14.4 9.2', 2),
  goose: s('M8.6 21.2c-3 0-5.2-1.4-6.4-4 2 .4 3.4 0 4.4-1 1.4-1.4 1-3.6.4-5.8C6.2 6.8 7.8 3 11.6 3c2.8 0 4.6 1.8 4.8 4.2l4.8 1.4c.6.2.6 1 0 1.2l-5 1.2c.2 2 1.6 2.6 1.6 5.4 0 3-2.6 4.8-5.6 4.8z') + s('m16.2 7.2 5 1.4c.6.2.6 1 0 1.2l-5 1.2z', '#ff983a', 1.6) + dot(12.8, 7.2, 1.3) + l('M10 5.6l3.4-.6', 1.6),
  egg: s('M12 2.4c4 0 7.2 6.2 7.2 11a7.2 7.2 0 0 1-14.4 0c0-4.8 3.2-11 7.2-11z', '#ffcf2e') + l('M9 7.6c-.8 1.4-1.4 2.8-1.6 4.2', 1.8, '#fff'),
  hand: s('M8.4 12.4V5.2a1.7 1.7 0 0 1 3.4 0v5V3.7a1.7 1.7 0 0 1 3.4 0v6.5-4.6a1.6 1.6 0 0 1 3.2 0v9.2c0 4.4-2.6 7-6.6 7-3 0-4.6-1.2-6.2-3.8l-2.6-4.4c-1-1.8 1.4-3.2 2.7-1.8z'),
  loop: w('M7 17.4a7.2 7.2 0 1 1 9.8.2', 2.6, 5.8, '#ff8fe0') + s('m13.4 20.8 2.8-6 4.4 4.6z', '#ff8fe0', 1.8),
  shield: s('M12 2.2 20 5v6.6c0 4.8-3.4 8.2-8 10.2-4.6-2-8-5.4-8-10.2V5z', '#8fd8ff') + l('M12 6.4v10.4', 2, '#fff'),
  crown: s('M3 8.2 7.6 11 12 4.4 16.4 11 21 8.2l-1.8 10.4H4.8z', '#ffd23a') + l('M7.4 15.4h9.2', 1.8, '#c26a00') + dot(12, 4.4, 1.7, '#ff4d8a'),
  fence: s('M3.4 21V8.4L5.8 5l2.4 3.4V21zM9.6 21V8.4L12 5l2.4 3.4V21zM15.8 21V8.4L18.2 5l2.4 3.4V21z') + w('M2.4 12h19.2M2.4 17h19.2', 1.6, 3.8),
  flower: [0, 72, 144, 216, 288].map((a) => `<ellipse cx="12" cy="6.4" rx="3.5" ry="4.2" fill="#ff8fd2" stroke="${INK}" stroke-width="1.8" transform="rotate(${a} 12 12)"/>`).join('') + o(12, 12, 3.2, '#ffe14a', 1.8),
  play: s('M7 4.6v14.8a1.2 1.2 0 0 0 1.8 1l11.6-7.4a1.2 1.2 0 0 0 0-2L8.8 3.6A1.2 1.2 0 0 0 7 4.6z'),
  users: s('M14.4 20.6c.2-3.6 1.6-5.6 4-5.6 2.4 0 4 1.6 4.2 5.6z', '#ffd9ee') + o(17.6, 10.4, 3, '#ffd9ee') + s('M1.6 20.8c.2-4.6 3-7 7.2-7s7 2.4 7.2 7z') + o(8.8, 7.8, 4.4),
  gear: s('M10.2 2.4h3.6l.6 2.7 1.8.8 2.4-1.5 2.5 2.5-1.5 2.4.8 1.8 2.7.6v3.6l-2.7.6-.8 1.8 1.5 2.4-2.5 2.5-2.4-1.5-1.8.8-.6 2.7h-3.6l-.6-2.7-1.8-.8-2.4 1.5-2.5-2.5 1.5-2.4-.8-1.8-2.7-.6V11.7l2.7-.6.8-1.8-1.5-2.4 2.5-2.5 2.4 1.5 1.8-.8z', '#fff', 1.8) + o(12, 13.2, 3.2, '#cfc4f0', 1.8),
  hat: s('M5.4 15.4C5.6 8 8.4 4 12 4s6.4 4 6.6 11.4z', '#ff4d6a') + s('M1.8 15.6c3-1.4 17.4-1.4 20.4 0 1 2.4-4 4-10.2 4s-11.2-1.6-10.2-4z', '#ff8fa8') + dot(12, 4.2, 1.7, '#fff'),
  check: w('M4.6 12.8 9.8 18 19.6 6.8', 3.2, 6.4),
  x: w('M6 6l12 12M18 6 6 18', 3, 6.2),
  plus: w('M12 5v14M5 12h14', 3, 6.2),
  left: w('M15 4.8 8 12l7 7.2', 3.2, 6.4),
  right: w('M9 4.8 16 12l-7 7.2', 3.2, 6.4),
  up: w('M5 15l7-7 7 7', 3.2, 6.4),
  horn: s('M3 9.4h4.6L17.4 4v15l-9.8-5.4H3z', '#ffd23a') + l('M20 8.6c1.6 1.8 1.6 4 0 5.8', 2.2) + s('M5.4 13.8h3.4l1 5.8H6.6z', '#ffb21a'),
  dash: s('M10.6 5.2 21.6 12 10.6 18.8v-4L3.8 18.8V5.2l6.8 4z', '#fff') + l('M1.6 8.6v6.8', 2.4),
  home: s('M12 3.2 21.6 11h-2.4v9.2H4.8V11H2.4z', '#ffe7c2') + s('M9.6 20.2v-6h4.8v6z', '#ff8fa8', 1.8),
  stall: s('M4.4 10h15.2v10.6H4.4z', '#ffe7c2') + s('M3 4h18l1.4 6a2.6 2.6 0 0 1-5 .8 2.8 2.8 0 0 1-5.4 0 2.8 2.8 0 0 1-5.4 0 2.6 2.6 0 0 1-5-.8z', '#ff4d6a') + l('M8.6 4.4 7.8 10M15.4 4.4l.8 5.6', 2, '#fff') + s('M9.4 20.6v-5.4h5.2v5.4z', '#fff', 1.6),
  again: w('M5 12.6a7.2 7.2 0 1 0 2.4-5.8', 2.6, 5.8) + s('M3.4 3.4 4.4 10l6-2.6z', '#fff', 1.8),
  smile: o(12, 12, 9.4, '#ffe14a') + dot(8.6, 9.8, 1.5) + dot(15.4, 9.8, 1.5) + s('M6.8 13.4h10.4c-.4 3-2.4 4.6-5.2 4.6s-4.8-1.6-5.2-4.6z', '#7a1f3a', 1.6),
  bot: l('M12 6.6V3.4', 2.2) + dot(12, 3, 1.8) + `<rect x="3.6" y="6.6" width="16.8" height="13.6" rx="4.6" fill="#d9d3f0" stroke="${INK}" stroke-width="2"/>` + o(8.6, 12.6, 1.9, '#7dfcff', 1.6) + o(15.4, 12.6, 1.9, '#7dfcff', 1.6) + l('M9.6 17h4.8', 1.8),
  eye: s('M1.8 12C4.4 7.6 7.8 5.4 12 5.4s7.6 2.2 10.2 6.6c-2.6 4.4-6 6.6-10.2 6.6S4.4 16.4 1.8 12z') + o(12, 12, 3.6, '#4fc8ff', 1.8) + dot(12, 12, 1.5),
  shake: `<rect x="7" y="5" width="10" height="14" rx="2.5" fill="#fff" stroke="${INK}" stroke-width="2"/>` + l('M3.5 8.5v7M20.5 8.5v7'),
  motion: o(14.6, 12, 6.6) + l('M1.8 8h4.4M1.4 12h4M1.8 16h4.4'),
  pattern: `<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="4.4" fill="#ff8fe0" stroke="${INK}" stroke-width="2"/>` + dot(8.4, 8.4, 1.8) + dot(15.6, 8.4, 1.8) + dot(12, 12, 1.8) + dot(8.4, 15.6, 1.8) + dot(15.6, 15.6, 1.8),
  trophy: l('M7 5.4H3.6c0 4 1.6 6 4.6 6.2M17 5.4h3.4c0 4-1.6 6-4.6 6.2', 2.2) + s('M6.8 3h10.4c0 6-1.6 10.2-5.2 10.2S6.8 9 6.8 3z', '#ffd23a') + s('M10.4 13.2h3.2v3.6h-3.2zM7.4 16.8h9.2V21H7.4z', '#ffb21a'),
  rainbow: ['#ff4d6a|9.6', '#ff9f1c|8', '#ffe14a|6.4', '#6fe03a|4.8', '#4fc8ff|3.2'].map((q) => q.split('|')).map(([c, r]) => `<path d="M${12 - r} 17.6a${r} ${r} 0 0 1 ${2 * r} 0" fill="none" stroke="${c}" stroke-width="1.9"/>`).join('') + l('M1.6 17.6a10.4 10.4 0 0 1 20.8 0M9.8 17.6a2.2 2.2 0 0 1 4.4 0', 1.6) + s('M1.2 19.6a2.6 2.6 0 0 1 4.6-1.4 2.2 2.2 0 0 1 3 2.2H2zM15.2 20.4a2.2 2.2 0 0 1 3-2.2 2.6 2.6 0 0 1 4.6 1.4l-.8.8z', '#fff', 1.6),
  dandelion: l('M12 22V12', 2.4) + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M12 9V2.6" stroke="#fff" stroke-width="2.6" stroke-linecap="round" transform="rotate(${a} 12 9)"/>`).join('') + o(12, 9, 3.4, '#ffd23a', 1.8),
  weed: l('M12 22v-9', 2.6) + s('M12 14.6C6 15.4 2.8 12.6 2.4 7.4c5 0 8.8 2 9.6 7.2zM12 14.6c6 .8 9.2-2 9.6-7.2-5 0-8.8 2-9.6 7.2z', '#8a5cd8') + o(12, 8.4, 3.2, '#ff4d8a', 1.8),
  gate: s('M3 21V6l2.4-2.6L7.8 6v15zM16.2 21V6l2.4-2.6L21 6v15z', '#ffe7c2') + w('M8.6 9.4l7 3.2M8.6 15.4l7 3.2', 1.8, 4),
  wrench: s('M20.8 6.6 17.2 10l-3-.4-.4-3L17.4 3a5.6 5.6 0 0 0-7.4 7.2L3 17.2a2.6 2.6 0 0 0 3.8 3.8l7-7a5.6 5.6 0 0 0 7-7.4z', '#d9d3f0'),
  swap: w('M4 8.4h14M14.4 4.6l4 3.8-4 3.8M20 15.6H6M9.6 11.8l-4 3.8 4 3.8', 2, 4.8),
  dice: `<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="4.6" fill="#fff" stroke="${INK}" stroke-width="2"/>` + dot(8.2, 8.2, 1.7) + dot(15.8, 8.2, 1.7) + dot(12, 12, 1.7) + dot(8.2, 15.8, 1.7) + dot(15.8, 15.8, 1.7),
  thumb: s('M8.6 21.4c-2.4-2.4-4.8-5.4-4-6.8.9-1.4 2.8-.6 4 .8V5a2.2 2.2 0 0 1 4.4 0v6l4.6 1c1.9.4 2.8 1.8 2.4 3.8l-1 5.6z'),
  mower: s('M3 14.4h14.6l2.6 3H3z', '#ff4d6a') + s('M5.4 14.4 7 9.2h6.4l1.4 5.2z', '#ffd23a') + w('M14 10.6 20.6 4.4', 1.8, 4.2) + o(6.6, 18.4, 2.6, '#fff', 1.8) + o(15.4, 18.4, 2.6, '#fff', 1.8),
  revenge: s('m12 2.4 2.4 5 5.4-1.4-1.6 5.4 4.2 3.4-5.2 1.8.2 5.4L12 18.8 6.6 22l.2-5.4-5.2-1.8 4.2-3.4L4.2 6l5.4 1.4z', '#ff4d6a') + l('M8.6 10.6l2.4 1.2M15.4 10.6 13 11.8M9.6 15.2c1.4-1.2 3.4-1.2 4.8 0', 1.8, '#fff'),
  away: s('M3 4.6h8L4.6 13H12', 'none', 2.4) + s('M14 11h6.6l-5.4 7.4H21', 'none', 2.2),
};
/** Emblems of the eight lawn colours: one plain shape in currentColor, so they read on 14 px. */
const e = (d) => `<path fill="currentColor" d="${d}"/>`;
const EMBLEM = {
  flower: [0, 72, 144, 216, 288].map((a) => `<ellipse cx="12" cy="5.8" rx="4" ry="4.8" fill="currentColor" transform="rotate(${a} 12 12)"/>`).join('') + '<circle cx="12" cy="12" r="2.8" fill="var(--c,#e85fd8)"/>',
  drop: e('M12 1.8c4 5 7.6 8.8 7.6 13a7.6 7.6 0 0 1-15.2 0c0-4.2 3.6-8 7.6-13z'),
  sun: '<circle cx="12" cy="12" r="5.6" fill="currentColor"/><path d="M12 1.6v3M12 19.4v3M1.6 12h3M19.4 12h3M4.6 4.6l2.2 2.2M17.2 17.2l2.2 2.2M19.4 4.6l-2.2 2.2M6.8 17.2l-2.2 2.2" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  grapes: [[6.4, 9.6], [12, 9.6], [17.6, 9.6], [9.2, 14.6], [14.8, 14.6], [12, 19.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="currentColor"/>`).join('') + '<path d="M12 6.4c0-2.4 1.4-4 4-4.6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/>',
  heart: e('M12 21.4C6.4 17 2 13.2 2 8.4 2 5 4.6 2.8 7.4 2.8c1.9 0 3.6 1 4.6 2.6 1-1.6 2.7-2.6 4.6-2.6C19.4 2.8 22 5 22 8.4c0 4.8-4.4 8.6-10 13z'),
  anchor: '<path d="M12 8v13M4 13.4c.6 4.6 3.6 7.4 8 7.6 4.4-.2 7.4-3 8-7.6M7.4 11.6h9.2" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="12" cy="5" r="3" fill="none" stroke="currentColor" stroke-width="2.6"/>',
  orange: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.8"/><path d="M12 5.6v12.8M5.6 12h12.8M7.5 7.5l9 9M16.5 7.5l-9 9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  cloud: e('M6.6 19.4a5 5 0 0 1-.6-10A6.4 6.4 0 0 1 18 8.2a5.6 5.6 0 0 1-.6 11.2z'),
};

const has = (t, k) => Object.prototype.hasOwnProperty.call(t, k);
const made = {};
/** Markup of a drawing by name. Unknown names show a star, so a new table entry never breaks a screen. */
export const icon = (name) => (made[name] ??= svg(has(DRAW, name) ? DRAW[name] : DRAW.star));
export const emblem = (name) => (made['e:' + name] ??= svg(has(EMBLEM, name) ? EMBLEM[name] : EMBLEM.sun));

// ---- faces of the eight gardeners, for chips and results while no 3D portrait exists ---------------------------------------

const f = (d, fill, sw = 2.6) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
const c = (x, y, r, fill, sw = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${sw}"/>`;
const eyes = (y = 27, d = 6.5, r = 2.4) => dot(24 - d, y, r) + dot(24 + d, y, r) + dot(24 - d + 0.8, y - 0.9, 0.8, '#fff') + dot(24 + d + 0.8, y - 0.9, 0.8, '#fff');
const grin = (y = 32.5, k = 5) => `<path d="M${24 - k} ${y}q${k} ${k * 1.2} ${2 * k} 0z" fill="#7a1f3a" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
const cheeks = (y = 31) => `<circle cx="13.6" cy="${y}" r="2.4" fill="#ff6b8a" opacity=".55"/><circle cx="34.4" cy="${y}" r="2.4" fill="#ff6b8a" opacity=".55"/>`;
const SKIN = '#ffd9b0', DARK = '#c98a5c';
const FACES = {
  pip: c(24, 27, 14, SKIN) + eyes() + grin() + cheeks() + f('M9 22c0-10 6-15.4 15-15.4S39 12 39 22z', '#ff3d5a') + f('M6.6 22.4c6-3 28.8-3 34.8 0 .6 3-7.4 4-17.4 4s-18-1-17.4-4z', '#ff6f86') + c(24, 7, 2.6, '#fff', 2),
  nana: c(24, 27.4, 14, '#ffe2c6') + cheeks(32) + [[10, 17], [16, 10.4], [24, 8], [32, 10.4], [38, 17]].map(([x, y]) => c(x, y, 5.2, '#cfd4ff')).join('') + c(17, 27, 6.4, '#e9fbff') + c(31, 27, 6.4, '#e9fbff') + l('M23.4 27h1.2', 2.6) + dot(17.6, 27.4, 2.6) + dot(30.4, 27.4, 2.6) + grin(35, 3.8),
  dom: c(24, 28, 14, SKIN) + eyes(26.6) + f('M12.6 32c3-4 8.4-3.4 11.4-.8 3-2.6 8.4-3.2 11.4.8-3 3.4-8.4 3.6-11.4 1.4-3 2.2-8.4 2-11.4-1.4z', '#5a3420', 2.2) + f('M12.6 19.4c.4-8 4.4-12.8 11.4-12.8s11 4.8 11.4 12.8z', '#ffd76a') + f('M2.6 19.8c8-3.2 34.8-3.2 42.8 0 1 3.2-10.8 4.4-21.4 4.4S1.6 23 2.6 19.8z', '#ffc23a') + l('M13 17.4c6-1.6 16-1.6 22 0', 3, '#e0415f'),
  doc: c(24, 25.4, 15, SKIN) + l('M22 8.8c-1.4-3 .6-5 2.4-3.6M26.4 9.6c.4-3 3-4.2 4-2.2', 2) + f('M6.8 24.4h34.4', '#4a3f78', 5) + c(16.8, 24.8, 6.6, '#9af0b4') + c(31.2, 24.8, 6.6, '#9af0b4') + dot(17.4, 25.4, 2.2) + dot(30.6, 25.4, 2.2) + l('M13.8 21.8l2.6-1.4M28.2 21.8l2.6-1.4', 1.6, '#fff') + grin(34.4, 4.4),
  suki: f('M16 16.4C15 8 18 2.4 24 2c6 .4 9 6 8 14.4z', '#3ddc6a') + l('M20.4 12.6 19.8 6M24 12V4.6M27.6 12.6 28.2 6', 1.8) + c(24, 28, 13.6, DARK) + eyes(27.4) + l('M14.6 22.4l5 1M33.4 22.4l-5 1', 2.4) + grin(33.4, 5.4) + c(10.4, 31, 1.8, '#ffd23a', 1.6) + c(37.6, 31, 1.8, '#ffd23a', 1.6),
  captain: c(24, 26, 14.4, SKIN) + f('M8.8 21.4c4.4-2.6 11-2.6 15.2.4 4.2-3 10.8-3 15.2-.4 0 7-3.4 10.2-8 10.2-3.6 0-5.8-1.8-7.2-4.4-1.4 2.6-3.6 4.4-7.2 4.4-4.6 0-8-3.2-8-10.2z', '#3a7bff') + `<ellipse cx="17" cy="25.4" rx="3.4" ry="2.8" fill="#fff"/><ellipse cx="31" cy="25.4" rx="3.4" ry="2.8" fill="#fff"/>` + dot(17.6, 25.6, 1.6) + dot(30.4, 25.6, 1.6) + grin(35.2, 4.4) + f('M10.4 17.4C12 10 17 7 24 7s12 3 13.6 10.4C33 14 15 14 10.4 17.4z', '#8a5a34'),
  fen: c(14, 13.6, 7.4, '#7be04a') + c(34, 13.6, 7.4, '#7be04a') + f('M7 27.4C7 18.6 14 14.4 24 14.4s17 4.2 17 13C41 36 34 41 24 41S7 36 7 27.4z', '#8cf04a') + c(14, 13.6, 4, '#fff', 2) + c(34, 13.6, 4, '#fff', 2) + dot(14.6, 14, 2) + dot(33.4, 14, 2) + `<path d="M13 29.4c5.6 5.4 16.4 5.4 22 0" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>` + cheeks(26),
  robo: f('M36 22.4 44.4 15l2 2.4L38.6 28z', '#9fd6ff') + `<rect x="8.6" y="13" width="29" height="27" rx="8" fill="#c7e6ff" stroke="${INK}" stroke-width="2.6"/>` + f('M14 13c1-6 5-8.6 9.4-8.6s8.4 2.6 9.4 8.6z', '#9fd6ff') + c(17.4, 25.4, 5, '#2a1840') + c(29.4, 25.4, 5, '#2a1840') + dot(18.4, 24.2, 2, '#7dfcff') + dot(30.4, 24.2, 2, '#7dfcff') + l('M17.4 34.4h12M21 32.4v4M25.6 32.4v4', 2),
};
export const face = (id) => (made['f:' + id] ??= svg(has(FACES, id) ? FACES[id] : FACES.pip, '0 0 48 48'));

/** The game's logo: a mower inside the title is drawn with these letters, see title.js. */
export const RAINBOW = ['#ff4d6a', '#ff8a1f', '#ffd21f', '#6fe03a', '#2fd0ff', '#5d7bff', '#c06bff'];
