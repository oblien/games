globalThis.Buffer ??= { byteLength: (s) => new TextEncoder().encode(s).length }; globalThis.__QA__ = true;
// The interface with the real client, rules, bots and camera, but a light painting instead of WebGL. Starts in a second, runs on any computer.
import * as THREE from 'three';
import { fakeRoom } from '/home/games/online/testkit/fake-room.mjs';
import { createClient } from '/home/games/online/games/archery/src/net/client.js';
import { createUI } from '/home/games/online/games/archery/src/ui/index.js';
import { createCamera } from '/home/games/online/games/archery/src/view/camera.js';
import { SLOT_COLORS, TEAMS } from '/home/games/online/games/archery/src/config.js';

const q = new URLSearchParams(location.search), num = (k, d) => Number(q.get(k) ?? d);
const HATC = ['#3f8f4f', '#e6c25c', '#8d99a8', '#c43d6b', '#9a6b43', '#c96f43', '#e8e2d0', '#c9a24a', '#bfe6ff', '#ffd83d', '#9b7040', '#f0a63b', '#fdf7ea', '#ffcb3d', '#f6d9e6', '#6fa8c9', '#9aa7b4', '#e9b23f', '#4fb0c9', '#cbbfa4', '#6d7480', '#c98a46', '#5aa54a', '#ffc93c', '#ffe071'];

function fakeView(root) {
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d'), camera = new THREE.PerspectiveCamera(74, 1, 0.08, 400), p = new THREE.Vector3();
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
  root.prepend(canvas);
  const rig = createCamera({ camera, settings: { phone: matchMedia('(pointer: coarse)').matches, tier: 1, reducedMotion: false } });
  let w = 1, h = 1;
  const resize = () => { w = root.clientWidth; h = root.clientHeight; canvas.width = w; canvas.height = h; camera.aspect = w / h; camera.updateProjectionMatrix(); };
  resize();
  new ResizeObserver(resize).observe(root);
  const project = (x, y, z) => { p.set(x, y, z).project(camera); return { x: ((p.x + 1) / 2) * w, y: ((1 - p.y) / 2) * h, behind: p.z > 1 }; };
  const far = (x, z) => Math.hypot(x - rig.eye.x, z - rig.eye.z);
  const poly = (pts, color) => { const s = pts.map((a) => project(...a)); if (s.some((a) => a.behind)) return; g.fillStyle = color; g.beginPath(); s.forEach((a, i) => (i ? g.lineTo(a.x, a.y) : g.moveTo(a.x, a.y))); g.fill(); };
  const blob = (x, y, z, r, color, flat = 1) => { const a = project(x, y, z), b = project(x, y + r, z); if (a.behind || b.behind) return; const s = Math.abs(a.y - b.y); g.fillStyle = color; g.beginPath(); g.ellipse(a.x, a.y, s, s * flat, 0, 0, 7); g.fill(); };
  function paint(v) {
    const e = rig.eye, o = project(e.x + e.dx * 300, 0, e.z + e.dz * 300), hz = Math.max(-h, Math.min(h * 2, o.behind ? h / 2 : o.y)), sky = g.createLinearGradient(0, hz - h, 0, hz);
    sky.addColorStop(0, '#3f86cf'), sky.addColorStop(1, '#cfe6f5');
    g.fillStyle = sky, g.fillRect(0, 0, w, h);
    g.fillStyle = v.map.id === 'aqueduct' ? '#5d8fa8' : '#86ab57', g.fillRect(0, hz, w, h);
    const { bounds: b } = v.map, items = [];
    for (let x = b.x0; x < b.x1; x += 4) for (let z = b.z0; z < b.z1; z += 4) items.push([1e3 + far(x, z), () => poly([[x, 0, z], [Math.min(b.x1, x + 4), 0, z], [Math.min(b.x1, x + 4), 0, Math.min(b.z1, z + 4)], [x, 0, Math.min(b.z1, z + 4)]], (x / 4 + z / 4) & 1 ? '#c9b98f' : '#c2b186')]);
    for (const s of v.map.solids) {
      if (s.seg && s.seg <= v.cut) continue;
      const x0 = s.x0 ?? s.x - s.r, x1 = s.x1 ?? s.x + s.r, z0 = s.z0 ?? s.z - s.r, z1 = s.z1 ?? s.z + s.r, t = s.h;
      items.push([far((x0 + x1) / 2, (z0 + z1) / 2), () => { const f = [[[[x0, 0, z0], [x1, 0, z0], [x1, t, z0], [x0, t, z0]], '#a89a7c'], [[[x0, 0, z1], [x1, 0, z1], [x1, t, z1], [x0, t, z1]], '#b8aa8a'], [[[x0, 0, z0], [x0, 0, z1], [x0, t, z1], [x0, t, z0]], '#cabd9c'], [[[x1, 0, z0], [x1, 0, z1], [x1, t, z1], [x1, t, z0]], '#98896b']]; f.sort((a, c) => far((c[0][0][0] + c[0][1][0]) / 2, (c[0][0][2] + c[0][1][2]) / 2) - far((a[0][0][0] + a[0][1][0]) / 2, (a[0][0][2] + a[0][1][2]) / 2)); f.forEach((q2) => poly(...q2)); poly([[x0, t, z0], [x1, t, z0], [x1, t, z1], [x0, t, z1]], '#e2d6b4'); }]);
    }
    for (const s of v.stands ?? []) items.push([far(s.x, s.z), () => { const c = TEAMS[s.team]?.color ?? '#DCB97E'; poly([[s.x - 0.15, 0, s.z], [s.x + 0.15, 0, s.z], [s.x + 0.15, 3.6, s.z], [s.x - 0.15, 3.6, s.z]], '#7a5230'); blob(s.x, 0.02, s.z, 2.2, c + '55', 0.3); s.hats.forEach((q3, i) => blob(s.x + Math.cos(i * 2.4) * 0.9, 0.8 + i * 0.12, s.z + Math.sin(i * 2.4) * 0.9, 0.22, HATC[q3[0]], 0.6)); }]);
    for (const q4 of v.map.pads) items.push([far(q4.x, q4.z), () => blob(q4.x, 0.1, q4.z, 1, '#E35BB0', 0.35)]);
    for (const l of v.loose) items.push([far(l.x, l.z), () => blob(l.x, l.y + 0.2, l.z, 0.24, HATC[l.k], 0.6)]);
    for (const m of v.movers) items.push([far(m.x, m.z), () => blob(m.x, m.y + 0.4, m.z, 0.5, '#fff', 0.9)]);
    for (const a of v.archers) if (a.alive || a.me) items.push([far(a.x, a.z), () => { const c = a.team === 0 || a.team === 1 ? TEAMS[a.team].color : SLOT_COLORS[a.i]; g.globalAlpha = a.me ? 0.92 : 1; blob(a.x, a.y + 0.75, a.z, 0.36, c, 2); blob(a.x, a.y + 1.62, a.z, 0.2, '#e8b98c', 1.1); a.hats.forEach((q5, i) => blob(a.x, a.y + 1.85 + i * 0.26, a.z, 0.27, HATC[q5.k], 0.55)); g.globalAlpha = 1; }]);
    for (const a of v.arrows) items.push([far(a.x, a.z), () => blob(a.x, a.y, a.z, 0.08, '#fff')]);
    items.sort((a, c) => c[0] - a[0]).forEach((i) => i[1]());
  }
  return {
    canvas, camera, get eye() { return rig.eye; }, ready: Promise.resolve(), project, resize,
    render(v, dt) { rig.update(v, dt); if (window.__qa?.paint) paint(v); },
    head(slot, out) { const a = last?.archers.find((x) => x.i === slot); if (!a) return false; out.set(a.x, a.y + 1.95 + a.hats.length * 0.26, a.z); return true; },
    prepare() {}, stats: () => ({}), handlers: {}, dispose() {},
  };
}
let last = null;
const names = ['Mia', 'Tom', 'Ana', 'Leo', 'Zoe', 'Maximilian der Große', 'Ivo', 'Kim'];
const root = document.getElementById('root'), solo = q.has('solo'), seats = solo ? 1 : num('people', 4), me = Math.min(seats - 1, num('me', 0));
const room = fakeRoom({ seats, solo, latency: 30, jitter: 8, names, seed: 3 }), all = [];
let ui = null;
room.games.forEach((game, i) => {
  if (q.has('nostore')) game.storage = { get: async () => { throw Error('no'); }, set: async () => { throw Error('no'); } };
  const client = createClient(game, i === me ? { onShared: () => ui?.refresh(), onPhase: () => ui?.refresh(), onPlayers: () => ui?.refresh() } : {});
  room.attach(game, client.net.handlers);
  all.push(client);
});
const client = all[me], view = fakeView(root);
ui = createUI(root, { game: room.games[me], client, view });
ui.refresh();
const still = { mx: 0, my: 0, lookX: 0, lookY: 0 };
const inset = JSON.parse(q.get('inset') ?? '{"top":58,"right":0,"bottom":0,"left":0}');
ui.viewport({ insets: inset });
let t = performance.now(), speed = 1, busy = 0;
window.__errors = [];
addEventListener('error', (e) => __errors.push(e.message + ' ' + (e.error?.stack ?? '').slice(0, 400)));
addEventListener('unhandledrejection', (e) => __errors.push('promise ' + (e.reason?.stack ?? e.reason)));
window.__hands = null;
async function loop() {
  const now = performance.now(), dt = Math.min(0.1, (now - t) / 1000);
  t = now;
  try {
    await room.advance(dt * 1000 * speed);
    for (const c of all) if (c !== client) c.frame(dt, still, null);
    last = client.frame(dt, __hands ? __hands(ui.controls(dt)) : ui.controls(dt), view.eye);
    view.render(last, dt);
    ui.update(last, dt);
  } catch (e) { __errors.push(e.stack); }
  busy++;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.__qa = { paint: false, room, all, client, view, ui, get state() { return last; }, get world() { return all.find((c) => c.net.isHost)?.net.state?.w; }, set speed(v) { speed = v; }, get frames() { return busy; }, inset(v) { ui.viewport({ insets: v }); } };
window.__QA__ = true;
