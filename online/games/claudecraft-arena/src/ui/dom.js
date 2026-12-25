// The smallest useful DOM toolkit: a keyed renderer for menus, and cached writers for things that change every frame.

/** @param {string} tag @param {object|null} props class, style (object), html, on<event>, attributes. key identifies a child among its siblings */
export function h(tag, props, ...kids) {
  const out = [];
  const add = (kid) => {
    if (Array.isArray(kid)) for (const k of kid) add(k);
    else if (kid != null && kid !== false && kid !== true && kid !== '') out.push(typeof kid === 'object' ? kid : { tag: '#', text: String(kid), props: {}, kids: [] });
  };
  add(kids);
  return { tag, props: props ?? {}, kids: out, key: props?.key };
}

const listen = (event) => event.currentTarget.__on[event.type]?.(event);
function setProp(n, key, value, old) {
  if (key === 'key') return;
  if (key === 'class') n.className = value ?? '';
  else if (key === 'html') n.innerHTML = value ?? '';
  else if (key === 'style') {
    for (const name in old) if (!value || !(name in value)) n.style.removeProperty(name);
    for (const name in value) if (old?.[name] !== value[name]) value[name] == null ? n.style.removeProperty(name) : n.style.setProperty(name, value[name]);
  } else if (key.startsWith('on')) {
    const type = key.slice(2), on = (n.__on ??= {});
    if (value && !(type in on)) n.addEventListener(type, listen);
    on[type] = value;
  } else if (key === 'value' || key === 'disabled') {
    if (n[key] !== value) n[key] = value ?? (key === 'value' ? '' : false);
  } else if (value == null || value === false) n.removeAttribute(key);
  else n.setAttribute(key, value === true ? '' : value);
}
function mount(v) {
  if (v.tag === '#') return { v, n: document.createTextNode(v.text) };
  const n = document.createElement(v.tag);
  if (v.tag === 'button') n.type = 'button';
  for (const key in v.props) setProp(n, key, v.props[key]);
  if (!('html' in v.props)) patch(n, v.kids);
  return { v, n };
}
function update(o, v) {
  const was = o.v;
  if (v.tag === '#') {
    if (was.text !== v.text) o.n.data = v.text;
  } else {
    for (const key in was.props) if (!(key in v.props)) setProp(o.n, key, undefined, was.props[key]);
    for (const key in v.props) if (was.props[key] !== v.props[key]) setProp(o.n, key, v.props[key], was.props[key]);
    if (!('html' in v.props)) patch(o.n, v.kids);
  }
  o.v = v;
  return o;
}
function patch(parent, kids) {
  const old = parent.__kids ?? [], keyed = new Map(), free = [];
  for (const o of old) o.v.key != null ? keyed.set(o.v.key, o) : free.push(o);
  const next = kids.map((v) => {
    let o = null;
    if (v.key != null) {
      o = keyed.get(v.key);
      if (o?.v.tag === v.tag) keyed.delete(v.key);
      else o = null;
    } else {
      const i = free.findIndex((f) => f.v.tag === v.tag);
      if (i >= 0) o = free.splice(i, 1)[0];
    }
    return o ? update(o, v) : mount(v);
  });
  for (const o of [...keyed.values(), ...free]) o.n.remove();
  let ref = parent.firstChild;
  for (const o of next) {
    if (o.n === ref) ref = ref.nextSibling;
    else parent.insertBefore(o.n, ref);
  }
  parent.__kids = next;
}
/** Draw kids into parent. Focus, scroll position and running animations of what stays survive. */
export function render(parent, ...kids) {
  const focus = parent.contains(document.activeElement) ? document.activeElement : null;
  patch(parent, h('', null, kids).kids);
  if (focus && focus !== document.activeElement && focus.isConnected) focus.focus({ preventScroll: true });
}

export function el(cls, parent, tag = 'div') {
  const n = document.createElement(tag);
  if (tag === 'button') n.type = 'button';
  n.className = cls;
  parent?.append(n);
  return n;
}

// Every writer remembers what it wrote, so calling it each frame with the same value costs one comparison.
export function text(n, value) {
  value = value == null ? '' : String(value);
  if (n.__t !== value) n.textContent = n.__t = value;
}
export function css(n, name, value) {
  const c = (n.__c ??= {});
  if (c[name] !== value) n.style.setProperty(name, (c[name] = value));
}
/** true sets an empty attribute, false and null remove it */
export function attr(n, name, value) {
  const c = (n.__a ??= {});
  value = value === true ? '' : value === false || value == null ? null : String(value);
  if (c[name] === value || (value === null && c[name] === undefined)) return;
  c[name] = value;
  value === null ? n.removeAttribute(name) : n.setAttribute(name, value);
}
export const place = (n, x, y, scale = 1) => css(n, 'transform', 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + scale.toFixed(2) + ')');
/** Start a CSS animation again by swapping between two equal names: no layout read. */
export function replay(n, name) {
  n.__flip = !n.__flip;
  n.dataset[name] = n.__flip ? 'a' : 'b';
}
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
