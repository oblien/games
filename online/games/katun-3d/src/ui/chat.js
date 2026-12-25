// UI. Quick chat: a small button, six phrases, a dance. Keys 1 to 6 work without opening it, C opens it.
import { SAY } from '../protocol.js';
import { svg } from './icons.js';
import { appear, bump, el, flag, html, shake, text } from './dom.js';
import { CHAT, SETTINGS } from '../strings.js';

const ICON = ['sos', 'here', 'truce', 'heart', 'laugh', 'sorry'];
const ART = { sos: 'bell', here: 'people', truce: 'hand', heart: 'heart', laugh: 'burst', sorry: 'slipper' };
/** Nobody hears a phrase more often than this */
const PAUSE = 900;

/** @param {{layer:HTMLElement, sound:any, onSay:(id:number)=>void, onDance:()=>void, onSettings:()=>void}} o */
export function createChat({ layer, sound, onSay, onDance, onSettings }) {
  const root = el('k-chat', layer), button = el('k-chat-b', root, 'button'), tray = el('k-tray', root);
  let open = false, at = -1e9, closeAt = 0;
  button.setAttribute('aria-label', CHAT.open);
  button.setAttribute('aria-expanded', 'false');
  html(button, svg('chat'));
  tray.setAttribute('role', 'group');
  tray.setAttribute('aria-label', CHAT.title);
  tray.hidden = true;
  const entry = (icon, words, cap, fn, cls = '') => {
    const b = el('k-tray-b' + cls, tray, 'button');
    html(el('k-tray-i', b, 'i'), svg(icon));
    text(el('', b, 'span'), words);
    if (cap) text(el('', b, 'kbd'), cap);
    // A press must not take the keyboard away from the game.
    b.addEventListener('mousedown', (e) => e.preventDefault());
    b.addEventListener('click', () => (fn(b), b.blur()));
    return b;
  };
  function toggle(on = !open) {
    if (on === open) return;
    open = on;
    closeAt = performance.now() + 6000;
    flag(tray, 'hidden', !on);
    button.setAttribute('aria-expanded', String(on));
    if (on) appear(tray, 'translateY(-10px) scale(.9)');
    sound.ui(on ? 'open' : 'close');
  }
  function say(id) {
    const now = performance.now();
    if (!SAY[id]) return false;
    if (now - at < PAUSE) return void shake(button), false;
    at = now;
    onSay(id);
    bump(button, 1.2);
    if (open) toggle(false);
    return true;
  }
  SAY.forEach((phrase, i) => entry(ART[ICON[i]] ?? 'chat', phrase, String(i + 1), () => say(i)));
  entry('dance', CHAT.dance, 'G', () => (onDance(), toggle(false)));
  entry('gear', SETTINGS.title, '', () => (toggle(false), onSettings()), ' k-tray-s');
  button.addEventListener('mousedown', (e) => e.preventDefault());
  button.addEventListener('click', () => (toggle(), button.blur()));
  return {
    root, say, toggle,
    get open() {
      return open;
    },
    update(now) {
      if (open && now > closeAt && !tray.matches(':hover')) toggle(false);
    },
    show: (on) => (flag(root, 'hidden', !on), !on && open && toggle(false)),
  };
}
