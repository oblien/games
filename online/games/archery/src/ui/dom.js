// Tiny helpers for building and updating elements. Updates write to the page only when something really changed.
const NS = 'http://www.w3.org/2000/svg';
const add = (node, children) => {
  for (const c of children.flat(9)) if (c !== null && c !== undefined && c !== false && c !== '') node.append(c.nodeType ? c : String(c));
  return node;
};
/** h('button.ar-btn', { onclick, 'aria-label': 'Go', html: '<svg...' }, children) */
export function h(tag, props, ...children) {
  if (props && (props.nodeType || typeof props !== 'object' || Array.isArray(props))) (children = [props, ...children]), (props = null);
  const [name, ...classes] = tag.split('.'), node = document.createElement(name || 'div');
  if (classes.length) node.className = classes.join(' ');
  for (const key in props) {
    const v = props[key];
    if (v === undefined || v === null || v === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), v);
    else if (key === 'html') node.innerHTML = v; // only drawings of this package, never text of a player
    else if (key === 'style') node.style.cssText = v;
    else if (key === 'vars') for (const k in v) node.style.setProperty(k, v[k]);
    else if (key === 'data') for (const k in v) node.dataset[k] = v[k];
    else node.setAttribute(key, v === true ? '' : v);
  }
  return add(node, children);
}
export const fill = (node, ...children) => add(clear(node), children);
export function clear(node) {
  node.replaceChildren();
  return node;
}
export const svgNode = (name) => document.createElementNS(NS, name);

const memo = new WeakMap();
function changed(node, key, value) {
  let m = memo.get(node);
  if (!m) memo.set(node, (m = {}));
  if (m[key] === value) return false;
  m[key] = value;
  return true;
}
export const text = (node, value) => { if (changed(node, 'text', value)) node.textContent = value; };
export const show = (node, on) => { if (changed(node, 'show', !!on)) node.hidden = !on; };
export const flag = (node, name, on) => { if (changed(node, 'f' + name, on)) on === false || on === null || on === undefined ? delete node.dataset[name] : (node.dataset[name] = on === true ? '' : on); };
export const cssVar = (node, name, value) => { if (changed(node, name, value)) node.style.setProperty(name, value); };
export const move = (node, x, y, rest = '') => {
  const v = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)${rest}`;
  if (changed(node, 'move', v)) node.style.transform = v;
};
export const html = (node, value) => { if (changed(node, 'html', value)) node.innerHTML = value; };
/** Restart a CSS animation class. */
export function kick(node, name) {
  node.classList.remove(name);
  void node.offsetWidth;
  node.classList.add(name);
}
/** A pool of equal elements: next() hands them out in turn. */
export function pool(size, make) {
  const all = Array.from({ length: size }, (_, i) => make(i));
  let at = 0;
  return { all, next: () => all[(at = (at + 1) % size)] };
}
