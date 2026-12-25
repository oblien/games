// node see.mjs out-prefix '[[name,[from],[to],fov?],...]' [no-props]
const G = '/home/games/online/games/rooftails/';
const { default: world } = await import(G + 'src/worlds/market/index.js');
const { render, save } = await import(G + 'tools/raster.mjs');
const { dress } = await import(G + 'src/core/dress.js');
const { placeFixtures } = await import(G + 'src/core/space.js');
const { KINDS } = await import(G + 'src/core/tables.js');
const { DEG } = await import(G + 'src/core/math.js');
const { layout, kit } = world, [prefix, list, off] = process.argv.slice(2), { props, space } = dress(layout, 3), items = kit.scene(layout).map((c) => ({ mesh: c.mesh, cast: c.cast !== false }));
for (const p of layout.places) for (const f of placeFixtures({ ...p, y: p.y ?? space.floor(p.x, p.z)?.y ?? 0 }, layout)) items.push({ mesh: kit.fixture(f.skin, f.w, f.h, f.d), x: f.x, y: f.y, z: f.z, yaw: f.yaw * DEG });
for (const m of kit.moving(layout)) items.push({ mesh: m.mesh, x: m.x, y: m.y, z: m.z, yaw: m.yaw * DEG });
if (!off) for (const p of props) items.push({ mesh: kit.prop(KINDS[p.kind].id, p.color, 0), x: p.x, y: p.y, z: p.z, yaw: p.yaw });
for (const [name, from, to, fov] of JSON.parse(list)) {
  const image = render(items, { from, to, fov: fov ?? 62, width: 960, height: 540, look: world.look, lamps: layout.lamps.map((l) => ({ ...l, power: l.power * (world.look.lampPower ?? 1) })) });
  await save(image, prefix + name + '.jpg');
  console.log(prefix + name + '.jpg');
}
