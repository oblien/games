// 8 untouched clients in one in-memory room, driven only by key events and HUD buttons.
import { Page, Room, clock, load } from './fake.mjs';
const { stats } = await load(); stats.skip = true;
const N = Number(process.argv[4] || 8), SECS = Number(process.argv[3] || 20), scene = process.argv[2];
let seed = 7; const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
const room = new Room({ online: true });
for (let i = 0; i < N; i++) await room.add(new Page());
const all = (f) => room.clients.forEach((c, i) => f(c.page, i, c));
const go = async (s) => { for (let i = 0; i < s * 60; i++) await room.tick(1 / 60); };
await go(1);
if (scene === 'wander') all((p) => p.key('keydown', 'KeyR'));
if (scene === 'fly') { all((p) => p.press('fly')); await go(2); all((p) => p.key('keydown', 'KeyR')); }
if (scene === 'splash') { all((p) => p.travel('splash')); await go(0.5); }
if (scene === 'duel') { all((p, i) => p.travel(['fire', 'frost', 'storm'][i % 3])); await go(0.5); all((p) => p.key('keydown', 'KeyE')); await go(0.2); all((p) => p.key('keyup', 'KeyE')); await go(2); }
if (scene === 'build') { all((p) => p.press('build')); await go(0.3); }
await go(0.5);
const z = () => ({ sync: 0, syncBytes: 0, event: 0, eventBytes: 0, eventDropped: 0, save: 0, saveBytes: 0, saveMax: 0, saveFail: 0 });
room.tx = z(); room.clients.forEach((c) => (c.tx = { sync: 0, syncBytes: 0, event: 0, eventBytes: 0, dropped: 0 }));
const held = room.clients.map(() => null);
const hold = (p, i, code) => { if (held[i]) p.key('keyup', held[i]); held[i] = code; if (code) p.key('keydown', code); };
const phase = room.clients.map((_, i) => 1 + Math.floor(rnd() * 70));
for (let f = 0; f < SECS * 60; f++) {
  if (scene === 'splash' || scene === 'duel') all((p, i) => { if (f === phase[i]) p.key('keydown', 'KeyE'); });
  if (f % 12 === 0) all((p, i) => {
    if (rnd() < 0.5) hold(p, i, ['KeyJ', 'KeyL', null, 'KeyJ', 'KeyL'][Math.floor(rnd() * 5)]);
    if (scene === 'splash' || scene === 'duel') { if (rnd() < 0.4) { const k = ['KeyA', 'KeyD', 'KeyW', 'KeyS'][Math.floor(rnd() * 4)]; p.key('keydown', k); setTimeout(() => p.key('keyup', k), 400); } }
    if (scene === 'build' && rnd() < 0.6) { p.key('keydown', 'KeyE'); p.key('keyup', 'KeyE'); const k = ['KeyA', 'KeyD', 'KeyW', 'KeyS'][Math.floor(rnd() * 4)]; p.key('keydown', k); setTimeout(() => p.key('keyup', k), 300); }
  });
  await room.tick(1 / 60);
}
const t = room.tx, h = room.clients[0].tx, r = (n) => (n / SECS).toFixed(1);
console.log(`${scene.padEnd(7)} ${SECS}s | motion room ${r(t.sync)}/s (per player ${room.clients.map((c) => r(c.tx.sync)).join(' ')}) avg ${(t.syncBytes / t.sync).toFixed(0)}B json | events room ${r(t.event)}/s host ${r(h.event)}/s dropped ${t.eventDropped} (host ${h.dropped}) avg ${t.event ? (t.eventBytes / t.event).toFixed(0) : 0}B | saves ${r(t.save)}/s max ${t.saveMax}B fail ${t.saveFail} | downlink per client ~${((t.saveBytes + t.syncBytes * 7 / 8 + t.eventBytes) / SECS / 1024).toFixed(1)} KB/s json | emits lost ${(100 * t.eventDropped / Math.max(1, t.eventDropped + t.event)).toFixed(0)}% saves refused ${t.saveFail}/${t.save} | tags ${JSON.stringify((room.data?.tags ?? []).map((x) => x[1]))} blocks ${room.data?.blocks?.length ?? 0} errs ${room.errors.length}`);
