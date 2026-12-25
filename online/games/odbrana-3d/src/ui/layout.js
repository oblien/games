// Sizes and places of the HUD. Pure functions, tested in Node. CSS pixels.
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/** 'tall' phone or tablet upright, 'low' phone on its side, 'desk' everything with room for the side panel, 'wide' a landscape window without that room */
export function formOf(w, h) {
  if (w < h * 1.02) return 'tall';
  if (h < 520) return 'low';
  return w >= 1000 && w / h > 1.4 ? 'desk' : 'wide';
}
/** One HUD unit in CSS px. 1 = the design size of that form */
export function scaleOf(form, w, h) {
  if (form === 'tall') return clamp(Math.min(w / 390, h / 760), 0.82, 1.7);
  if (form === 'low') return clamp(Math.min(w / 800, h / 375), 0.84, 1.25);
  return clamp(Math.min(w / 1280, h / 720), 0.86, 1.9);
}
/** Heights and widths of the fixed parts in units */
export const PARTS = { tall: { top: 56, bottom: 128 }, low: { top: 44, side: 72 }, wide: { top: 58, bottom: 92 }, desk: { top: 58, bottom: 92, panel: 236 } };
/** CSS px of the map that the HUD hides at every edge, without ONVO's insets. Depends only on the window, so it is constant during a battle */
export function coverOf(form, k) {
  const c = PARTS[form], n = (v) => Math.round((v ?? 0) * k);
  return { top: n(c.top), right: n(c.panel ?? c.side), bottom: n(c.bottom), left: n(c.side) };
}
/** The free rectangle for windows on the map */
export function freeRect(w, h, insets, cover) {
  const x = (insets.left ?? 0) + (cover.left ?? 0), y = (insets.top ?? 0) + (cover.top ?? 0);
  return { x, y, width: Math.max(0, w - x - (insets.right ?? 0) - (cover.right ?? 0)), height: Math.max(0, h - y - (insets.bottom ?? 0) - (cover.bottom ?? 0)) };
}
/**
 * Place a window next to a point so that the point stays visible. Tries above, below, right, left, else the side with most room.
 * @param {{x:number,y:number}} at the pad @param {{w:number,h:number}} size of the window @param {{x:number,y:number,width:number,height:number}} area @param {number} gap free space around the point
 * @returns {{x:number,y:number,side:'above'|'below'|'left'|'right',tip:number}} left top corner, tip = place of the little arrow along the edge
 */
export function placeWindow(at, size, area, gap = 40) {
  const x0 = area.x, y0 = area.y, x1 = area.x + area.width - size.w, y1 = area.y + area.height - size.h;
  const room = { above: at.y - gap - y0, below: area.y + area.height - at.y - gap, right: area.x + area.width - at.x - gap, left: at.x - gap - x0 };
  const fits = { above: room.above >= size.h, below: room.below >= size.h, right: room.right >= size.w, left: room.left >= size.w };
  const upright = area.width < area.height * 1.1, order = upright ? ['above', 'below', 'right', 'left'] : ['right', 'left', 'above', 'below'];
  const side = order.find((k) => fits[k]) ?? (upright ? (room.above > room.below ? 'above' : 'below') : room.right > room.left ? 'right' : 'left');
  let x = at.x - size.w / 2, y = at.y - size.h / 2;
  if (side === 'above') y = at.y - gap - size.h;
  if (side === 'below') y = at.y + gap;
  if (side === 'right') x = at.x + gap;
  if (side === 'left') x = at.x - gap - size.w;
  x = clamp(x, x0, Math.max(x0, x1));
  y = clamp(y, y0, Math.max(y0, y1));
  const along = side === 'above' || side === 'below' ? at.x - x : at.y - y, length = side === 'above' || side === 'below' ? size.w : size.h;
  return { x: Math.round(x), y: Math.round(y), side, tip: Math.round(clamp(along, 16, length - 16)) };
}
/** An arrow for something outside of the free rectangle. null = it is visible @returns {{x:number,y:number,angle:number}|null} */
export function edgeArrow(p, area, margin = 22) {
  const inside = p.x > area.x && p.x < area.x + area.width && p.y > area.y && p.y < area.y + area.height;
  if (inside) return null;
  const cx = area.x + area.width / 2, cy = area.y + area.height / 2, dx = p.x - cx, dy = p.y - cy, kx = (area.width / 2 - margin) / Math.max(1e-6, Math.abs(dx)), ky = (area.height / 2 - margin) / Math.max(1e-6, Math.abs(dy)), k = Math.min(kx, ky);
  return { x: Math.round(cx + dx * k), y: Math.round(cy + dy * k), angle: Math.atan2(dy, dx) };
}
/** Place of the sun on its arc, 0 morning .. 1 evening, in a box of w x h */
export const sunAt = (share, w, h) => ({ x: w / 2 - Math.cos(clamp(share, 0, 1) * Math.PI) * w * 0.5, y: h - Math.sin(clamp(share, 0, 1) * Math.PI) * h });
/** Loudness of something on the map: 1 inside my view, soft outside. p = CSS px on the screen */
export function loudness(p, w, h) {
  const dx = Math.max(0, -p.x, p.x - w) / Math.max(1, w), dy = Math.max(0, -p.y, p.y - h) / Math.max(1, h), off = Math.sqrt(dx * dx + dy * dy);
  const cx = Math.abs(p.x / Math.max(1, w) - 0.5), cy = Math.abs(p.y / Math.max(1, h) - 0.5);
  return off > 0 ? Math.max(0.08, 0.5 - off * 0.7) : 1 - 0.45 * Math.min(1, Math.max(cx, cy) * 2) ** 2;
}
