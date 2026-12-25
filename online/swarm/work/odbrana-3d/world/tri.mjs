import './stub.mjs';
const base = '/home/games/online/games/odbrana-3d/src/';
const core = await import(base + 'view/engine/core.js'), cam = await import(base + 'view/engine/camera.js'), land = await import(base + 'view/engine/land.js'), fig = await import(base + 'view/engine/figures.js');
const { loadMap } = await import(base + 'sim/maps.js');
for (const f of [core.El, core.Ut, fig.Jd, core.$t, cam.eu, cam.i4, land.M4]) f();
const v = { groundY: () => 0, xy: () => ({ x: 0, y: 0 }) };
for (const [mode, map, w, h] of [['feud', 0, 1280, 720], ['feud', 0, 390, 844], ['campaign', 14, 1280, 720], ['campaign', 41, 1280, 720], ['campaign', 46, 1280, 720]]) {
  const field = loadMap({ mode, map, sizes: mode === 'feud' ? [4, 4] : [1] });
  const atlas = new cam.tu(v, w, h, { top: 0, left: 0, right: 0, bottom: 0, world: field.size, flip: false });
  const l = new land.su(atlas, field), rows = [];
  let where = '';
  const world = { groundY: l.walk, lightBox() {}, landscape() {}, fixed(e) {
    let g; const t = performance.now();
    if (typeof e === 'function') { const b = new core.Rd(); e(b); if (!b.count) return; g = b.done(); } else g = e;
    const tag = new Error().stack.split('\n')[2].trim().split(' ')[1];
    rows.push({ tag, tri: g.index.count / 3, cut: g.groups.length ? g.groups.at(-1).count / 3 : 0, ms: performance.now() - t, verts: g.attributes.position.count });
  } };
  const t = performance.now();
  l.build(world);
  const total = performance.now() - t, by = {};
  for (const r of rows) { const x = (by[r.tag] ??= { n: 0, tri: 0, cut: 0, ms: 0, max: 0, verts: 0 }); x.n++; x.tri += r.tri; x.cut += r.cut; x.ms += r.ms; x.verts += r.verts; x.max = Math.max(x.max, r.ms); }
  console.log(mode, map, w + 'x' + h, 'total ms', total | 0, 'meshes', rows.length, 'ktri', (rows.reduce((s, r) => s + r.tri, 0) / 1000) | 0);
  for (const [k, x] of Object.entries(by)) console.log('  ', k.padEnd(24), 'n', x.n, 'ktri', (x.tri / 1000).toFixed(1), 'foliage', (x.cut / 1000).toFixed(1), 'kvert', (x.verts / 1000).toFixed(1), 'ms', x.ms.toFixed(0), 'max', x.max.toFixed(0));
}
