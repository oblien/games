// The Looks screen: coat, collar, raincoat, wings, poof, ghost, taunt and title. Locked things show how to get them.
import { AWARDS, COATS, LOOK_KEYS, LOOK_LISTS, levelOf } from '../core/tables.js';
import { TEXT, fill } from '../strings.js';
import { css, el, onTap } from './dom.js';
import { catFace, icon } from './icons.js';
import { iconButton } from './menus.js';
import { NO_TITLE, TITLE_AFTER, unlocked } from './profile.js';

const L = TEXT.looks;
/** Small drawings for the things that are not a coat. Colours say what it is, the name does the rest. */
const SWATCH = {
  collar: ['#d9c7b0', '#e2475f', '#59b6e8', '#ef8a3d', '#ffc531'], raincoat: ['#ffd426', '#ff9ec4', '#e8453c', '#7f93a8'], wings: ['#fff1dc', '#f58ad0', '#6a5a86', '#e8534a'], poof: ['#cdb79a', '#ffffff', '#ff7ac6'], ghost: ['#bfe9ff', '#ffffff'],
};
const DRAW = {
  collar: (c, i) => '<path d="M10 24q22 18 44 0l3 9q-25 20-50 0z" fill="' + c + '"/>' + (i === 1 ? '<path d="M32 40 16 30v20zM32 40l16-10v20z" fill="' + c + '" stroke="#2a1420" stroke-width="2"/>' : i === 4 ? '<circle cx="32" cy="46" r="8" fill="#ffe28a" stroke="#8a5a10" stroke-width="2.5"/>' : i === 2 ? '<path d="M20 47q10-9 20 0l7-5v11l-7-5q-10 8-20-1z" fill="#fff"/>' : i === 3 ? '<path d="M38 38l10 20h-11l-6-18z" fill="' + c + '"/>' : ''),
  raincoat: (c, i) => '<path d="M20 14h24l12 40H8z" fill="' + c + '"/><path d="M32 14v40" stroke="#0004" stroke-width="2.5"/>' + (i === 1 ? '<g fill="#fff"><circle cx="22" cy="28" r="3.5"/><circle cx="42" cy="26" r="3.5"/><circle cx="20" cy="44" r="3.5"/><circle cx="44" cy="44" r="3.5"/></g>' : i === 2 ? '<g fill="#241019"><circle cx="22" cy="28" r="4"/><circle cx="42" cy="30" r="4"/><circle cx="20" cy="45" r="4"/><circle cx="45" cy="47" r="4"/></g>' : i === 3 ? '<path d="M14 48l5-7 5 7 5-7 5 7 5-7 5 7 5-7 4 7v6H10z" fill="#fff"/>' : ''),
  wings: (c, i) => (i === 3 ? '<path d="M6 34a26 24 0 0 1 52 0q-6-5-10 0-6-5-16 0-10-5-16 0-5-5-10 0z" fill="' + c + '"/><path d="M32 10v40q0 6-6 5" stroke="#5a3a2a" stroke-width="3" fill="none"/>' : '<path d="M30 40C24 16 12 12 3 14c1 12 8 26 27 28zM34 40C40 16 52 12 61 14c-1 12-8 26-27 28z" fill="' + c + '" stroke="#2a1420" stroke-width="2"/>' + (i === 1 ? '<g fill="#ffe28a"><circle cx="15" cy="24" r="4"/><circle cx="49" cy="24" r="4"/></g>' : '')),
  poof: (c, i) => (i === 2 ? ['#ff5d5d', '#ffd23f', '#4aa8ff', '#5ed66b', '#c77dff'].map((k, n) => '<rect x="' + (12 + ((n * 17) % 40)) + '" y="' + (12 + ((n * 23) % 38)) + '" width="8" height="8" fill="' + k + '" transform="rotate(' + n * 31 + ' 32 32)"/>').join('') : '<g fill="' + c + '"><circle cx="22" cy="34" r="13"/><circle cx="38" cy="26" r="14"/><circle cx="44" cy="42" r="11"/><circle cx="30" cy="46" r="10"/></g>'),
};
export const swatch = (key, i, coat) => {
  if (key === 'coat') return catFace(i);
  if (key === 'ghost') return i === 1 ? '<svg viewBox="0 0 64 64"><path d="M10 56V28a22 22 0 0 1 44 0v28l-9-7-8 7-7-7-8 7-7-6z" fill="#fff"/><ellipse cx="24" cy="30" rx="4" ry="6" fill="#2a1420"/><ellipse cx="40" cy="30" rx="4" ry="6" fill="#2a1420"/></svg>' : catFace(coat, { form: 'ghost' });
  if (DRAW[key]) return '<svg viewBox="0 0 64 64">' + DRAW[key](SWATCH[key][i] ?? '#ccc', i) + '</svg>';
  return icon(key === 'taunt' ? 'taunt' : (AWARDS[i]?.icon ?? 'star'));
};

/** @param {{parent:HTMLElement, profile:any, onPick:(key:string, i:number) => void, onHear:(taunt:number) => void, onClose:() => void}} o */
export function openLooks({ parent, profile, onPick, onHear, onClose }) {
  const modal = el('rt-modal', parent), sheet = el('rt-sheet rt-panel', modal), head = el('rt-sheet-h', sheet), h = el('rt-h', head, 'b'), top = el('rt-me', sheet), tabs = el('rt-tabs', sheet), body = el('rt-look', sheet), grid = el('rt-grid', body);
  let tab = 'coat', open = true;
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  h.append(L.title);
  const close = () => {
    if (!open) return;
    open = false;
    window.removeEventListener('keydown', key, true);
    modal.remove();
    onClose();
  };
  const key = (e) => e.key === 'Escape' && (e.stopPropagation(), close());
  window.addEventListener('keydown', key, true);
  iconButton(head, 'x', TEXT.play.close, close);
  modal.addEventListener('click', (e) => e.target === modal && close());
  const face = el('rt-face', top), info = el('', top), lvA = el('', info, 'b'), bar = el('', info, 'i'), lvB = el('rt-dim', info, 'small'), stats = el('rt-dim', info, 'small');
  function draw() {
    const p = profile.value, lv = levelOf(p.xp), chosen = (k) => (k === 'coat' ? p.coat : p.looks[k]);
    face.innerHTML = catFace(p.coat);
    lvA.textContent = fill(L.level, { n: lv.level }) + (p.looks.title !== NO_TITLE && AWARDS[p.looks.title] ? '  ' + AWARDS[p.looks.title].name : '');
    css(bar, '--v', (lv.into / lv.need).toFixed(3));
    lvB.textContent = fill(L.next, { n: lv.need - lv.into, next: lv.level + 1 });
    stats.textContent = fill(L.stats, { wins: p.wins, rounds: p.rounds });
    tabs.replaceChildren();
    for (const k of LOOK_KEYS) {
      const b = el('rt-pick', tabs, 'button');
      b.append(L.group[k]);
      b.setAttribute('aria-checked', String(k === tab));
      onTap(b, () => ((tab = k), draw()));
    }
    grid.replaceChildren();
    const add = (i, name, art, why) => {
      const b = el('rt-pick', grid, 'button', '<span class="rt-face">' + art + '</span>'), ok = unlocked(p, tab, i);
      el('', b, 'span').append(name);
      if (!ok) el('', b, 'small', icon('lock')).append(why);
      b.disabled = !ok;
      b.setAttribute('aria-checked', String(chosen(tab) === i));
      onTap(b, () => {
        onPick(tab, i);
        if (tab === 'taunt') onHear(i);
        draw();
      });
    };
    if (tab === 'title') add(NO_TITLE, L.none, icon('paw'), '');
    LOOK_LISTS[tab].forEach((row, i) => add(i, row.name, swatch(tab, i, p.coat), tab === 'title' ? (p.awards[row.id] ?? 0) + '/' + TITLE_AFTER : fill(L.locked, { n: row.level })));
  }
  draw();
  return { close, draw, coats: COATS.length };
}
