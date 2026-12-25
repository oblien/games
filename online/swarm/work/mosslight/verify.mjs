const G = '/home/games/online/games/mosslight/mosslight/';
const I = await import(G + 'island.js'), C = await import(G + 'county.js'), M = await import(G + 'multiplayer.js'), F = await import(G + 'dragon-flight.js'), K = await import(G + 'sky.js'), L = await import(G + 'dragon-lands.js');
// 1. flat building sites, 16 m discs, whole map outside the roads
const ring = [[0, 0], [8, 0], [-8, 0], [0, 8], [0, -8], [5.7, 5.7], [-5.7, 5.7], [5.7, -5.7], [-5.7, -5.7]];
const scan = (x0, x1, z0, z1, ok) => { const out = []; for (let x = x0; x <= x1; x += 4) for (let z = z0; z <= z1; z += 4) { if (!ok(x, z)) continue; const h = ring.map(([a, b]) => I.terrain(x + a, z + b)); const sp = Math.max(...h) - Math.min(...h); if (Math.min(...h) < 0.8 || sp > 0.75) continue; if (ring.some(([a, b]) => C.asphalt(x + a, z + b) > 0.01)) continue; if (I.closeProps(x, z).some(([a, b, r]) => Math.hypot(a - x, b - z) < r + 6)) continue; out.push([x, z, +sp.toFixed(2)]); } return out.sort((a, b) => a[2] - b[2]); };
const home = scan(-64, 64, -64, 64, (x, z) => Math.hypot(x, z) < 62), county = scan(-200, 200, -200, 200, (x, z) => Math.hypot(x, z) > 72);
console.log('flat 16 m discs home', home.length, JSON.stringify(home.slice(0, 4)), '| county', county.length, JSON.stringify(county.slice(0, 8)));
console.log('asphalt() sample', C.asphalt(...Object.values(C.route(0, 0)).slice(0, 2)));
// 2. straight movement send rate at the free cap
for (const kind of ['walk straight', 'fly straight', 'stand']) { const p = I.spawn(); if (kind[0] === 'f') K.takeOff(p); let last = null, lastAt = 0, sent = 0, lastSent = -1; for (let f = 0; f < 1200; f++) { const t = f / 60, b = [p.x, p.y, p.z], go = kind === 'stand' ? 0 : -1; I.step(p, 0, go * (Math.floor(t / 6) % 2 ? -1 : 1), 1 / 60, false, false, I.empty()); if (t - lastSent >= 1 / 15 - 1e-9) { const q = M.movement(p, ...b, 1 / 60, false, false); if (M.needsCorrection(last, q, t - lastAt)) { last = q; lastAt = t; sent++; } lastSent = t; } } console.log(kind, 'sent/s', (sent / 20).toFixed(1)); }
// 3. boss as breath target
const p = { ...I.spawn(), x: 0, y: 30, z: -230, yaw: 0 }; F.saddle(p); p.dragon = 0; p.y = 30;
const boss = { ...I.spawn(), x: 0, y: 30, z: -255 }; F.saddle(boss); boss.dragon = 1; boss.y = 30;
console.log('breath signature', F.breath.toString().slice(0, 200).replace(/\s+/g, ' '));
for (const id of ['boss', 'ffffffffffffffffff01']) { try { const h = F.breath(p, { x: 0, y: 0, z: -1 }, I.empty(), [{ id, q: boss }]); console.log(id, JSON.stringify(h).slice(0, 220)); } catch (e) { console.log(id, 'ERR', e.message); } }
