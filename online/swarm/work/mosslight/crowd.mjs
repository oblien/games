import { Page, Room, load } from './fake.mjs';
const { stats, realNow } = await load();
const fmt = (s) => `calls ${s.calls} tris ${(s.tris/1000).toFixed(0)}k pts ${(s.points/1000).toFixed(1)}k nodes ${s.visibleNodes} upload/frame ${(s.uploadBytes/1024).toFixed(0)}KB | ` + Object.entries(s.by).map(([k, v]) => k.replace('Material','') + ':' + v.calls).join(' ');
const room = new Room({ online: true });
const N = Number(process.argv[2] || 8);
for (let i = 0; i < N; i++) await room.add(new Page());
// Only page 0 is measured. Others render-skip.
async function run(n) { let sum = 0; for (let i = 0; i < n; i++) { stats.skip = true; const others = room.clients.slice(1); const keep = room.clients; await room.tick(1/60); stats.skip = false; } const page = keep0(); const t = realNow(); page.raf && 0; return sum; }
const keep0 = () => room.clients[0].page;
async function measure(label) {
  const c0 = room.clients[0].page; let ms = 0, n = 0;
  for (let i = 0; i < 40; i++) { stats.skip = true; const f = c0.frame.bind(c0); c0.frame = () => { stats.skip = i % 10 !== 9; const t = realNow(); f(); ms += realNow() - t; n++; stats.skip = true; }; await room.tick(1/60); delete c0.frame; }
  console.log(label.padEnd(26), fmt(stats.last), 'client JS ms/frame', (ms/n).toFixed(2));
}
for (let i = 0; i < 40; i++) { stats.skip = true; await room.tick(1/60); }
for (const c of room.clients) c.page.key('keydown', 'KeyL');
for (let i = 0; i < 110; i++) await room.tick(1/60);
for (const c of room.clients) c.page.key('keyup', 'KeyL');
for (let i = 0; i < 60; i++) await room.tick(1/60);
await measure(N + ' players, meadow');
for (const c of room.clients) c.page.travel('splash');
for (let i = 0; i < 60; i++) await room.tick(1/60);
await measure(N + ' players, splash park');
for (const [i, c] of room.clients.entries()) c.page.travel(['fire','frost','storm'][i % 3]);
for (let i = 0; i < 30; i++) await room.tick(1/60);
for (const c of room.clients) c.page.key('keydown', 'KeyE');
let worst = 0; for (let i = 0; i < 90; i++) { const t = realNow(); await room.tick(1/60); worst = Math.max(worst, realNow() - t); }
await measure(N + ' dragons in the air');
console.log('errors', room.errors.length);
