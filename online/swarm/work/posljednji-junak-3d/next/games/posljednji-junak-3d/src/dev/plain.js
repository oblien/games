// A schematic picture on a 2D canvas: circles, arrows, danger shapes. Same interface as src/view/index.js, so rules, net and screens
// can be tried before (and without) the real renderer. Open the game with window.__plain = true to keep it.
import { TAU, NOBODY, SEAT_COLORS, openPlace } from '../protocol.js';
import { MAPS } from '../data/maps.js';
import { CAMP } from '../data/places.js';

export function createView({ canvas, overlay }) {
  const c = overlay.getContext('2d');
  let w = 1, h = 1, scale = 1, x = 0, y = 0, place = 'camp';
  canvas.style.background = '#2c3b2c';
  const at = (px, py) => [w / 2 + (px - x) * scale, h / 2 + (py - y) * scale];
  const circle = (px, py, r, fill, line) => { const [a, b] = at(px, py); c.beginPath(); c.arc(a, b, Math.max(1, r * scale), 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = 2; c.stroke(); } };
  const ray = (px, py, a, r, line, width = 2) => { const [p, q] = at(px, py), [s, t] = at(px + Math.cos(a) * r, py + Math.sin(a) * r); c.strokeStyle = line; c.lineWidth = width; c.beginPath(); c.moveTo(p, q); c.lineTo(s, t); c.stroke(); };
  return {
    resize(width, height) { w = width; h = height; const k = Math.min(2, devicePixelRatio || 1); overlay.width = w * k; overlay.height = h * k; c.setTransform(k, 0, 0, k, 0, 0); scale = w < h ? w / 520 : w / 900; },
    enter(next) { place = next; },
    get ready() { return 1; },
    draw(state) {
      const me = state.heroes[state.watch];
      if (me?.on) { x = me.x; y = me.y; }
      c.clearRect(0, 0, w, h);
      const p = openPlace(place), map = p.kind === 'map' ? MAPS[p.id] : null;
      for (const road of map?.roads ?? []) { c.strokeStyle = '#6b5a3c'; c.lineWidth = 40 * scale; c.lineJoin = 'round'; c.beginPath(); road.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...at(q.x, q.y))); c.stroke(); }
      for (const r of map?.rocks ?? (p.kind === 'camp' ? CAMP.rocks : [])) circle(r.x, r.y, r.r, r.kind === 'pine' ? '#1f5a35' : '#77706a');
      if (state.ring.on) circle(state.ring.x, state.ring.y, state.ring.r, '#b9a77a', state.ring.hot ? '#ff6541' : '#fff6ca');
      for (const g of state.goal?.targets ?? []) circle(g.x, g.y, g.r, null, '#ffd368');
      for (const z of state.zones) if (z.on) { circle(z.x, z.y, z.r, '#e2471b33', '#e2471b'); circle(z.x, z.y, z.r * Math.min(1, (state.now - z.at) / (z.until - z.at || 1)), '#e2471b66'); }
      for (const t of state.things) if (t.on) circle(t.x, t.y, 9, '#ffd368');
      for (const f of state.foes) if (f.on) {
        circle(f.x, f.y, 12, f.state === 'stun' ? '#8a93a8' : '#4a6fb5', '#0009');
        if (f.state === 'wind') { const left = f.until - state.now; circle(f.x, f.y, 53, left < 300 ? '#ffd36844' : '#e2471b22', left < 300 ? '#ffd368' : '#e2471b'); }
        ray(f.x, f.y, f.a, 18, '#fff');
      }
      for (const s of state.shots) if (s.on) circle(s.x, s.y - s.z, 5, s.by === NOBODY ? '#ff6541' : '#ffd368');
      for (const v of state.heroes) if (v.on) {
        circle(v.x, v.y, 14, v.hp > 0 ? SEAT_COLORS[v.slot] : '#666', v.mine ? '#fff' : '#0008');
        ray(v.x, v.y, v.a, v.act.startsWith('strike') || v.act === 'finisher' || v.act === 'counter' ? 80 : 24, v.act === 'parry' || v.act === 'brace' ? '#7fe3ff' : '#fff', 3);
        const [a, b] = at(v.x, v.y); c.fillStyle = '#fff'; c.font = '11px sans-serif'; c.textAlign = 'center'; c.fillText(state.crew[v.slot].name + ' ' + Math.round(v.hp), a, b - 22 * scale - 6);
      }
    },
    pick: (sx, sy) => ({ x: x + (sx - w / 2) / scale, y: y + (sy - h / 2) / scale }),
    project: (px, py) => { const [a, b] = at(px, py); return { x: a, y: b, on: a > 0 && b > 0 && a < w && b < h }; },
    quality() {}, stats: () => ({ calls: 0, triangles: 0, scale: 1 }), dispose() {},
  };
}
