// Where thumbs find their buttons. Pure numbers, tested for the four screen sizes we promise.
import { controlLayout } from '../../../../shared/input.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** Offsets from the middle of SMASH and diameters, at scale 1. Portrait grows upwards, landscape grows inwards. */
const PORTRAIT = { smash: [0, 0, 80], dash: [-92, 9, 62], mark: [-67, -66, 64], big: [9, -94, 62], hush: [-58, -142, 64], ult: [16, -174, 74] };
const LANDSCAPE = { smash: [0, 0, 80], dash: [-92, 9, 62], mark: [-67, -66, 64], big: [9, -94, 62], hush: [-142, -52, 64], ult: [-70, -150, 74] };

/**
 * @param {{ width: number, height: number, insets?: { top?: number, right?: number, bottom?: number, left?: number } }} view
 * @returns {{ scale: number, portrait: boolean, buttons: Record<string, { x: number, y: number, d: number }>, stick: { x: number, y: number, r: number }, bar: { x: number, y: number, w: number } }}
 *   Middles and diameters in CSS px. bar: where my own health fits: middle, lower edge, width
 */
export function touchLayout({ width, height, insets = {} }) {
  const left = insets.left || 0, top = insets.top || 0, right = width - (insets.right || 0), bottom = height - (insets.bottom || 0), w = right - left, h = bottom - top, portrait = h > w;
  const k = clamp(Math.min(portrait ? w / 385 : w / 700, portrait ? h / 560 : h / 330), 0.78, 1.25), { stick } = { stick: controlLayout({ width, height, insets, slots: [], left: true }).sticks.left };
  const edge = 12 * k, main = 40 * k, x0 = right - edge - main - 6 * k, y0 = bottom - edge - main - 4 * k, buttons = {};
  for (const [name, [dx, dy, d]] of Object.entries(portrait ? PORTRAIT : LANDSCAPE)) {
    const size = Math.max(46, d * k), r = size / 2;
    buttons[name] = { x: clamp(x0 + dx * k, left + r + 4, right - r - 4), y: clamp(y0 + dy * k, top + r + 4, bottom - r - 4), d: size };
  }
  const flex = Math.max(46, 50 * k), inner = buttons.dash.x - buttons.dash.d / 2, gap = stick.x + stick.r;
  buttons.flex = { x: portrait ? (gap + inner) / 2 : gap + flex / 2 + 14, y: bottom - edge - flex / 2, d: flex };
  // My health: in portrait above everything, in landscape between the thumbs.
  const lowest = Math.min(...Object.values(buttons).map((b) => b.y - b.d / 2)), leftEdge = buttons.flex.x + flex / 2 + 12, rightEdge = Math.min(buttons.hush.x - buttons.hush.d / 2, buttons.dash.x - buttons.dash.d / 2) - 12;
  const bar = portrait ? { x: (left + right) / 2, y: lowest - 10, w: Math.min(w - 36, 330) } : { x: (leftEdge + rightEdge) / 2, y: bottom - 12, w: Math.min(rightEdge - leftEdge, 340) };
  return { scale: k, portrait, buttons, stick, bar };
}
