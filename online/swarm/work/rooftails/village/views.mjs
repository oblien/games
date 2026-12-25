// node views.mjs out.jpg [--w 700 --h 400 --cols 2 --shadows 1200] name:fx,fy,fz:tx,ty,tz[:fov] ...
import sharp from 'sharp';
import { KINDS } from '/home/games/online/games/rooftails/src/core/tables.js';
import { DEG } from '/home/games/online/games/rooftails/src/core/math.js';
import { dress } from '/home/games/online/games/rooftails/src/core/dress.js';
import { placeFixtures } from '/home/games/online/games/rooftails/src/core/space.js';
import { render } from '/home/games/online/games/rooftails/tools/raster.mjs';
const args = process.argv.slice(2), out = args.shift(), opt = { w: 700, h: 400, cols: 2, shadows: 1200, world: 'village', seed: 1 }, views = [];
while (args.length) { const a = args.shift(); if (a.startsWith('--')) { const v = args.shift(); opt[a.slice(2)] = isNaN(v) ? v : +v; } else { const [name, f, t, fov] = a.split(':'); views.push({ name, from: f.split(',').map(Number), to: t.split(',').map(Number), fov: +(fov ?? 62) }); } }
const { default: world } = await import('/home/games/online/games/rooftails/src/worlds/' + opt.world + '/index.js');
const { layout, kit } = world, { props } = dress(layout, opt.seed), items = kit.scene(layout).map((c) => ({ mesh: c.mesh, cast: c.cast !== false }));
const dressY = (p) => { const f = layout.floors.filter((v) => p.x >= v.rect[0] && p.x <= v.rect[2] && p.z >= v.rect[1] && p.z <= v.rect[3] && v.y1 === undefined); return Math.max(...f.map((v) => v.y), 0); };
for (const p of layout.places) for (const f of placeFixtures({ ...p, y: p.y ?? dressY(p) }, layout)) items.push({ mesh: kit.fixture(f.skin, f.w, f.h, f.d), x: f.x, y: f.y, z: f.z, yaw: f.yaw * DEG });
for (const m of kit.moving(layout)) items.push({ mesh: m.mesh, x: m.x, y: m.y, z: m.z, yaw: m.yaw * DEG });
if (!opt.bare) for (const p of props) items.push({ mesh: kit.prop(KINDS[p.kind].id, p.color, 0), x: p.x, y: p.y, z: p.z, yaw: p.yaw });
const look = opt.tail ? { ...world.look, sun: { ...world.look.sun, ...world.look.tail.sun }, sky: { ...world.look.sky, ...world.look.tail.sky }, fog: { ...world.look.fog, ...world.look.tail.fog } } : world.look;
const lamps = layout.lamps.map((l) => ({ ...l, power: l.power * (look.lampPower ?? 1) }));
const cells = [];
for (const v of views) { const im = render(items, { from: v.from, to: v.to, fov: v.fov, width: opt.w, height: opt.h, look, lamps, shadows: opt.shadows }); cells.push({ v, png: await sharp(im.data, { raw: { width: im.width, height: im.height, channels: im.data.length / im.width / im.height } }).png().toBuffer() }); }
const cols = Math.min(opt.cols, cells.length), rows = Math.ceil(cells.length / cols);
await sharp({ create: { width: cols * opt.w, height: rows * opt.h, channels: 3, background: '#111' } }).composite([...cells.map((c, i) => ({ input: c.png, left: (i % cols) * opt.w, top: Math.floor(i / cols) * opt.h })), ...cells.map((c, i) => ({ input: Buffer.from('<svg width="' + opt.w + '" height="24"><rect width="' + (c.v.name.length * 9 + 12) + '" height="22" fill="#000a"/><text x="6" y="16" font-size="14" font-family="sans-serif" fill="#fff">' + c.v.name + '</text></svg>'), left: (i % cols) * opt.w, top: Math.floor(i / cols) * opt.h }))]).jpeg({ quality: 88 }).toFile(out);
console.log(out, items.reduce((n, i) => n + i.mesh.triangles, 0));
