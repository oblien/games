// Decides what the camera looks at: a slow drift on the title, a flight over the store on the shift card, my clerk while playing, the best clerk on the results, all mats in the vote.
import { PHASE } from '../protocol.js';

const ease = (t) => t * t * (3 - 2 * t);
/** @param {{scene3:any, model:any}} o */
export function createDirector({ scene3, model }) {
  let time = 0, was = '', since = 0, wide = 0, watched = -1, wait = 0;
  const target = scene3.target, off = [
    // dominoes: show more of the store for a moment
    model.on('timber', (d) => { if ((d.n ?? 1) >= 2 && model.layout.racks[d.rack]) (wide = 1.6); }),
  ];
  const fit = (w, d) => { // zoom that shows an area of w x d metres, a diamond on the screen
    const size = scene3.portrait ? 9.2 : scene3.phone ? 10.5 : 13, ratio = scene3.gfx.width / scene3.gfx.height, across = (w + d) * Math.SQRT1_2, down = across * Math.SQRT1_2 + 1.7;
    return Math.min((size * Math.max(1, ratio)) / across, (size * Math.max(1, 1 / ratio)) / down);
  };
  /** Middle of some clerks, for watching and for the crew on the results */
  function middle(only) {
    let x = 0, z = 0, n = 0;
    for (const c of model.clerks.values()) if (!only || only(c)) (x += c.x), (z += c.z), n++;
    return n ? { x: x / n, z: z / n } : null;
  }
  return {
    /** screen: what ui shows, 'title' | 'break' | 'card' | 'play' | 'results' | 'vote' | 'watch' */
    update(dt, screen) {
      const L = model.layout, r = model.round;
      let me = model.me;
      time += dt;
      const key = screen + '/' + model.map;
      since = key === was ? since + dt : 0;
      const fresh = key !== was;
      was = key;
      wide = Math.max(0, wide - dt);
      let x = L.w / 2, z = L.d / 2, zoom = 1;
      const all = fit(L.w + 1, L.d + 1);
      if (screen === 'title') {
        x += Math.sin(time * 0.13) * 1.6, z += Math.cos(time * 0.1) * 1.2;
        zoom = Math.max(all, scene3.portrait ? 0.62 : 0.85) + Math.sin(time * 0.17) * 0.03;
      } else if (screen === 'card' || r.phase === PHASE.CARD) {
        // from the far corner to my clerk: first the whole store, then closer
        const t = ease(Math.min(1, since / 5.2)), end = me ?? { x, z }, path = Math.sin(Math.min(1, since / 5.2) * Math.PI);
        x = L.w * 0.78 + (end.x - L.w * 0.78) * t, z = L.d * 0.3 + (end.z - L.d * 0.3) * t + path * 1.5;
        const far = Math.max(0.5, Math.min(0.85, all * 1.18));
        zoom = far + (1 - far) * ease(Math.max(0, Math.min(1, (since - 3.2) / 2.2)));
      } else if (screen === 'vote' || r.phase === PHASE.VOTE) {
        const m = r.mats ?? [];
        if (m.length) (x = m.reduce((a, b) => a + b.x, 0) / m.length), (z = m.reduce((a, b) => a + b.z, 0) / m.length);
        const reach = m.length ? Math.max(...m.map((a) => Math.hypot(a.x - x, a.z - z))) : 3;
        zoom = Math.min(1, fit(reach * 1.5 + 3, reach * 1.5 + 3));
        if (me) (x += (me.x - x) * 0.15), (z += (me.z - z) * 0.15);
      } else if (screen === 'results' || r.phase === PHASE.RESULTS || r.phase === PHASE.CLOSED) {
        const best = r.phase === PHASE.RESULTS ? r.result?.rows?.[0]?.id : undefined, c = (best !== undefined && model.clerks.get(best)) || me || middle();
        if (c) (x = c.x), (z = c.z);
        const t = ease(Math.min(1, since / 2.4));
        zoom = 1 + 0.3 * t;
        if (screen === 'results' && scene3.portrait) z += 0, x += 0;
      } else {
        if (!me) { // watching: stay with one clerk for a while
          wait -= dt;
          if (wait <= 0 || !model.clerks.has(watched)) (wait = 9), (watched = [...model.clerks.keys()].sort((a, b) => ((a - watched + 32) % 32 || 32) - ((b - watched + 32) % 32 || 32))[0] ?? -1);
          me = model.clerks.get(watched) ?? middle();
        }
        if (me) (x = me.x), (z = me.z);
        if (screen === 'break') zoom = Math.min(1, Math.max(all * 1.12, scene3.portrait ? 0.8 : 0.9));
      }
      if (wide > 0) zoom *= 1 - 0.16 * ease(Math.min(1, wide));
      target.set(x, 0, z);
      scene3.setZoom(zoom);
      if (fresh && (screen === 'card' || since === 0 && time < 0.5)) scene3.snap();
      const deck = model.env.deck ?? 0;
      scene3.setRoll?.(L.twist === 'waves' ? deck * 4.2 : 0);
    },
    dispose: () => off.forEach((f) => f?.()),
  };
}
