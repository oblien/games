// turn.js: a phone held upright. The game is one for a wide screen, and with the phone's rotation lock on the browser
// never turns. So the whole stage is laid on its side (ui.css, the same question as TURNED below): the player turns
// the phone and plays, locked or not, and where the browser does turn, the stage is simply upright again.
//
// The browser reports fingers and boxes in the window's own frame. What works with either asks here and gets the
// stage's frame: x along the stage, y down it. With nothing turned (always, on a desktop) they are the browser's
// own numbers.
//
//   turned() -> boolean
//   pointX(event), pointY(event)     where a pointer is
//   boxOf(element) -> rect           getBoundingClientRect
//   pageW(), pageH()                 the window's inner size

import { HANDHELD } from './device.js';

export const TURNED = '(orientation: portrait) and (max-width: 640px) and (pointer: coarse)';
const query = HANDHELD && typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(TURNED) : null;
export const turned = () => !!query && query.matches;

const wide = () => window.innerWidth || 1;
const high = () => window.innerHeight || 1;
export const pageW = () => (turned() ? high() : window.innerWidth);
export const pageH = () => (turned() ? wide() : window.innerHeight);
export const pointX = (e) => (turned() ? e.clientY : e.clientX);
export const pointY = (e) => (turned() ? wide() - e.clientX : e.clientY);
export function boxOf(el) {
  const r = el.getBoundingClientRect();
  if (!turned()) return r;
  const W = wide();
  return { left: r.top, right: r.bottom, top: W - r.right, bottom: W - r.left, width: r.height, height: r.width, x: r.top, y: W - r.right };
}
