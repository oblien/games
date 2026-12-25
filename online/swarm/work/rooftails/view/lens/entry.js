import { createFeed } from "/home/games/online/games/rooftails/src/dev/feed.js";
import { createView } from "/home/games/online/games/rooftails/src/view/index.js";
import market from "/home/games/online/games/rooftails/src/worlds/market/index.js";
const raw = { market }, idle = { move: { x: 0, y: 0, mag: 0 }, look: { dx: 0, dy: 0 }, taunt: -1, say: -1 }, worlds = {};
async function kitOf(w) {
  const t = await (await fetch('kit-' + w + '.json')).json(), b = await (await fetch('kit-' + w + '.bin')).arrayBuffer();
  const mesh = (r) => { let o = r.at; const take = (T, n) => { const a = new T(b, o, n); o += Math.ceil((n * T.BYTES_PER_ELEMENT) / 4) * 4; return a; }, pos = take(Float32Array, r.n * 3), index = take(Uint32Array, r.i), nb = take(Int8Array, r.n * 3), color = take(Uint8Array, r.n * 3), finish = take(Uint8Array, r.n), normal = Float32Array.from(nb, (v) => v / 127); return { pos, normal, color, finish, index, triangles: r.t, min: r.min, max: r.max }; };
  return { prop: (k, c, d) => mesh(t.props[k + c + d]), fixture: (...a) => mesh(t.fixtures[a.join()]), scene: () => t.scene.map((c) => ({ ...c, mesh: mesh(c.mesh) })), moving: () => t.moving.map((c) => ({ ...c, mesh: mesh(c.mesh) })), shutter: (layout, s) => mesh(t.shutters[layout.shutters.indexOf(s)]) };
}
window.boot = async (o) => {
  for (const w in raw) worlds[w] = { ...raw[w], kit: await kitOf(w) };
  const feed = createFeed({ worlds, world: o.world, role: o.role ?? 'patrol', phase: o.phase ?? 'hunt', seed: 1, script: false }), d = window.D = { feed, cam: null, patch: null, last: null, controls: { ...idle } };
  const view = d.view = createView(document.getElementById('root'), { worlds, playable: Object.keys(raw), defaultWorld: o.world, onProgress() {}, onReady() { d.ready = true; } });
  view.hold = true;
  view.budget = 1e9;
  view.gfx.warmup = async () => {};
  view.start((dt) => { const f = d.last = feed.update(dt, d.controls, { portrait: view.portrait }); if (d.cam) Object.assign(f.camera, d.cam); d.patch?.(f); return f; });
  const gl = view.gfx.renderer.getContext(), e = gl.getExtension('WEBGL_multi_draw');
  if (e) { const f = e.multiDrawElementsWEBGL.bind(e); e.multiDrawElementsWEBGL = (...a) => window.__qaDraw && f(...a); }
};
