// Test helpers in window.__qa, only with the test kit (window.__QA__). Work in solo and on the host. Owner: core.
import { STATUS } from '../protocol.js';
import * as sim from '../sim/index.js';

export function installQa(o) {
  if (typeof window === 'undefined' || !window.__QA__) return;
  const w = () => o.client.net.state.w, me = () => w().bodies[o.client.me];
  Object.defineProperty(window, '__screen', { configurable: true, get: () => o.ui.screen });
  window.__qa = {
    get ready() { return o.view.ready; },
    ...o, sim, STATUS,
    get w() { return w(); }, get frame() { return o.client.live; }, get me() { return me(); },
    /**
     * For pictures on the slow software renderer: draws `frames` complete frames, then holds the last one while the game goes on.
     * await __qa.still() before player.shot(), __qa.still(false) afterwards. level: quality while drawing ('low' is quick, 'high' for the store page)
     */
    async still(on = true, level = 'medium', frames = 3) {
      const g = o.view.world.gfx;
      if (g.drawForReal) { g.render = g.drawForReal; g.drawForReal = null; }
      if (!on) return;
      o.view.world.quality.set(level);
      let n = 0;
      const real = (g.drawForReal = g.render);
      await new Promise((done) => { g.render = (...a) => { if (n < frames) { real.apply(g, a); if (++n === frames) done(); } }; });
    },
    /** Click a visible button by its text, for pictures on a busy machine. */
    tap(text) { const b = [...document.querySelectorAll('button')].find((x) => x.getBoundingClientRect().width && x.textContent.toLowerCase().includes(text.toLowerCase())); b?.click(); return !!b; },
    /** Straight into play: opts are lobby options, e.g. { size: 3, half: 60 }. phase 'play' skips walk-in and count. */
    async start(opts = {}, phase = 'play') {
      for (const [key, value] of Object.entries(opts)) await o.client.act('option', { key, value });
      await o.client.act('start');
      const L = o.client.net.state.lobby;
      L.startsAt = 0;
      for (let i = 0; i < 200 && L.phase !== 'play'; i++) await new Promise((r) => setTimeout(r, 20));
      if (phase !== 'intro') for (let i = 0; i < 200 && w().phase !== phase; i++) { w().phaseUntil = Math.min(w().phaseUntil, w().time); await new Promise((r) => setTimeout(r, 20)); }
    },
    /** Values of a body: put(0, { x: 0, z: -10, ult: 100 }) */
    put(slot, values) { Object.assign(w().bodies[slot], values); },
    /** Ball to a slot with a charge, or free at a point. */
    ball(slot, charge = 0, els = ['frost', 'void', 'volt']) { const b = w().balls[0]; Object.assign(b, { owner: slot, last: slot, charge, els: els.slice(0, charge), fuseAt: charge === 3 ? w().time + 5000 : 0, shot: null, pass: null }); },
    fly(values) { Object.assign(w().balls[0], { owner: -1, ...values }); },
    press: (slot, name, data) => sim.press(w(), w().bodies[slot], name, { a: null, p: 1, h: null, to: -1, d: 1, ...data }),
    status: (slot, name, seconds, extra) => sim.applyStatus(w(), w().bodies[slot], name, seconds, { force: true, ...extra }),
    /** Bots stand still, for pictures */
    calm(on = true) { for (const b of w().bodies) if (b && b.seat === null) b.bot.calm = on; },
    clock(seconds, half) { w().clock = seconds; if (half) w().half = half; },
    score(a, b) { w().score = [a, b]; },
  };
}
