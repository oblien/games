// How shared/stage.js looks in this game. Owned by ui.
import { TEXT } from '../data/strings.js';
import { icon } from './icons.js';

/** The shop sign of the title: awning, board, and the price tag of the original logo instead of the O. */
function sign() {
  if (!globalThis.document) return undefined;
  const n = document.createElement('div');
  n.className = 'sc-sign';
  n.innerHTML = '<i class="sc-awn"></i><div class="sc-board1"><div class="sc-word"><span>ST</span><span class="sc-tag"><b>$</b></span><span>RE</span></div><div class="sc-word">CLERK</div></div><i class="sc-lamp"></i><i class="sc-lamp"></i>';
  const hen = document.createElement('span');
  hen.className = 'sc-mascot';
  hen.innerHTML = icon('hen');
  const line = document.createElement('div');
  line.className = 'sc-since';
  line.textContent = TEXT.since;
  n.append(hen, line);
  return n;
}

export const STAGE = {
  title: TEXT.title, tagline: TEXT.tagline, skin: 'comic', art: { background: 'scene', logo: sign() },
  fonts: { display: "'Bagel Fat One', Fredoka, sans-serif", body: 'Fredoka, sans-serif' },
  vars: {
    '--st-accent': '#ffc83d', '--st-accent2': '#ff4f9a', '--st-on': '#17161c', '--st-ink': '#17161c', '--st-line': '#17161c', '--st-dim': '#6a6472', '--st-panel': '#fffbf1', '--st-panel2': '#fff4de', '--st-hud': '#fffbf1', '--st-hud-ink': '#17161c',
    '--st-bg': '#1fa7a0', '--st-bg2': '#127a76', '--st-good': '#9be15d', '--st-bad': '#ff4f9a', '--st-warn': '#ff8a3d', '--st-info': '#4fc3ff', '--st-focus': '#ff4f9a', '--st-scrim': 'none', '--st-dw': '400',
  },
  strings: {
    friends: TEXT.friends, how: TEXT.how, joining: TEXT.joining, joiningSub: TEXT.joiningSub, reconnecting: TEXT.reconnecting, reconnectingSub: TEXT.reconnectingSub,
    hostAway: TEXT.hostAway.replace(/ for \{name\}/, ''), hostAwaySub: TEXT.hostAwaySub, settings: TEXT.settings, done: 'Got it',
  },
};
