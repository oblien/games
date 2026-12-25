// node tour.mjs out.jpg cols '[[name,[from],[to],fov?],...]' [--no-props] [--size 800x450] [--seed 3]
import sharp from '/home/games/node_modules/sharp/lib/index.js';
const G = '/home/games/online/games/rooftails/', args = process.argv.slice(2), flag = (n, o) => { const i = args.indexOf('--' + n); return i < 0 ? o : args[i + 1]; };
const { default: world } = await import(G + 'src/worlds/market/index.js');
const { render } = await import(G + 'tools/raster.mjs');
const { dress } = await import(G + 'src/core/dress.js');
const { placeFixtures } = await import(G + 'src/core/space.js');
const { KINDS } = await import(G + 'src/core/tables.js');
const { DEG } = await import(G + 'src/core/math.js');
const [out, cols, list] = args, seed = Number(flag('seed', 3)), [W, H] = flag('size', '800x450').split('x').map(Number), noProps = args.includes('--no-props');
const { layout, kit } = world, { props, space } = dress(layout, seed), scene = kit.scene(layout).map((c) => ({ mesh: c.mesh, cast: c.cast !== false, zone: c.zone, far: c.far })), near = [];
for (const p of layout.places) for (const f of placeFixtures({ ...p, y: p.y ?? space.floor(p.x, p.z)?.y ?? 0 }, layout)) near.push({ mesh: kit.fixture(f.skin, f.w, f.h, f.d), x: f.x, y: f.y, z: f.z, yaw: f.yaw * DEG });
for (const m of kit.moving(layout)) near.push({ mesh: m.mesh, x: m.x, y: m.y, z: m.z, yaw: m.yaw * DEG });
if (!noProps) for (const p of props) near.push({ mesh: kit.prop(KINDS[p.kind].id, p.color, 0), x: p.x, y: p.y, z: p.z, yaw: p.yaw });
const { bakeField, sampleField } = await import(G + 'src/view/field.js');
const views = JSON.parse(list), rows = Math.ceil(views.length / cols), parts = [];
for (const [i, [name, from, to, fov]] of views.entries()) {
  const items = [...scene, ...near.filter((p) => Math.hypot(p.x - from[0], p.z - from[2]) < 24)];
  const image = render(items, { from, to, fov: fov ?? 60, width: W, height: H, look: world.look, shadows: 0, lamps: layout.lamps.filter((l) => Math.hypot(l.x - from[0], l.z - from[2]) < 22).map((l) => ({ ...l, power: l.power * (world.look.lampPower ?? 1) })) });
  parts.push({ input: image.data, raw: { width: W, height: H, channels: 3 }, left: (i % cols) * W, top: Math.floor(i / cols) * H }, { input: Buffer.from('<svg width="200" height="20"><rect width="100%" height="20" fill="#000a"/><text x="4" y="14" font-size="13" fill="#fff" font-family="sans-serif">' + name + '</text></svg>'), left: (i % cols) * W, top: Math.floor(i / cols) * H });
}
await sharp({ create: { width: W * cols, height: H * rows, channels: 3, background: '#000' } }).composite(parts).jpeg({ quality: 88 }).toFile(out);
console.log(out);
