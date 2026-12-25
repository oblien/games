// UI. The few DOM helpers of our own parts. Every setter compares first, so calling them in each frame costs nothing.
import { svg } from './icons.js';

/** @returns {HTMLElement} */
export function el(cls, parent = null, tag = 'div') {
  const n = document.createElement(tag);
  if (tag === 'button') n.type = 'button';
  if (cls) n.className = cls;
  parent?.append(n);
  return n;
}
export function text(n, value) {
  if (n.__t !== value) n.textContent = n.__t = value;
}
/** Only for markup of our own code. Names of people always go through text(). */
export function html(n, markup) {
  if (n.__h !== markup) n.innerHTML = n.__h = markup;
}
export const icon = (n, name) => html(n, svg(name));
export function css(n, name, value) {
  const c = (n.__c ??= {});
  if (c[name] !== value) n.style.setProperty(name, (c[name] = value));
}
export function flag(n, name, value) {
  const c = (n.__f ??= {}), v = value === true ? '' : value === false || value === undefined || value === null ? null : String(value);
  if (c[name] === v) return;
  c[name] = v;
  if (v === null) n.removeAttribute(name);
  else n.setAttribute(name, v);
}
/** Put a node on a point of the picture. `anchor` is a CSS translate that says which part of the node sits there. */
export function at(n, x, y, anchor = '-50%,-50%', more = '') {
  css(n, 'transform', 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0) translate(' + anchor + ')' + more);
}
const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
export function play(n, frames, options) {
  return calm?.matches ? null : n.animate(frames, options);
}
export const bump = (n, k = 1.3) => play(n, [{ scale: k }, { scale: 1 }], { duration: 280, easing: 'cubic-bezier(.2,1.7,.4,1)' });
export const shake = (n) => play(n, [{ translate: '0' }, { translate: '-5px' }, { translate: '5px' }, { translate: '-3px' }, { translate: '0' }], { duration: 260 });
export const appear = (n, from = 'translateY(-14px) scale(.9)') => play(n, [{ opacity: 0, transform: from }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,1.4,.4,1)' });
/** Fade out, then remove */
export function leave(n, ms = 200) {
  if (n.__gone) return;
  n.__gone = true;
  const a = play(n, [{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' });
  if (a) a.onfinish = () => n.remove();
  else n.remove();
}
/** A pool of nodes by key: get(key) makes or keeps one, sweep() hides everything that was not asked for since the last sweep. */
export function pool(make) {
  const all = new Map(), asked = new Set();
  return {
    all,
    get(key) {
      asked.add(key);
      let n = all.get(key);
      if (!n) all.set(key, (n = make(key)));
      flag(n.root ?? n, 'hidden', false);
      return n;
    },
    sweep(keep = 40) {
      for (const [key, n] of all) {
        if (asked.has(key)) continue;
        flag(n.root ?? n, 'hidden', true);
        if (all.size > keep) {
          (n.root ?? n).remove();
          all.delete(key);
        }
      }
      asked.clear();
    },
  };
}
