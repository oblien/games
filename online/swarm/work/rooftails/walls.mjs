// node walls.mjs out.jpg in|out [room ids]   every wall of the rooms, straight on
import sharp from '/home/games/node_modules/sharp/lib/index.js';
const G = '/home/games/online/games/rooftails/', [out, mode = 'in', ids] = process.argv.slice(2);
const { default: world } = await import(G + 'src/worlds/market/index.js');
const { render } = await import(G + 'tools/raster.mjs');
const { layout, kit } = world, scene = kit.scene(layout), rooms = layout.rooms.filter((r) => !ids || ids.split(',').includes(r.id)), S = 110, cells = [];
const cut = (mesh, keep) => { const index = []; for (let k = 0; k < mesh.index.length; k += 3) { const t = [mesh.index[k], mesh.index[k + 1], mesh.index[k + 2]]; if (t.every((i) => keep(mesh.pos[i * 3], mesh.pos[i * 3 + 1], mesh.pos[i * 3 + 2]))) index.push(...t); } return { ...mesh, index: new Uint32Array(index) }; };
for (const r of rooms) for (const side of ['n', 'e', 's', 'w']) {
  const along = side === 'n' || side === 's', sg = side === 'n' || side === 'w' ? -1 : 1, plane = along ? r.z + sg * (r.d / 2 + 0.08) : r.x + sg * (r.w / 2 + 0.08), L = (along ? r.w : r.d) + 1.2, H = 3.6;
  const keep = (x, y, z) => { const q = ((along ? z : x) - plane) * sg; return (mode === 'in' ? q < 0.085 && q > -0.75 : q > -0.085 && q < 1.0) && y < r.y + 3.4 && y > r.y - 0.05 && Math.abs((along ? x - r.x : z - r.z)) < L / 2 + 0.2; };
  const items = scene.filter((c) => !c.far).map((c) => ({ mesh: cut(c.mesh, keep) })).filter((c) => c.mesh.index.length), eye = mode === 'in' ? -1 : 1;
  const mid = [along ? r.x : plane, r.y + H / 2 - 0.1, along ? plane : r.z], from = [along ? r.x : plane + sg * eye * 5, mid[1], along ? plane + sg * eye * 5 : r.z];
  cells.push({ name: r.id + ' ' + side + ' ' + mode, w: Math.round(L * S), h: Math.round(H * S), image: render(items, { from, to: mid, ortho: H, width: Math.round(L * S), height: Math.round(H * S), shadows: 0, look: { ...world.look, sun: { azimuth: 0, elevation: 60, intensity: 0 }, sky: { light: '#ffffff', ground: '#c0c0c0', intensity: 3 }, fog: { color: '#203040', near: 1e4, far: 2e4 } } }) });
}
const W = 1680, parts = []; let x = 0, y = 0, rowH = 0;
for (const c of cells) { if (x + c.w > W) { x = 0; y += rowH; rowH = 0; } parts.push({ input: c.image.data, raw: { width: c.w, height: c.h, channels: 3 }, left: x, top: y }, { input: Buffer.from('<svg width="160" height="18"><rect width="100%" height="18" fill="#000a"/><text x="4" y="13" font-size="12" fill="#fff" font-family="sans-serif">' + c.name + '</text></svg>'), left: x, top: y }); x += c.w + 6; rowH = Math.max(rowH, c.h + 6); }
await sharp({ create: { width: W, height: y + rowH, channels: 3, background: '#000' } }).composite(parts).jpeg({ quality: 86 }).toFile(out);
console.log(out, W, y + rowH);
