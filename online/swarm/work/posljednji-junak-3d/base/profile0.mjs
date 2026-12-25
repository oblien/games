import '/home/games/online/games/posljednji-junak-3d/dev/world-dom.mjs';
const { theStage } = await import('./src0/view/engine/stage.js');
const { buildMap, heightOf, lightOf } = await import('./src0/view/world/map.js');
const { MAPS } = await import('./src0/data/maps.js');
const stage = theStage();
const cpu = () => { const c = process.cpuUsage(); return (c.user + c.system) / 1000; };
const ids = (process.argv[2] ?? '0,1,17').split(',').map(Number);
for (const id of ids) {
  const map = MAPS[id], scene = { quest: { id }, climate: map.weather, zones: map.zones.map((z) => ({ ...z, kind: z.kind === 'embers' ? 'coal' : z.kind })) };
  const slices = []; const fixed = Object.getPrototypeOf(stage).fixed; let inside = 0;
  stage.fixed = function (fn) { const s = cpu(); const r = fixed.call(this, fn); const ms = cpu() - s; inside += ms; slices.push({ ms, tris: r ? r.geometry.index.count / 3 : 0, verts: r ? r.geometry.attributes.position.count : 0, code: String(fn).replace(/\s+/g, ' ').slice(0, 90) }); return r; };
  const t0 = cpu(); stage.mount(document.body, 1280, 720, 'k' + id, lightOf(scene), heightOf(scene), (s) => buildMap(s, scene)); const all = cpu() - t0;
  const tris = slices.reduce((n, s) => n + s.tris, 0), verts = slices.reduce((n, s) => n + s.verts, 0);
  console.log(`map ${id}: total ${all.toFixed(0)} ms, in fixed ${inside.toFixed(0)}, slices ${slices.length}, tris ${tris}, verts ${verts}`);
  for (const s of slices.sort((a, b) => b.ms - a.ms).slice(0, 6)) console.log('   ', s.ms.toFixed(1), 'ms', s.tris, s.code);
}
