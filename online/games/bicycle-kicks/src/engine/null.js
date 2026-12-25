// Same API as engine/index.js without a GPU: for the online tests (window.__qaMode === false) and as a last resort when WebGL 2 is missing.
import { toModule, project } from './lens.js';

export function createNullEngine(canvas) {
  let view = null, css = [1, 1];
  const g = canvas.getContext?.('2d'), engine = {
    kind: 'null', canvas, gl: null, under: [], over: [], stats: { draws: 0, triangles: 0, passes: 0 }, near: 2, quality: 'low', size: [1, 1, 1], pitch: { halfLen: 13, halfWid: 8, goalHalf: 1.8, goalH: 2, portrait: false, surface: 0 },
    setQuality() {},
    resize(w, h, dpr = 1) { engine.size = [w, h, dpr]; css = [w, h]; canvas.width = w; canvas.height = h; },
    setPitch(p) { Object.assign(engine.pitch, p); },
    frame(s) {
      view = toModule(s.cam, css[0], css[1], s.dusk ?? 0);
      if (!g) return;
      const p = {}, { halfLen, halfWid, portrait } = engine.pitch, [ex, ez] = portrait ? [halfWid, halfLen] : [halfLen, halfWid];
      g.fillStyle = '#90a84a'; g.fillRect(0, 0, css[0], css[1]);
      g.strokeStyle = '#fff'; g.beginPath();
      for (const [x, z] of [[-ex, -ez], [ex, -ez], [ex, ez], [-ex, ez], [-ex, -ez]]) { project(view, x, 0, z, p); g.lineTo(p.x, p.y); }
      g.stroke();
      for (let i = 0; i < (s.cast?.count ?? 0); i++) { const c = s.cast.shirt, m = s.places?.[i]; if (!m) continue; project(view, m.x, m.y, m.z, p); g.fillStyle = `rgb(${c[i * 4] * 255},${c[i * 4 + 1] * 255},${c[i * 4 + 2] * 255})`; g.fillRect(p.x - 6, p.y - 1.6 * p.scale, 12, 1.6 * p.scale); }
      if (s.ball) { project(view, s.ball.x, s.ball.y, s.ball.z, p); g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x, p.y, Math.max(3, s.ball.r * p.scale), 0, 7); g.fill(); }
    },
    screen(x, y, z, out = {}) { return view ? project(view, x, y, z, out) : Object.assign(out, { x: 0, y: 0, depth: 1, scale: 1, front: false }); },
    programs: () => [], dispose() {},
  };
  return engine;
}
