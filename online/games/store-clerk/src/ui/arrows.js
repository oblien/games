// Pointers at the edge of the screen (thief, Mr. Crumb, calls, van) and the bouncing marker that shows beginners where to go.
import { HOLD } from '../protocol.js';
import { attr, css, el, html, on, set, show } from './dom.js';
import { CALL_ICONS, icon, thingIcon } from './icons.js';
import { arrowsOf, clamp, edgePoint, guideTarget } from './logic.js';

export function createArrows(ctx) {
  const { model, scene3, root, off } = ctx;
  const box = el('div', 'sc-arrows', root), pool = [], calls = new Map();
  for (let i = 0; i < 7; i++) {
    const n = el('div', 'sc-arrow', box);
    n.tip = el('i', '', n), n.pic = el('span', 'sc-i', n), n.far = el('small', '', n);
    show(n, false);
    pool.push(n);
  }
  const guide = el('div', 'sc-guide', box);
  html(guide, '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M17 4h14v22h13L24 52 4 26h13z" fill="#ffc83d" stroke="#17161c" stroke-width="4" stroke-linejoin="round"/></svg>');
  show(guide, false);
  let area = { l: 40, t: 100, r: 300, b: 500 }, still = 0, at = { x: 0, z: 0 }, spot = null, think = 0;

  // A call is one word with a picture over the caller, and an arrow for everybody who cannot see the caller.
  off(model.on('call', (d, late) => {
    if (late > 1500) return;
    const pic = d.k === 0 && d.t >= 0 && d.t < HOLD.CLERK ? null : CALL_ICONS[d.k];
    calls.set(d.by, { until: model.clock + 4000, icon: pic ?? 'horn', html: pic ? icon(pic) : thingIcon(d.t), x: d.x, z: d.z });
  }));
  return {
    calls,
    /** CSS pixels, measured on resize only. */
    layout(w, h, form, insets = { l: 0, t: 0, r: 0, b: 0 }) {
      const u = scene3.gfx.width ? ctx.stage.unit || 1 : 1, tall = form === 'tall', top = (tall ? 262 : form === 'short' ? 92 : 128) * u, bottom = form === 'wide' ? 96 * u : tall ? 236 : 70;
      area = { l: insets.l + 34, t: insets.t + top, r: w - insets.r - 34, b: h - insets.b - bottom };
    },
    update(dt, screen) {
      const live = screen === 'play' || screen === 'closing' || screen === 'watch';
      show(box, live);
      if (!live) return;
      const list = arrowsOf(model, calls, model.clock);
      let used = 0;
      for (const a of list) {
        const p = scene3.project(a.x, 1, a.z), e = edgePoint(p, area);
        if (!e || used >= pool.length) continue;
        const n = pool[used++];
        show(n, true);
        attr(n, 'data-tone', a.tone);
        const call = a.tone === 'call' && calls.get(Number(a.id.slice(1)));
        html(n.pic, call ? call.html : icon(a.icon));
        css(n, '--c', a.color ?? '');
        n.style.transform = `translate(${Math.round(e.x)}px,${Math.round(e.y)}px)`;
        n.tip.style.transform = `rotate(${Math.round((e.a * 180) / Math.PI)}deg)`;
        set(n.far, call ? model.name(Number(a.id.slice(1))).slice(0, 8) : '');
      }
      for (let i = used; i < pool.length; i++) show(pool[i], false);

      // The marker helps while someone is new, whenever they stand around, and for a job they have taken.
      const me = model.me, seen = ctx.profile.data.seen;
      if (me && Math.hypot(me.x - at.x, me.z - at.z) > 0.6) (at = { x: me.x, z: me.z }), (still = 0);
      else still += dt;
      const want = screen === 'play' && me && ctx.profile.data.settings.hints && ((seen.jobs ?? 0) < 3 || still > 14 || (ctx.job && ctx.job.by?.includes(model.meId)));
      if ((think -= dt) <= 0) (think = 0.3), (spot = want ? guideTarget(model, me, ctx.job) : null);
      const near = spot && me && Math.hypot(spot.x - me.x, spot.z - me.z) < 0.9;
      show(guide, !!spot && !near);
      if (!spot || near) return;
      const p = scene3.project(spot.x, spot.y, spot.z), e = edgePoint(p, area);
      const x = e ? e.x : p.x, y = e ? e.y : p.y;
      on(guide, 'edge', !!e);
      guide.style.transform = `translate(${Math.round(clamp(x, 0, 1e4))}px,${Math.round(y)}px) rotate(${e ? Math.round((e.a * 180) / Math.PI - 90) : 0}deg)`;
    },
  };
}
