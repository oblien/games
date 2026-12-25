const base = '/home/games/online/games/store-clerk/src/';
const { getLayout } = await import(base + 'sim/layout.js');
const { MAP_IDS } = await import(base + 'data/maps.js');
const { themeOf } = await import(base + 'view/world/themes.js');
const { createAtlas } = await import(base + 'view/world/atlas.js');
const { buildStore } = await import(base + 'view/world/store.js');
const { createGround, slabGeometry } = await import(base + 'view/world/floor.js');
const { buildOutside } = await import(base + 'view/world/outside.js');
for (const id of MAP_IDS) {
  const L = getLayout(id), theme = themeOf(L), atlas = createAtlas(2048, L.racks.length > 11 || L.teams === 2 ? 2048 : 1024), t = performance.now();
  const b = buildStore(L, theme, atlas), g = createGround(L, theme); slabGeometry(g, theme, b.solid); buildOutside(L, theme, atlas, b, g);
  const bad = [...b.solid.P, ...b.solid.N, ...b.solid.K, ...b.solid.U].filter((v) => !Number.isFinite(v)).length;
  console.log(id.padEnd(12), L.w + 'x' + L.d, 'racks', L.racks.length, 'solid', b.solid.triangles, 'glass', b.glass.triangles, 'glow', b.glow.triangles, 'pics', atlas.jobs.length, 'ms', Math.round(performance.now() - t), 'bad', bad);
}
