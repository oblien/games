// The painted gate behind loading and title: an iron grille that rises with the progress, then the painting fades and the real arena stands in the opening.
import { GATE } from './art.js';
import { attr, clamp, css, el } from './dom.js';

/** Where the painting goes, in CSS px. Pure. The opening is as large as the words below it allow. */
export function gateRect({ width: w, height: h, top = 0 }) {
  const tall = w < h * 1.05, short = !tall && h < 520, open = tall ? clamp(h * 0.47, 220, 720) : short ? h * 0.78 : h * 0.62;
  const gh = open / GATE.y1, gw = tall ? (w * 0.84) / (GATE.x1 - GATE.x0) : Math.max(w, gh * 1.5), x = (w - gw * (GATE.x0 + GATE.x1)) / 2;
  return { x, y: 0, w: gw, h: gh, hole: { x0: x + gw * GATE.x0, x1: x + gw * GATE.x1, y0: Math.min(top, open * 0.4), y1: open } };
}

export function createGate(parent) {
  const root = el('gt', parent), back = el('gt-back', root, 'i'), hole = el('gt-hole', root), grille = el('gt-grille', hole, 'i'), frame = el('gt-frame', root, 'i'), floor = el('gt-floor', root, 'i');
  let rect = null, raised = 0, state = '';
  const lift = () => css(grille, 'transform', 'translateY(' + (-raised * 0.86 * 100).toFixed(1) + '%)');
  return {
    root,
    layout(view) {
      rect = gateRect(view);
      for (const [key, value] of Object.entries({ x: rect.x, y: rect.y, w: rect.w, h: rect.h, o: rect.hole.y1 })) css(root, '--g' + key, value.toFixed(1) + 'px');
      for (const [key, value] of Object.entries({ x: GATE.grille.x, w: GATE.grille.w, h: GATE.grille.h })) css(root, '--r' + key, String(value));
      // The hanging grille ends exactly at the sand when it is closed.
      css(hole, '--gy0', (rect.hole.y1 - rect.h * GATE.grille.h).toFixed(1) + 'px');
      lift();
    },
    /** 0 closed, 1 open */
    raise(p) {
      const next = Math.max(raised, clamp(p, 0, 1));
      if (Math.abs(next - raised) > 0.004 || next === 1) (raised = next), lift();
    },
    /** 'closed' while loading, 'open' on the title, 'gone' everywhere else */
    set(next) {
      if (next === state) return;
      state = next;
      root.dataset.state = next;
      attr(root, 'data-gone', next === 'gone');
      if (next !== 'closed') this.raise(1);
    },
    get hole() {
      return rect?.hole;
    },
    floor,
    back,
    frame,
    dispose: () => root.remove(),
  };
}
