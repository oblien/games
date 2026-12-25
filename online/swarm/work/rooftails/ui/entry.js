import { workshop } from '/home/games/online/games/rooftails/src/dev/main.js';
import greybox from '/home/games/online/games/rooftails/src/worlds/greybox/index.js';
import { createUI } from '/home/games/online/games/rooftails/src/ui/index.js';
import { createSound } from '/home/games/online/games/rooftails/src/audio/index.js';
import { KINDS } from '/home/games/online/games/rooftails/src/core/tables.js';
import { THEMES } from './themes.js';

const DEG = Math.PI / 180;
function createView(root, { onReady, onProgress }) {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  root.append(canvas);
  const g = canvas.getContext('2d');
  let cam = { x: 0, y: 2, z: 5, yaw: 0, pitch: 0, fov: 60 }, w = 1, h = 1, step = null, village = false;
  const project = (x, y, z) => {
    const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z, sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw), rx = dx * cy - dz * sy, fz = -dx * sy - dz * cy, sp = Math.sin(cam.pitch), cp = Math.cos(cam.pitch), depth = fz * cp + dy * sp, up = dy * cp - fz * sp, f = h / 2 / Math.tan((cam.fov * DEG) / 2);
    return { x: w / 2 + (rx / depth) * f, y: h / 2 - (up / depth) * f, ok: depth > 0.2, depth, f };
  };
  const draw = (frame) => {
    [w, h] = [root.clientWidth, root.clientHeight];
    if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
    cam = frame.camera;
    village = frame.match.world === 'village';
    const far = project(cam.x - Math.sin(cam.yaw) * 60, 0, cam.z - Math.cos(cam.yaw) * 60), sky = g.createLinearGradient(0, 0, 0, h);
    village ? (sky.addColorStop(0, '#7fb8cf'), sky.addColorStop(0.6, '#f2dba8')) : (sky.addColorStop(0, '#150b28'), sky.addColorStop(0.55, '#5a1c4a'));
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.fillStyle = village ? '#8f9c5a' : '#2a1a34';
    g.fillRect(0, far.y, w, h);
    const list = [...frame.round.props.map((p) => ({ ...p, hue: (p.kind * 47) % 360 })), ...frame.movers.map((p) => ({ ...p, hue: (p.kind * 47) % 360 })), ...frame.actors.map((a) => ({ x: a.x, y: a.y, z: a.z, box: [0.5, 0.8], fill: a.form === 'patrol' ? '#ffd426' : a.form === 'ghost' ? '#bfe9ff' : '#d9863f' }))].map((p) => ({ p, s: project(p.x, p.y, p.z) })).filter((o) => o.s.ok && o.s.depth < 24).sort((a, b) => b.s.depth - a.s.depth);
    for (const { p, s } of list) {
      const [bw, bh] = p.box ?? [KINDS[p.kind].w, KINDS[p.kind].h], px = (bw / s.depth) * s.f, py = (bh / s.depth) * s.f;
      g.fillStyle = p.fill ?? 'hsl(' + p.hue + ' ' + (village ? '38% 46%' : '42% 34%') + ')';
      g.beginPath();
      g.roundRect(s.x - px / 2, s.y - py, px, py, Math.min(px, py) * 0.18);
      g.fill();
    }
  };
  const loop = (t) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, (t - (loop.t ?? t)) / 1000);
    loop.t = t;
    if (step) draw(step(dt));
  };
  requestAnimationFrame(loop);
  let hold = !!window.__load;
  const api = {
    canvas, project, handlers: {}, viewport() {}, focus() {}, settings(o) { api.set = o; }, stats: () => ({}), dispose() {},
    get portrait() { return root.clientHeight > root.clientWidth; },
    start(fn) { step = fn; if (!hold) setTimeout(() => onReady('x'), 60); else onProgress(0.55, ''); },
  };
  return api;
}
const worlds = { market: { ...greybox, id: 'market', theme: THEMES.market }, village: { ...greybox, id: 'village', theme: THEMES.village } };
window.start = (options) => {
  window.__load = options.load;
  const root = document.getElementById('root');
  const store = new Map(options.profile ? [['profile', { value: options.profile, revision: 'a' }]] : []);
  const game = { snapshot: { connection: 'solo' }, openRoom() { window.__opened = true; }, storage: { get: async (k) => store.get(k) ?? { value: null, revision: null }, set: async (k, value) => (store.set(k, { value, revision: 'r' + Math.random() }), store.get(k)) } };
  window.__store = store;
  window.__handlers = workshop({ worlds, createView, createUI, createSound, options: { world: options.world, role: options.role ?? 'yard', phase: options.phase ?? 'lobby', seats: options.seats ?? 8, script: false } })(root, game);
  const feed = window.__dev.feed, real = feed.update;
  window.__patch = {};
  feed.update = (dt, c, o) => {
    const f = real(dt, c, o), p = window.__patch;
    window.__controls = c;
    Object.assign(f.match, p.match);
    Object.assign(f.me, p.me);
    if (p.tools) for (const k in p.tools) Object.assign(f.me.tools[k], p.tools[k]);
    if (p.lobby) f.match.lobby = { ...f.match.lobby, ...p.lobby, opts: { ...f.match.lobby.opts, ...p.lobby.opts } };
    if (p.seats) f.seats = f.seats.map((s, i) => ({ ...s, ...p.seats[i] }));
    return f;
  };
};
