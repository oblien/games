// Small DOM helpers of the interface: build once, change only what differs. Owner: interface.
import { icon } from '../../../../shared/stage.js';

/** el('b.name.big', { title: 'x' }, child, 'text') */
export function el(tag, props, ...kids) {
  const [name, ...classes] = tag.split('.'), n = document.createElement(name || 'div');
  if (classes.length) n.className = classes.join(' ');
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k === 'html') n.innerHTML = v; else if (k === 'style') n.style.cssText = v; else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...kids.filter((x) => x !== undefined && x !== null && x !== false));
  return n;
}
export const svg = (name) => { const s = document.createElement('span'); s.className = 'lf-svg'; s.innerHTML = icon(name); return s; };
const memo = new WeakMap();
const of = (n) => { let m = memo.get(n); if (!m) memo.set(n, (m = {})); return m; };
/** Each of these writes only when the value is new, so all are safe in every frame. */
export function text(n, v) { const m = of(n); if (m.t !== v) { m.t = v; n.textContent = v; } }
export function css(n, k, v) { const m = of(n); if (m[k] !== v) { m[k] = v; n.style.setProperty(k, v); } }
export function flag(n, k, on) { const m = of(n), v = on === true ? '' : on === false || on === null || on === undefined ? null : String(on); if (m['@' + k] !== v) { m['@' + k] = v; if (v === null) n.removeAttribute(k); else n.setAttribute(k, v); } }
export function pic(n, name) { const m = of(n); if (m.i !== name) { m.i = name; n.innerHTML = name ? icon(name) : ''; } }
export const show = (n, on) => flag(n, 'hidden', !on);
/** Restart a CSS animation class. */
export function kick(n, frames, options) { for (const a of n.getAnimations()) if (a.id === 'kick') a.cancel(); const a = n.animate(frames, options); a.id = 'kick'; return a; }
