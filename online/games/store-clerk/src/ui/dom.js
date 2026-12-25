// Tiny DOM helpers. Every setter compares first, so views may call them in every frame and only real changes touch the page.

/** @returns {HTMLElement} */
export function el(tag, cls = '', parent = null, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (tag === 'button') n.type = 'button';
  if (text !== undefined) n.textContent = n._t = String(text);
  parent?.append(n);
  return n;
}
export const set = (n, v) => {
  v = String(v);
  if (n._t !== v) n.textContent = n._t = v;
  return n;
};
/** Only for strings made in our own code (icons). Names always go through set(). */
export const html = (n, v) => {
  if (n._h !== v) n.innerHTML = n._h = v;
  return n;
};
export const on = (n, name, v) => {
  const c = (n._c ??= {});
  if (c[name] !== !!v) n.classList.toggle(name, (c[name] = !!v));
  return n;
};
export const css = (n, k, v) => {
  const c = (n._s ??= {});
  if (c[k] !== v) n.style.setProperty(k, (c[k] = v));
  return n;
};
export const attr = (n, k, v) => {
  const c = (n._a ??= {});
  if (c[k] === v) return n;
  c[k] = v;
  v == null || v === false ? n.removeAttribute(k) : n.setAttribute(k, v === true ? '' : String(v));
  return n;
};
export const show = (n, v) => {
  if (n.hidden === !!v) n.hidden = !v;
  return n;
};
/** Key caps: "[J] picks things up". Parts in brackets become <kbd>. */
export function keyed(n, text) {
  if (n._k === text) return n;
  n._k = text;
  n.replaceChildren(...String(text).split(/(\[[^\]]{1,12}\])/).filter(Boolean).map((part) => {
    if (part[0] !== '[') return document.createTextNode(part);
    return el('kbd', 'sc-key', null, part.slice(1, -1));
  }));
  return n;
}

let soundOf = () => {};
export const useSound = (fn) => (soundOf = fn);
/**
 * A real button with an icon and a word. Loses the focus after a click, so that Space keeps working as GRAB.
 * @param {{icon?:string, text?:string, label?:string, sound?:string, click?:(e:Event)=>void}} o
 */
export function button(cls, parent, { icon = '', text, label, sound = 'tap', click } = {}) {
  const b = el('button', cls, parent);
  b.icon = el('span', 'sc-i', b);
  if (icon) html(b.icon, icon);
  else b.icon.hidden = true;
  if (text !== undefined) b.text = el('span', 'sc-t', b, text);
  if (label) b.setAttribute('aria-label', label);
  b.addEventListener('click', (e) => {
    if (b.disabled) return;
    if (sound) soundOf(sound);
    if (e.detail) b.blur();
    click?.(e);
  });
  return b;
}
/** Keep one child per entry, in order. make(entry) builds it, update(node, entry, index) fills it. */
export function rows(parent, list, key, make, update) {
  const old = (parent._rows ??= new Map()), seen = new Set();
  let at = parent.firstChild;
  list.forEach((entry, i) => {
    const k = key(entry, i);
    seen.add(k);
    let n = old.get(k);
    if (!n) old.set(k, (n = make(entry, i)));
    if (n !== at) parent.insertBefore(n, at);
    else at = at.nextSibling;
    update?.(n, entry, i);
  });
  for (const [k, n] of old) if (!seen.has(k)) old.delete(k), n.remove();
  return parent;
}

const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
export const isCalm = () => !!calm?.matches;
/** Web animation that never throws and stays out of the way when the player wants less motion. */
export function play(n, frames, ms = 260, easing = 'cubic-bezier(.2,1.5,.4,1)', more = {}) {
  if (isCalm() && !more.always) return null;
  return n.animate?.(frames, { duration: ms, easing, ...more });
}
export const bump = (n, k = 1.25, ms = 260) => play(n, [{ scale: k }, { scale: 1 }], ms);
/** Stamp that slams down and stays. */
export const slam = (n, turn = -8, delay = 0) => play(n, [
  { opacity: 0, transform: `rotate(${turn - 8}deg) scale(2.6)` }, { opacity: 1, transform: `rotate(${turn + 1}deg) scale(.88)`, offset: 0.4 },
  { transform: `rotate(${turn - 1}deg) scale(1.08)`, offset: 0.6 }, { opacity: 1, transform: `rotate(${turn}deg) scale(1)` },
], 420, 'ease-out', { delay, fill: 'both', always: true });
