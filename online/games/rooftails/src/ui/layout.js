// Where the thumbs find their buttons. Pure numbers, so that test/unit/ui-controls.test.mjs can prove that nothing overlaps on any phone.
import { controlLayout } from '../../../../shared/input.js';

export const BIG = 76, SMALL = 56, GAP = 10;
/** Centre from the lower right corner of the safe area, radius. A is the main button, S the speech button above the bars. */
const SLOTS = { A: [52, 52, 38], B: [128, 46, 28], C: [46, 128, 28], D: [118, 118, 28], E: [46, 194, 28], F: [112, 186, 28], G: [184, 112, 28], H: [178, 178, 28] };
export const BARS = { w: 150, h: 46 };

/**
 * @param {{width:number, height:number, insets?:{top?:number,right?:number,bottom?:number,left?:number}, mirror?:boolean}} o
 *   insets = ONVO's, plus whatever a docked panel covers
 * @returns {{slots:Record<string,{x:number,y:number,r:number}>, stick:{x:number,y:number,r:number}, bars:{x:number,y:number,w:number,h:number}, safe:{left:number,top:number,right:number,bottom:number}, scale:number}}
 *   px from the upper left corner of the picture. bars: x, y = upper left corner
 */
export function thumbLayout({ width, height, insets = {}, mirror = false }) {
  const safe = { left: insets.left || 0, top: insets.top || 0, right: width - (insets.right || 0), bottom: height - (insets.bottom || 0) };
  const scale = Math.max(0.8, Math.min(1, (safe.right - safe.left) / 320, (safe.bottom - safe.top) / 280)), flip = (x) => (mirror ? safe.left + safe.right - x : x);
  const slots = {};
  for (const [name, [x, y, r]] of Object.entries(SLOTS)) slots[name] = { x: flip(safe.right - x * scale), y: safe.bottom - y * scale, r: r * scale };
  const home = controlLayout({ width, height, insets, slots: [], mirror }).sticks[mirror ? 'right' : 'left'], stick = { x: home.x, y: home.y, r: home.r };
  const top = stick.y - stick.r, left = flip(safe.left + 14), bars = { x: mirror ? left - BARS.w : left, y: top - 14 - BARS.h, ...BARS };
  slots.S = { x: flip(safe.left + 14 + SLOTS.B[2] * scale), y: bars.y - 10 - 28 * scale, r: 28 * scale };
  return { slots, stick, bars, safe, scale };
}
