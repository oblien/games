// The smallest DOM helpers the menus need. Two styles:
// h() + render(): a keyed differ for screens that change a few times per second. Focus and running animations survive.
// el(), text(), style(), flag(): direct nodes for the round HUD. They compare first, so calling them every frame is free.

/** Direct node. kids: nodes or strings. */
export function el(tag, cls = '', ...kids) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (tag === 'button') (n.type = 'button'), (n.tabIndex = -1);
  n.append(...kids.filter((k) => k != null && k !== false));
  return n;
}
/** Node from trusted markup (our own drawings, never texts of players). */
export function drawn(html, cls = 'ic', tag = 'i') {
  const n = el(tag, cls);
  n.innerHTML = html;
  return n;
}
export function text(n, value) {
  value = String(value);
  if (n.__text !== value) n.textContent = n.__text = value;
  return n;
}
export function style(n, name, value) {
  const seen = (n.__style ??= {});
  if (seen[name] !== value) n.style.setProperty(name, (seen[name] = value));
}
/** Attribute switch: true sets it, false removes it, other values are written. */
export function flag(n, name, value) {
  const seen = (n.__flag ??= {});
  value = value === true ? '' : value === false || value == null ? null : String(value);
  if (seen[name] === value) return false;
  seen[name] = value;
  value === null ? n.removeAttribute(name) : n.setAttribute(name, value);
  return true;
}
/** Swap a drawing only when its name changes. */
export function picture(n, key, html) {
  if (n.__pic === key) return;
  n.__pic = key;
  n.innerHTML = html;
}
let calm = false;
/** Reduced motion (settings.motion off): no scripted animations at all. */
export const setCalm = (on) => void (calm = on);
export function play(n, frames, options) {
  if (calm) return null;
  try {
    return n.animate(frames, options);
  } catch {
    return null;
  }
}

// ---- keyed differ ------------------------------------------------------------------------------------------------

/** Virtual node. props: class, style (object), html (own drawings only), on* handlers, attributes. */
export function h(tag, props, ...kids) {
  const out = [];
  const add = (k) => {
    if (Array.isArray(k)) k.forEach(add);
    else if (k != null && k !== false && k !== true && k !== '') out.push(typeof k === 'object' ? (k.nodeType ? { tag: '#node', node: k, props: {}, kids: [] } : k) : { tag: '#text', text: String(k), props: {}, kids: [] });
  };
  kids.forEach(add);
  return { tag, props: props ?? {}, kids: out, key: props?.key };
}
function dispatch(e) {
  this.__on[e.type]?.call(this, e);
}
function prop(n, k, value, old) {
  if (k === 'key') return;
  if (k === 'class') n.className = value ?? '';
  else if (k === 'html') n.innerHTML = value ?? '';
  else if (k === 'style') {
    for (const p in old) if (!value || !(p in value)) n.style.removeProperty(p);
    for (const p in value) if (!old || old[p] !== value[p]) n.style.setProperty(p, value[p] ?? '');
  } else if (k[0] === 'o' && k[1] === 'n') {
    const type = k.slice(2), on = (n.__on ??= {});
    if (value && !(type in on)) n.addEventListener(type, dispatch);
    on[type] = value;
  } else if (k === 'disabled') n.disabled = !!value;
  else if (typeof value === 'boolean' && k.startsWith('aria-')) n.setAttribute(k, String(value)); // aria-checked="" means nothing
  else if (value == null || value === false) n.removeAttribute(k);
  else n.setAttribute(k, value === true ? '' : value);
}
const same = (a, b) => a.tag === b.tag && a.key === b.key && a.node === b.node;
function mount(v) {
  if (v.tag === '#text') return { v, n: document.createTextNode(v.text) };
  if (v.tag === '#node') return { v, n: v.node };
  const n = document.createElement(v.tag);
  if (v.tag === 'button') n.type = 'button';
  for (const k in v.props) prop(n, k, v.props[k]);
  if (!('html' in v.props)) patch(n, v.kids);
  return { v, n };
}
function update(o, v) {
  const a = o.v;
  if (v.tag === '#text') a.text !== v.text && (o.n.data = v.text);
  else if (v.tag !== '#node') {
    for (const k in a.props) if (!(k in v.props)) prop(o.n, k, undefined, a.props[k]);
    for (const k in v.props) if (a.props[k] !== v.props[k]) prop(o.n, k, v.props[k], a.props[k]);
    if (!('html' in v.props)) patch(o.n, v.kids);
  }
  o.v = v;
  return o;
}
function patch(parent, kids) {
  const keyed = new Map(), free = [];
  for (const o of parent.__kids ?? []) o.v.key != null ? keyed.set(o.v.key, o) : free.push(o);
  const next = kids.map((v) => {
    let o;
    if (v.key != null) {
      o = keyed.get(v.key);
      if (o && same(o.v, v)) keyed.delete(v.key);
      else o = null;
    } else {
      const i = free.findIndex((f) => same(f.v, v));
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
/** Draw into host and give the keyboard focus back when the focused node moved. */
export function render(host, ...kids) {
  const focus = host.contains(document.activeElement) ? document.activeElement : null;
  patch(host, h('', null, kids).kids);
  if (focus && focus !== document.activeElement && focus.isConnected) focus.focus({ preventScroll: true });
}
/** Drawing inside h() trees. */
export const art = (html, cls = 'ic') => h('i', { class: cls, html, 'aria-hidden': 'true' });
