// Menus with arrow keys, Enter and a gamepad. Works on whatever buttons are visible, so no screen has to list them.
// While driving in the lobby the arrows belong to the mower: there Tab or the D-pad moves into the menu, Escape goes back.

const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const PAD = { 12: [0, -1], 13: [0, 1], 14: [-1, 0], 15: [1, 0] };

/** The best next button in a direction: near, and hardly sideways. Pure, so it can be tested. @returns {number} index or -1 */
export function nearest(rects, from, [dx, dy]) {
  let best = -1, low = Infinity;
  rects.forEach((r, i) => {
    if (r === from) return;
    const x = r.x + r.w / 2 - (from.x + from.w / 2), y = r.y + r.h / 2 - (from.y + from.h / 2);
    const along = dx ? x * dx : y * dy;
    if (along < 4) return;
    // Sideways counts only as far as the boxes do not overlap.
    const side = dx ? Math.max(0, Math.abs(y) - (r.h + from.h) / 2 + 2) : Math.max(0, Math.abs(x) - (r.w + from.w) / 2 + 2);
    const cost = along + side * 3 + (dx ? Math.abs(y) : Math.abs(x)) * 0.2;
    if (cost < low) (low = cost), (best = i);
  });
  return best;
}

/**
 * @param {object} o { host: element with the buttons, active(): 'menu' arrows always move | 'drive' only after Tab | '' off, first(): preferred button, back(): Escape or B, main(): Enter without focus }
 */
export function createNav(o) {
  const held = new Set(), box = (n) => {
    const r = n.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  };
  const scope = () => [...o.host.querySelectorAll('[data-modal]')].at(-1) ?? o.host;
  const list = () => [...scope().querySelectorAll('button:not(:disabled)')].filter((n) => n.offsetParent && n.getClientRects().length);
  const current = () => (scope().contains(document.activeElement) && document.activeElement !== document.body ? document.activeElement : null);
  const first = () => {
    const all = list(), want = o.first?.();
    return all.includes(want) ? want : all[0];
  };
  const focus = (n) => {
    if (!n) return;
    o.host.closest('.st').dataset.keys = '';
    n.focus({ preventScroll: true });
    n.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    o.sound?.('tick');
  };
  const leave = () => current()?.blur();
  function go(dir) {
    const now = current();
    if (!now) return focus(first());
    const all = list(), rects = all.map(box), at = all.indexOf(now), i = nearest(rects, at < 0 ? box(now) : rects[at], dir);
    if (i >= 0) focus(all[i]);
  }
  const down = (e) => {
    const mode = o.active(), now = current();
    if (!mode || e.altKey || e.ctrlKey || e.metaKey) return;
    const take = () => (e.preventDefault(), e.stopImmediatePropagation());
    if (e.key === 'Escape') {
      if (now && mode === 'drive') return take(), leave();
      if (!e.repeat && o.back()) take();
      return;
    }
    if (e.key === 'Tab') {
      const all = list();
      take();
      if (!all.length) return;
      if (!now) return focus(first());
      return focus(all[(all.indexOf(now) + (e.shiftKey ? -1 : 1) + all.length) % all.length]);
    }
    if (ARROWS[e.key] && (mode === 'menu' || now)) return take(), go(ARROWS[e.key]);
    if (e.key === 'Enter' || (e.key === ' ' && (now || mode === 'menu'))) {
      take();
      if (e.repeat) return;
      if (now) now.click();
      else o.main?.();
    }
  };
  window.addEventListener('keydown', down, true);
  const calm = () => delete o.host.closest('.st')?.dataset.keys;
  window.addEventListener('pointerdown', calm, { capture: true, passive: true });

  let wait = 0;
  return {
    focus: () => focus(first()),
    leave,
    get active() {
      return !!current();
    },
    /** Once per frame: D-pad (and the stick in menus) moves, A presses, B goes back. @returns {boolean} true when the pad was used for the menu */
    poll(dt) {
      const mode = o.active(), pads = navigator.getGamepads?.() ?? [];
      let used = false;
      wait -= dt;
      for (const p of pads) {
        if (!p) continue;
        const press = (i) => {
          const id = p.index + ':' + i, on = !!p.buttons[i]?.pressed, fresh = on && !held.has(id);
          on ? held.add(id) : held.delete(id);
          return fresh;
        };
        for (const i in PAD) if (press(i) && mode) go(PAD[i]), (used = true);
        const a = press(0), b = press(1), start = press(9), now = current();
        if (!mode) continue;
        const [x, y] = [p.axes[0] ?? 0, p.axes[1] ?? 0];
        if (mode === 'menu' && Math.hypot(x, y) > 0.6) {
          if (wait <= 0) go(Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]);
          if (wait <= 0) wait = 0.22;
          used = true;
        } else if (Math.hypot(x, y) < 0.3) wait = 0;
        if (a && (now || mode === 'menu')) (used = true), now ? now.click() : focus(first());
        if (b && (now || mode === 'menu')) (used = true), mode === 'drive' ? leave() : o.back();
        if (start) o.main?.();
      }
      return used || (mode === 'drive' && !!current() && pads.some((p) => p?.buttons[0]?.pressed));
    },
    dispose() {
      window.removeEventListener('keydown', down, true);
      window.removeEventListener('pointerdown', calm, true);
    },
  };
}
