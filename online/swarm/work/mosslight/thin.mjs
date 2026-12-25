// How good do remote avatars look at 15, 8, 6 Hz using the game's own movement()/needsCorrection()/acceptMotion()/advanceMotion()?
const G = '/home/games/online/games/mosslight/mosslight/';
const I = await import(G + 'island.js'), M = await import(G + 'multiplayer.js'), F = await import(G + 'dragon-flight.js'), K = await import(G + 'sky.js');
const data = I.empty();
function run(kind, hz) {
  const rnd = I.random(42), p = I.spawn(); if (kind === 'fly') { K.takeOff(p); } if (kind === 'dragon') { Object.assign(p, { x: 0, y: 11, z: -249 }); F.saddle(p); }
  const peer = { pose: I.spawn(), pending: null }, wire = [], hist = [], err = []; let yaw = 0, turn = 0, next = 0, last = null, lastAt = 0, sent = 0, lastSent = -1, confirmAt = Infinity;
  const dt = 1 / 60, T = 40;
  for (let f = 0; f < T * 60; f++) {
    const t = f * dt; if (t >= next) { turn = [0, 1.67, -1.67, 0.6, -0.6][Math.floor(rnd() * 5)]; next = t + 0.25 + rnd() * 1; if (rnd() < 0.15) yaw += Math.PI * (rnd() - 0.5); }
    yaw += turn * dt; const b = [p.x, p.y, p.z], dx = Math.sin(yaw), dz = -Math.cos(yaw);
    if (kind === 'dragon') F.dragonStep(p, dx, dz, dt, 0, data); else I.step(p, dx, dz, dt, false, false, data);
    hist.push([p.x, p.y, p.z]);
    if (t - lastSent >= 1 / hz - 1e-9) { const q = M.movement(p, ...b, dt, false, false); if (M.needsCorrection(last, q, t - lastAt) || t >= confirmAt) { last = q; lastAt = t; sent++; wire.push({ at: t + 0.06 + rnd() * 0.04, q: { ...q } }); confirmAt = Infinity; } lastSent = t; }
    while (wire.length && wire[0].at <= t) M.acceptMotion(peer, wire.shift().q, t);
    M.advanceMotion(peer, t, dt);
    const h = hist[f - Math.round(0.08 * 60)]; if (h && t > 1) err.push(Math.hypot(peer.pose.x - h[0], peer.pose.y - h[1], peer.pose.z - h[2]));
  }
  err.sort((a, b) => a - b); return `${kind.padEnd(6)} cap ${String(hz).padStart(2)} Hz: sent ${(sent / T).toFixed(1)}/s  remote error p50 ${err[err.length >> 1].toFixed(2)} m  p95 ${err[Math.floor(err.length * .95)].toFixed(2)} m  max ${err.at(-1).toFixed(2)} m`;
}
for (const k of ['walk', 'fly', 'dragon']) for (const hz of [15, 10, 8, 6]) console.log(run(k, hz));
// packed blocks proof
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const pack = (bl) => bl.map(([x, z, h, k]) => { let n = (((x + 195) * 391 + (z + 195)) * 7 + h) * 4 + k; let s = ''; for (let i = 0; i < 4; i++) { s = A[n % 64] + s; n = Math.floor(n / 64); } return s; }).join('');
const unpack = (s) => { const out = []; for (let i = 0; i < s.length; i += 4) { let n = 0; for (let k = 0; k < 4; k++) n = n * 64 + A.indexOf(s[i + k]); const k = n % 4; n = (n - k) / 4; const h = n % 7; n = (n - h) / 7; const z = n % 391; out.push([(n - z) / 391 - 195, z - 195, h, k]); } return out; };
const r = I.random(9), bl = Array.from({ length: 330 }, () => [Math.floor(r() * 391) - 195, Math.floor(r() * 391) - 195, Math.floor(r() * 7), Math.floor(r() * 4)]);
const s = pack(bl); console.log('pack: max code', ((390 * 391 + 390) * 7 + 6) * 4 + 3, '< 64^4 =', 64 ** 4, '| 330 blocks ->', JSON.stringify(s).length, 'bytes | roundtrip ok', JSON.stringify(unpack(s)) === JSON.stringify(bl), '| valid', I.valid({ ...data, blocks: unpack(s) }));
console.log('full checkpoint after packing', 8078 - 5291 + JSON.stringify(s).length + 12, 'bytes -> free', 8192 - (8078 - 5291 + JSON.stringify(s).length + 12));
