// Tiny DOM helpers. Every writer remembers what it wrote last, so calling it in each frame costs nothing while nothing changes.

/** el('rt-clock', parent) -> <div class="rt-clock"> inside parent */
export function el(cls, parent = null, tag = 'div', html = '') {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (tag === 'button') n.type = 'button';
  if (html) n.innerHTML = html;
  parent?.append(n);
  return n;
}
const memo = (n) => (n.__m ??= {});
export function text(n, value) {
  value = String(value ?? '');
  const m = memo(n);
  if (m.text !== value) n.textContent = m.text = value;
}
/** SVG or other markup of our own. Never pass anything a player typed. */
export function html(n, value) {
  const m = memo(n);
  if (m.html !== value) n.innerHTML = m.html = value;
}
/** data-attribute on or off, or with a value */
export function flag(n, name, value) {
  value = value === true ? '' : value === false || value == null ? null : String(value);
  const m = memo(n), key = 'd:' + name;
  if (m[key] === value) return;
  m[key] = value;
  if (value === null) n.removeAttribute('data-' + name);
  else n.setAttribute('data-' + name, value);
}
export function css(n, name, value) {
  const m = memo(n), key = 'c:' + name;
  if (m[key] === value) return;
  m[key] = value;
  n.style.setProperty(name, value);
}
export function show(n, on) {
  const m = memo(n);
  if (m.on === !!on) return;
  m.on = !!on;
  n.hidden = !on;
}
/** Move by transform, rounded to half pixels */
export function at(n, x, y, extra = '') {
  css(n, 'transform', 'translate3d(' + Math.round(x * 2) / 2 + 'px,' + Math.round(y * 2) / 2 + 'px,0)' + extra);
}
/** Play a CSS animation class from the start */
export function kick(n, cls) {
  n.classList.remove(cls);
  void n.offsetWidth;
  n.classList.add(cls);
}
/**
 * Keep a list of elements in step with data.
 * @param {HTMLElement} parent @param {any[]} data @param {(d:any, i:number) => string|number} key @param {(d:any) => HTMLElement} make @param {(n:HTMLElement, d:any, i:number) => void} paint
 */
export function rows(parent, data, key, make, paint) {
  const old = (parent.__rows ??= new Map()), next = new Map();
  let before = null;
  data.forEach((d, i) => {
    const k = key(d, i), n = old.get(k) ?? make(d);
    old.delete(k);
    next.set(k, n);
    const spot = before ? before.nextSibling : parent.firstChild;
    if (spot !== n) parent.insertBefore(n, spot);
    paint(n, d, i);
    before = n;
  });
  for (const n of old.values()) n.remove();
  parent.__rows = next;
}
/** A click that also works for keyboards and never reaches the game below */
export function onTap(n, fn) {
  n.addEventListener('click', (e) => {
    e.stopPropagation();
    fn(e);
  });
  return n;
}
export const svg = (body, box = '0 0 24 24', extra = '') => '<svg viewBox="' + box + '" fill="currentColor" aria-hidden="true" focusable="false"' + (extra ? ' ' + extra : '') + '>' + body + '</svg>';
/** mm:ss, seconds are rounded up so that 0:00 means over */
export const clock = (seconds) => {
  const s = Math.max(0, Math.ceil(seconds - 0.02));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};
