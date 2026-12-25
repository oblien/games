// Prototype of the recommended seam: Mosslight's untouched pure rules running as the authority of shared/net.js.
import { createNet } from '/home/games/online/shared/net.js';
import { fakeRoom } from './fake-room-strict.mjs';
const G = '/home/games/online/games/mosslight/mosslight/';
const I = await import(G + 'island.js'), D = await import(G + 'drive.js'), M = await import(G + 'multiplayer.js'), C = await import(G + 'county.js');
const N = Number(process.argv[2] || 8), MODE = process.argv[3] || 'act', SECS = Number(process.argv[4] || 20), HZ = 8, SNAP = 7, SCENE = process.argv[5] || 'splash';
const room = fakeRoom({ seats: N, latency: 30, jitter: 15, capacity: 8 });
const rnd = I.random(5), clients = [];
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const pack = (bl) => bl.map(([x, z, h, k]) => { let n = (((x + 195) * 391 + (z + 195)) * 7 + h) * 4 + k, s = ''; for (let i = 0; i < 4; i++) { s = A[n % 64] + s; n = Math.floor(n / 64); } return s; }).join('');
const unpack = (s) => { const out = []; for (let i = 0; i < s.length; i += 4) { let n = 0; for (let k = 0; k < 4; k++) n = n * 64 + A.indexOf(s[i + k]); const k = n % 4; n = (n - k) / 4; const h = n % 7; n = (n - h) / 7; const z = n % 391; out.push([(n - z) / 391 - 195, z - 195, h, k]); } return out; };
const tally = { built: 0, refusedAct: 0, wait: [] };
// Keep the claimed pose if it is plausible against the tracked one, else fall back to the tracked one.
const seenGap = []; const claimed = (tracked, q) => { if (!tracked) return q; const gap = Math.hypot(q.x - tracked.x, q.y - tracked.y, q.z - tracked.z); seenGap.push(gap); return gap < 4 ? q : tracked; };
const reduce = (s, who, cmd, pose, ctx, look) => {
  const ids = ctx.seats.map((x) => x.id);
  if (cmd.kind === 'spray') { const t = ctx.time; if (t - (s.cool[who] ?? -1e9) < 275) return; s.cool[who] = t; const hit = D.spray(s.world, pose, cmd.aim, who, ids, look); if (!hit) return; s.shots++; s.world = D.scoreSplash(s.world, hit, ids) ?? s.world; ctx.broadcast('fx', { a: hit.start?.map((v) => +v.toFixed(1)), b: hit.end?.map((v) => +v.toFixed(1)), v: hit.target ?? hit.victim ?? 0 }); return 1; }
  const next = I.apply(s.world, cmd, pose, who, ids); if (!next) throw Error('refused'); s.world = next; return 1;
};
room.games.forEach((game, i) => {
  const c = { game, i, p: I.spawn(i), poses: new Map(), fx: 0, last: null, lastAt: 0, sentAt: -1, fire: 0, aim: null, changes: 0, nextShot: 0.4 + rnd() }; clients.push(c);
  Object.assign(c.p, { x: C.arena.x + Math.cos((i / N) * 6.28) * 7, z: C.arena.z + Math.sin((i / N) * 6.28) * 7, armed: true }); if (SCENE === 'build') Object.assign(c.p, { x: -2 + Math.cos(i) * 9, z: 14 + Math.sin(i) * 7 }); c.p.y = I.terrain(c.p.x, c.p.z); c.p.grounded = true;
  const look = (id) => (id === game.snapshot.self ? c.p : c.poses.get(id)); c.look = look;
  c.net = createNet(game, {
    tick: 30, snapshotHz: SNAP, checkpointMs: 4000,
    init: () => { const old = game.snapshot.data; return { world: old && I.valid(old) && D.countyValid(old) ? old : I.empty(), cool: {}, shots: 0 }; }, restore: (a) => ({ world: { ...a.world, blocks: unpack(a.world.blocks) }, cool: {}, shots: 0 }), checkpoint: (s) => ({ world: { ...s.world, blocks: pack(s.world.blocks) } }),
    step() {}, snapshot: (s) => ({ f: s.shots }), shared: (s) => ({ ...s.world, blocks: pack(s.world.blocks) }),
    action: (s, seat, name, d, ctx) => reduce(s, seat.id, d.cmd, claimed(look(seat.id), d.pose), ctx, look),
    onEvent: (name) => name === 'fx' && c.fx++, onShared: (_, keys) => (c.changes += keys.length),
  });
  room.attach(game, { ...c.net.handlers, sync(from, name, q) {
    const old = c.poses.get(from); c.poses.set(from, { ...I.spawn(), ...q });
    if (MODE === 'flag' && c.net.isHost && q.fire !== old?.fire && q.fire) try { reduce(c.net.state, from, { kind: 'spray', aim: [q.a0, q.a1, q.a2] }, { ...I.spawn(), ...q }, c.net.ctx, look); } catch {}
  } });
});
await room.advance(1500); const base = { ...room.counters }; const t0 = room.now, dt = 1 / 60; const own = { hostShots: 0 };
for (let f = 0; f < SECS * 60; f++) {
  const t = f * dt;
  for (const c of clients) {
    const p = c.p, b = [p.x, p.y, p.z], ang = t * (0.5 + c.i * 0.07) + c.i; I.step(p, Math.cos(ang), Math.sin(ang), dt, false, false, I.empty());
    if (SCENE === 'build') { if (t >= c.nextShot && t < SECS - 1) { c.nextShot = t + 0.5; const world = { ...c.net.shared, blocks: unpack(c.net.shared.blocks ?? '') }; for (let k = 0; k < 24; k++) { const yaw = rnd() * 6.28, q = { ...I.spawn(), ...p, yaw }, st = I.site(world, q, yaw, 1); if (!st?.ok && !st?.valid && !(st && st.ok === undefined)) continue; const cmd = { kind: 'add', x: st.x, z: st.z, height: st.height, yaw, type: 1 }; if (!I.apply(world, cmd, q, c.game.snapshot.self, clients.map((o) => o.game.snapshot.self))) continue; const at = room.now; c.net.act('act', { cmd, pose: q }).then(() => { tally.built++; tally.wait.push(room.now - at); }, () => tally.refusedAct++); break; } } }
    else if (t >= c.nextShot) { c.nextShot = t + 0.34; const foe = clients[(c.i + 1 + Math.floor(rnd() * (N - 1))) % N].p; const s = [p.x, p.y + 1.2, p.z], d = [foe.x - s[0], foe.y + 0.9 - s[1], foe.z - s[2]], l = Math.hypot(...d) || 1; const aim = d.map((v) => v / l);
      if (MODE === 'act' || c.net.isHost) { const q = { ...p }; c.net.act('act', { cmd: { kind: 'spray', aim }, pose: q }); } else { c.fire = (c.fire % 200) + 1; c.aim = aim; } }
    if (t - c.sentAt >= 1 / HZ - 1e-9) { const q = M.movement(p, ...b, dt, false, true); if (MODE === 'flag') Object.assign(q, { fire: c.fire, a0: c.aim?.[0] ?? 0, a1: c.aim?.[1] ?? 0, a2: c.aim?.[2] ?? 0 }); if (M.needsCorrection(c.last, q, t - c.lastAt) || q.fire !== c.last?.fire) { c.game.sync('move', q); c.last = q; c.lastAt = t; } c.sentAt = t; }
  }
  await room.advance(1000 / 60);
}
await room.advance(1500); const h = clients[0].net, k = room.counters, T = (room.now - t0) / 1000, d = (n) => (k[n] ?? 0) - (base[n] ?? 0);
const W0 = h.state.world, sum = (W0.tags ?? []).reduce((n, r) => n + r[1], 0), same = clients.slice(1).every((c) => JSON.stringify({ ...W0, blocks: pack(W0.blocks) }) === JSON.stringify(Object.fromEntries(Object.keys(W0).map((k) => [k, c.net.shared[k]]))));
tally.wait.sort((a, b) => a - b);
console.log(`${SCENE} ${N}p ${MODE.padEnd(4)} | shots ${h.state.shots} (${(h.state.shots / T).toFixed(1)}/s), scored ${sum} | fx per guest ${[...new Set(clients.slice(1).map((c) => c.fx))].join('/')} | motion ${(d('signals') / T).toFixed(0)}/s | host packets ${(h.stats.events / T).toFixed(1)}/s | refused then retried ${d('limited')} | saves ${d('saves')}, refused ${k.saveLimited ?? 0}, last ${h.stats.checkpointBytes} B | blocks ${W0.blocks.length} built ${tally.built} refused ${tally.refusedAct} reply p50 ${tally.wait[tally.wait.length >> 1]?.toFixed(0) ?? '-'} ms | world identical on every guest ${same} | claimed vs tracked gap p95 ${seenGap.sort((a, b) => a - b)[Math.floor(seenGap.length * .95)]?.toFixed(1)} max ${seenGap.at(-1)?.toFixed(1)} m | errors ${room.errors.length} ${room.errors[0]?.error?.message ?? ''} ${h.stats.warnings.join(';')}`);
for (const c of clients) c.net.dispose();
