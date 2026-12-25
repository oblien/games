import { Page, Room, load } from './fake.mjs';
const { stats, realNow } = await load();
const fmt = (s) => `calls ${s.calls} tris ${(s.tris/1000).toFixed(0)}k pts ${(s.points/1000).toFixed(1)}k nodes ${s.visibleNodes} upload/frame ${(s.uploadBytes/1024).toFixed(0)}KB | ` + Object.entries(s.by).map(([k, v]) => k.replace('Material','') + ':' + v.calls).join(' ');
async function run(room, page, n, dt = 1/60) { let worst = 0, sum = 0; for (let i = 0; i < n; i++) { const t = realNow(); await room.tick(dt); const d = realNow() - t; sum += d; worst = Math.max(worst, d); } return { avg: (sum/n).toFixed(2), worst: worst.toFixed(1) }; }
const room = new Room({ online: false });
const page = new Page(); await room.add(page);
await run(room, page, 60);
let nv = 0, bytes = 0, geos = new Set(), tex = 0;
stats.scene.traverse((o) => { if (o.geometry && !geos.has(o.geometry)) { geos.add(o.geometry); nv += o.geometry.attributes.position.count; for (const a of Object.values(o.geometry.attributes)) bytes += a.array.byteLength; if (o.geometry.index) bytes += o.geometry.index.array.byteLength; } });
console.log('after boot: unique geometries', geos.size, 'vertices', nv, 'attribute MB', (bytes/1048576).toFixed(1));
console.log('meadow     ', fmt(stats.last), JSON.stringify(await run(room, page, 60)));
for (const key of ['cars','splash','jumps','chimes','range','rings','pets']) { page.travel(key); const t = await run(room, page, 90); console.log(key.padEnd(11), fmt(stats.last), JSON.stringify(t)); }
page.travel('frost');
let t0 = realNow(); await room.tick(1/60); console.log('FIRST FRAME in Dragon Lands ms', (realNow()-t0).toFixed(0));
let r = await run(room, page, 90); console.log('dragon roost', fmt(stats.last), JSON.stringify(r));
page.key('keydown','KeyE'); t0 = realNow(); await room.tick(1/60); console.log('mount dragon frame ms', (realNow()-t0).toFixed(1));
r = await run(room, page, 120); console.log('dragon flying', fmt(stats.last), JSON.stringify(r));
nv = 0; bytes = 0; geos = new Set(); stats.scene.traverse((o) => { if (o.geometry && !geos.has(o.geometry)) { geos.add(o.geometry); nv += o.geometry.attributes.position.count; for (const a of Object.values(o.geometry.attributes)) bytes += a.array.byteLength; } });
console.log('after Dragon Lands: geometries', geos.size, 'vertices', nv, 'attribute MB', (bytes/1048576).toFixed(1));
