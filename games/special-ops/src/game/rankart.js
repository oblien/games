// rankart.js: the rank badges, drawn in code: one shape for each tier (told apart by outline and colour, so they
// read at 16 px on the scoreboard), and one to three chevrons under it for the division. Flat fills only: no
// gradient ids, so any number of them can stand on a page.
//
//   rankBadge(index, cls?) -> <span class="rk ..."> with the picture (rank.js index; 0 or anything else: unranked)
//   setBadge(span, index)     draws another rank in the same element; nothing happens when it is the same one

import { rankAt } from './rank.js';

const STAR = (x, y, r) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.43 : r;
    d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1);
  }
  return d + 'Z';
};
// [outline, the half that catches the light, what stands in the middle, anything behind the plate]
const WING = '<path class="w" d="M15 15L1 8l3 9-3-1 4 8-3 0 6 7 7 3ZM49 15l14-7-3 9 3-1-4 8 3 0-6 7-7 3Z"/>';
const ART = {
  iron: ['M14 8H50V30C50 41 42 46 32 50C22 46 14 41 14 30Z', 'M14 8H32V50C22 46 14 41 14 30Z', '<path class="e" d="M23 21h18v5H23ZM23 30h18v5H23Z"/>', ''],
  bronze: ['M12 13L21 7H43L52 13V30C52 41 43 47 32 51C21 47 12 41 12 30Z', 'M12 13L21 7H32V51C21 47 12 41 12 30Z',
    '<path class="e" d="M28.5 38V23c0-4 1.5-7 3.5-9c2 2 3.5 5 3.5 9v15ZM27 40h10v3H27Z"/>', ''],
  silver: ['M32 4L52 14V37L32 51L12 37V14Z', 'M32 4V51L12 37V14Z', '<path class="e" d="' + STAR(32, 27.5, 12.5) + '"/>', ''],
  gold: ['M32 4L50 14V36L32 50L14 36V14Z', 'M32 4V50L14 36V14Z', '<path class="e" d="' + STAR(32, 26.5, 12.5) + '"/>', WING],
  platinum: ['M22 5H42L51 15V33L32 51L13 33V15Z', 'M22 5H32V51L13 33V15Z',
    '<path class="e" d="' + STAR(32, 20.5, 9.5) + 'M21 32l11 7 11-7v5l-11 7-11-7Z"/>', WING],
  diamond: ['M32 2L52 22L32 52L12 22Z', 'M32 2V52L12 22Z', '<path class="e" d="M32 10L42 22H22ZM22 25H42L32 42Z"/>', WING],
  insurgent: ['M32 1L37 10L50 8L48 20L58 27L48 34L50 45L37 44L32 54L27 44L14 45L16 34L6 27L16 20L14 8L27 10Z', 'M32 1V54L27 44L14 45L16 34L6 27L16 20L14 8L27 10Z',
    '<path class="e" fill-rule="evenodd" d="M32 14a13 13 0 1 0 0 26a13 13 0 1 0 0-26ZM32 18a9 9 0 1 1 0 18a9 9 0 1 1 0-18Z"/><path class="e" d="' + STAR(32, 27.5, 7.5) + '"/>', ''],
};
const CHEV = (y) => '<path class="c" d="M20 ' + y + 'l12 5 12-5v3.200l-12 5-12-5Z"/>';
const NONE = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 10H50V32C50 43 42 49 32 54C22 49 14 43 14 32Z" fill="rgba(141,153,163,.12)" '
  + 'stroke="#8D99A3" stroke-width="3" stroke-dasharray="6 4.5"/><path d="M26 25c0-8 12-8 12-.5c0 4.5-6 4.5-6 9.500M32 39.500v1" fill="none" stroke="#8D99A3" stroke-width="3.6" stroke-linecap="round"/></svg>';
const cache = new Map();

function markup(index) {
  const r = rankAt(index);
  if (!r) return NONE;
  if (cache.has(index)) return cache.get(index);
  const a = ART[r.tier.id];
  // division I carries three chevrons, III one; Insurgent needs none
  const n = r.div ? 4 - r.div : 0;
  let ch = '';
  for (let i = 0; i < n; i++) ch += CHEV(51.5 - (n - 1) * 1.5 + i * 4.6 - (n === 3 ? 1 : 0));
  const lift = n ? 'translate(32 0) scale(.88) translate(-32 0)' : 'translate(0 4)';
  const s = '<svg viewBox="0 0 64 64" aria-hidden="true" style="--c:' + r.tier.col + ';--h:' + r.tier.hi + '"><g transform="' + lift + '">' + a[3]
    + '<path class="p" d="' + a[0] + '"/><path class="l" d="' + a[1] + '"/>' + a[2] + '<path class="o" d="' + a[0] + '"/></g>' + ch + '</svg>';
  cache.set(index, s);
  return s;
}

export function setBadge(node, index) {
  const r = rankAt(index);
  const key = r ? r.index : 0;
  if (node.__rk === key) return;
  node.__rk = key;
  node.innerHTML = markup(key);        // this file's own drawing, never anybody's text
  node.title = r ? r.name : 'Unranked';
  node.setAttribute('aria-label', node.title);
  node.setAttribute('role', 'img');
}
export function rankBadge(index, cls) {
  const s = document.createElement('span');
  s.className = 'rk' + (cls ? ' ' + cls : '');
  setBadge(s, index);
  return s;
}
