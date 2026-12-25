// Everything that shows up for a moment: the one big callout, the feed, floating numbers, 3-2-1, the arrival card.
// One big callout at a time. What concerns nobody in particular goes into the feed, so the screen stays calm.
import { el, drawn, play, style, flag } from './dom.js';
import { icon } from './icons.js';
import { inkOn } from './util.js';

const RAINBOW = ['#ff5a76', '#ff9a2e', '#ffd91a', '#7be04a', '#3fd4ff', '#7a93ff', '#d08bff'];
const TONES = { good: '#a8f56a', gold: '#ffd91a', bad: '#ff6a7a', info: '#8fe3ff', white: '#ffffff' };

export function createMoments(host, { calm }) {
  const box = el('div', 'moments'), feedBox = el('div', 'feed');
  box.setAttribute('role', 'status');
  feedBox.setAttribute('aria-hidden', 'true');
  host.append(box);
  let shown = null, number = null, intro = null, pops = 0;

  /** Letters that jump in one by one. */
  function letters(text, tone) {
    const word = el('b', 'big');
    let i = 0;
    for (const part of String(text).split(' ')) {
      const w = el('span', 'w');
      for (const c of part) {
        const n = el('span', 'l', c);
        n.style.setProperty('--i', i);
        if (tone === 'rainbow') n.style.color = RAINBOW[i % RAINBOW.length];
        w.append(n);
        i++;
      }
      word.append(w, ' ');
    }
    return word;
  }
  const units = (text, wrap) => {
    const words = String(text).split(' '), long = Math.max(...words.map((q) => q.length));
    return wrap && text.length > 12 ? Math.max(long, Math.ceil(text.length / 2) + 1) : text.length;
  };
  /**
   * The big callout. Newest wins, unless a more important one just appeared.
   * @param {string} text
   * @param {{sub?:string, tone?:string, ms?:number, level?:number, icon?:string, size?:number}} [o] level 0 small talk, 1 normal, 2 must be seen
   */
  function call(text, o = {}) {
    const now = performance.now(), level = o.level ?? 1;
    if (shown && shown.level > level && now - shown.at < 900) return false;
    end();
    const n = el('div', 'callout');
    n.style.setProperty('--n', Math.max(6, units(text, host.closest('.st')?.dataset.form === 'tall')));
    n.style.setProperty('--size', o.size ?? (level > 1 ? 1.12 : level ? 1 : 0.78));
    n.style.setProperty('--c', TONES[o.tone] ?? o.tone ?? TONES.gold);
    n.append(letters(text, o.tone));
    if (o.icon) n.prepend(drawn(icon(o.icon), 'ic callout-ic'));
    if (o.sub) n.append(el('small', 'callout-sub', o.sub));
    box.append(n);
    const me = (shown = { n, at: now, level, timer: setTimeout(() => shown === me && end(), o.ms ?? 1200) });
    return true;
  }
  function end() {
    if (!shown) return;
    const { n, timer } = shown;
    clearTimeout(timer);
    shown = null;
    n.dataset.out = '';
    setTimeout(() => n.remove(), calm() ? 0 : 200);
  }

  /** One line of the feed. parts: strings or { name, color } */
  function feed(parts, { ms = 2600, tone, me } = {}) {
    const line = el('div', 'feed-l');
    if (tone) line.style.setProperty('--c', tone);
    if (me) line.dataset.me = '';
    for (const p of parts) {
      if (p?.icon) line.append(drawn(icon(p.icon)));
      else if (p && typeof p === 'object') {
        const n = el('span', 'who', p.name);
        n.style.setProperty('--c', p.color);
        n.style.setProperty('--on', inkOn(p.color));
        line.append(n);
      } else line.append(el('span', '', p));
    }
    feedBox.append(line);
    const drop = () => {
      if ('out' in line.dataset) return;
      line.dataset.out = '';
      setTimeout(() => line.remove(), 200);
    };
    setTimeout(drop, ms);
    const alive = [...feedBox.children].filter((q) => !('out' in q.dataset));
    if (alive.length > 2) {
      alive[0].dataset.out = '';
      alive[0].remove();
    }
  }

  /** Number or word that rises from a place on the screen. */
  function pop(x, y, message, { tone = 'gold', big, icon: pic } = {}) {
    if (pops > 14) return;
    pops++;
    const n = el('div', 'pop' + (big ? ' pop-big' : ''));
    if (pic) n.append(drawn(icon(pic)));
    n.append(message);
    n.style.setProperty('--c', TONES[tone] ?? tone);
    host.append(n);
    const at = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0) translate(-50%,-50%)`, rise = big ? -74 : -52;
    const a = play(n, [
      { transform: at + ' scale(.4)', opacity: 0 },
      { transform: at + ` translateY(${rise * 0.4}px) scale(1.15)`, opacity: 1, offset: 0.18 },
      { transform: at + ` translateY(${rise * 0.75}px) scale(1)`, opacity: 1, offset: 0.65 },
      { transform: at + ` translateY(${rise}px) scale(.9)`, opacity: 0 },
    ], { duration: big ? 1300 : 950, easing: 'ease-out' });
    const gone = () => (pops--, n.remove());
    a ? (a.onfinish = a.oncancel = gone) : setTimeout(gone, 900);
  }

  /** 3, 2, 1 and the go word in the middle, or faint numbers over the lawn at the end of a round. */
  function count(value, { faint, tone = 'gold' } = {}) {
    if (number?.value === value) return;
    number?.n.remove();
    number = null;
    if (value == null) return;
    const word = typeof value === 'string', n = el('div', 'count' + (word ? ' count-word' : '') + (faint ? ' count-faint' : ''));
    n.style.setProperty('--c', TONES[tone] ?? tone);
    n.style.setProperty('--n', Math.max(3, String(value).length));
    n.append(letters(value, word ? 'rainbow' : tone));
    box.append(n);
    const mine = (number = { value, n });
    setTimeout(() => number === mine && count(null), word ? 900 : 1100);
  }

  /** Who am I, where am I, what do I do. Shown before MOW! and for people who join late. */
  function arrive(o) {
    if (!o) {
      if (intro) {
        const { n } = intro;
        intro = null;
        n.dataset.out = '';
        setTimeout(() => n.remove(), 260);
      }
      return;
    }
    if (intro?.key === o.key) return;
    intro?.n.remove();
    const n = el('div', 'arrive');
    n.style.setProperty('--c', o.color);
    n.style.setProperty('--n', Math.max(7, units(o.title, true)));
    if (o.place) n.append(el('div', 'arrive-place', o.icon ? drawn(icon(o.icon)) : null, el('span', '', o.place)));
    n.append(letters(o.title, o.color));
    if (o.sub) n.append(el('small', 'callout-sub', o.sub));
    box.append(n);
    intro = { n, key: o.key };
    if (o.ms) setTimeout(() => intro?.n === n && arrive(null), o.ms);
  }

  return {
    box, feedBox, call, feed, pop, count, arrive, end,
    clear() {
      end();
      count(null);
      arrive(null);
      feedBox.replaceChildren();
    },
    /** true while something big is on the screen, so hints wait */
    get busy() {
      return !!(shown || intro);
    },
    style, flag,
  };
}
