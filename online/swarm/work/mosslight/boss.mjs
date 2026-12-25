const G = '/home/games/online/games/mosslight/mosslight/';
const I = await import(G + 'island.js'), F = await import(G + 'dragon-flight.js'), L = await import(G + 'dragon-lands.js'), W = await import(G + 'dragon-world.js'), B = await import(G + 'dragon-battle.js');
const mk = (dragon, z, yaw) => { const p = { ...I.spawn(), x: L.dragons[dragon].x, y: 11, z: -249, dragon }; F.saddle(p); for (let i = 0; i < 90; i++) F.dragonStep(p, 0, 0, 1 / 60, 1, I.empty()); Object.assign(p, { x: 0, z, yaw }); return p; };
const a = mk(0, -262, 0), b = mk(1, -285, 0);
console.log('valid', I.validPose(a), I.validPose(b), 'onDragon', L.onDragon(a), L.onDragon(b), 'y', a.y.toFixed(1), b.y.toFixed(1), 'flying', a.flying);
const A = 'aaaaaaaaaaaaaaaaaaaa', H = 'ffffffffffffffffff01';
for (const id of ['boss', H]) { let r; for (let t = -0.4; t <= 0.4 && r?.victim === undefined; t += 0.02) { const h = F.breath(a, 0, t, I.empty(), [{ id, q: b }]); if (h && JSON.stringify(h).includes(id)) { r = h; break; } } console.log('breath()', id, '->', JSON.stringify(r)?.slice(0, 200)); }
for (const id of ['boss', H]) { const look = (k) => (k === id ? b : a); try { const r = W.castAt(I.empty(), a, 0, 0.02, A, [A, id], [A, id], look, Date.now()); console.log('castAt()', id, 'wounds', JSON.stringify(r?.next?.wounds), 'valid checkpoint', r?.next && I.valid(r.next), 'hit', JSON.stringify(r?.hit)?.slice(0, 160)); } catch (e) { console.log('castAt()', id, 'ERR', e.message); } }
