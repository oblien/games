const G = '/home/games/online/games/mosslight/mosslight/'; const I = await import(G + 'island.js'), D = await import(G + 'drive.js'), C = await import(G + 'county.js');
const at = (x, z, o) => ({ ...I.spawn(), x, z, y: I.terrain(x, z), grounded: true, armed: true, ...o }); const a = at(C.arena.x, C.arena.z), b = at(C.arena.x, C.arena.z - 6);
const A = 'aaaaaaaaaaaaaaaaaaaa', d = [0, (b.y + 1.12) - (a.y + 1.34), -6], l = Math.hypot(...d), aim = d.map((v) => v / l);
const h = D.spray(I.empty(), a, aim, A, [A, 'boss'], (id) => (id === 'boss' ? b : a)); console.log('spray hits', h?.target); const n = D.scoreSplash(I.empty(), h, [A, 'boss']); console.log('tags', JSON.stringify(n.tags), 'checkpoint valid', I.valid(n) && D.countyValid(n));
console.log('shooter in a car', D.spray(I.empty(), { ...a, vehicle: 1 }, aim, A, [A, 'boss'], () => b), '| target in a car', D.spray(I.empty(), a, aim, A, [A, 'boss'], () => ({ ...b, vehicle: 1 }))?.target);
